# InkSpace Backend Architecture, Request Lifecycle & System Design Guide

This document breaks down the architectural patterns, end-to-end execution flow, security mechanisms, database operations, and MERN stack interview concepts implemented across the core backend modules of **InkSpace**:

1. `utils/ApiError.js` — Standardized Operational Error Contract
2. `utils/authToken.js` — Cryptographic JWT Lifecycle Management
3. `middlewares/auth.middleware.js` — Authentication & Role-Based Access Control (RBAC)
4. `services/post.service.js` — Post Domain Logic, Visibility Filtering & Atomic Mutations
5. `services/comment.service.js` — Hierarchical Comment Trees & Denormalized Counters
6. `middlewares/error.middleware.js` — Centralized Error Normalization & Serialization

---

## 1. End-to-End Request & Error Lifecycle

Every HTTP request entering the Express application traverses a deterministic pipeline designed around **Defense-in-Depth**, **Fail-Fast Validation**, and **Centralized Error Handling**.

```
Incoming HTTP Request
        │
        ▼
┌───────────────────────────────────────────────────────────────┐
│ 1. Body & Cookie Parsers (express.json, cookie-parser)        │
│    └─ If malformed JSON / oversized payload ──► throws error ──┼──┐
└───────────────────────────────────────────────────────────────┘  │
        │                                                          │
        ▼                                                          │
┌───────────────────────────────────────────────────────────────┐  │
│ 2. Auth Middleware (authenticate / optionalAuthenticate)      │  │
│    ├─ Extract Bearer token or HttpOnly accessToken cookie     │  │
│    ├─ Verify JWT signature, algorithm, iss, aud, exp          │  │
│    ├─ Fetch User state (ACTIVE, isEmailVerified)              │  │
│    ├─ Check token revocation via iat vs passwordChangedAt     │  │
│    └─ Attach minimal req.user = { _id, id, role }             │  │
└───────────────────────────────────────────────────────────────┘  │
        │                                                          │
        ▼                                                          │
┌───────────────────────────────────────────────────────────────┐  │
│ 3. RBAC Gate (requireRole("ADMIN", "AUTHOR"))                 │  │
│    └─ Rejects unauthorized roles with 403 Forbidden ──────────┼──┤
└───────────────────────────────────────────────────────────────┘  │
        │                                                          │
        ▼                                                          │
┌───────────────────────────────────────────────────────────────┐  │
│ 4. Controller ──► Service Layer (post.service / comment.svc)  │  │
│    ├─ Zero-trust input & allow-list validation                │  │
│    ├─ Resource-level authorization & visibility scoping       │  │
│    ├─ Atomic MongoDB queries / aggregations / BFS traversal   │  │
│    └─ DTO Serialization (stripping internal DB artifacts)     │  │
└───────────────────────────────────────────────────────────────┘  │
        │                                       │                  │
        ▼ (Success)                             ▼ (Thrown ApiError │
┌───────────────────────────┐                   │  or DB Error)    │
│ 5. HTTP 2xx JSON Response │                   ▼                  │
└───────────────────────────┘   ┌───────────────────────────────┐  │
                                │ 6. notFoundHandler (404) &    │◄─┘
                                │    errorHandler Middleware    │
                                │    ├─ normalizeError()        │
                                │    ├─ Mask 500 stack traces   │
                                │    └─ Structured JSON Error   │
                                └───────────────────────────────┘
```

---

## 2. Module-by-Module Deep Dive

### A. `utils/ApiError.js` — Operational Error Representation
* **Purpose:** Extends the native JavaScript `Error` class to distinguish **operational errors** (expected failure modes like invalid input, expired tokens, or missing records) from **programmer/system bugs** (syntax errors, `TypeError`, database connection drops).
* **Key Mechanisms:**
  * `this.isOperational = true`: Flags the error as safe to communicate to clients (for `4xx` codes).
  * `{ cause }`: Preserves the underlying native error (`MongooseError`, `MongoServerError`) for internal debugging without leaking raw database internals in the HTTP payload.
  * `Error.captureStackTrace(this, this.constructor)`: Excludes the `ApiError` constructor frame from the stack trace so logs point directly to the file and line where the error was thrown.
  * `toJSON()`: Guarantees a uniform API contract (`success: false`, `statusCode`, `message`, optional `code`, `errors[]`, `data`).

---

### B. `utils/authToken.js` — Hardened JWT Signing & Verification
* **Purpose:** Encapsulates symmetric JWT (`HS256`) creation and verification with strict claim enforcement.
* **Key Mechanisms:**
  * **Key Entropy Gate (`Buffer.byteLength(secret) < 32`):** Enforces a minimum 256-bit secret key length at runtime, throwing a `500 AUTH_CONFIGURATION_ERROR` rather than signing tokens with weak secrets.
  * **Minimalist Payload + Registered Claims:** Stores zero custom user metadata in the payload (`{}`). Instead, binds the user ID to the standard `sub` (Subject) claim and locks `iss` (Issuer) and `aud` (Audience) to `"inkspace-api"`.
  * **Algorithm Pinning (`algorithms: ["HS256"]`):** Explicitly restricts verification to `HS256`, neutralizing algorithm-confusion and `alg: "none"` signature bypass attacks.
  * **Short TTL (`1h`):** Limits the window of exposure if an access token is compromised.

---

### C. `middlewares/auth.middleware.js` — Dual-Transport Auth & Token Revocation
* **Purpose:** Authenticates incoming requests via either `Authorization: Bearer <token>` headers (API/mobile clients) or `accessToken` cookies (browser clients) and enforces role checks.
* **Key Mechanisms:**
  * **Unified Optional & Required Auth (`authenticateRequest(required)`):** Uses currying/closure to generate both `authenticate` (blocks unauthenticated guests with `401`) and `optionalAuthenticate` (allows guests to proceed with `req.user === undefined` so public endpoints can still tailor visibility for logged-in authors/admins).
  * **Stateful Revocation on Stateless JWTs:** Queries MongoDB for `_id`, `role`, `status`, `isEmailVerified`, and `+passwordChangedAt` (explicitly selecting a `select: false` schema field). If `claims.iat * 1000 < user.passwordChangedAt.getTime()`, any token issued before a password reset is immediately invalidated without needing a Redis token blacklist.
  * **Principle of Least Privilege on `req.user`:** Attaches only `{ _id, id, role }` to `req`, keeping downstream services decoupled from the full Mongoose `User` document.

---

### D. `services/post.service.js` — Content Domain, Visibility & Atomic Updates
* **Purpose:** Houses all business rules, validation, query building, and persistence operations for blog posts.
* **Key Mechanisms:**
  * **Allow-List Input Sanitization (`POST_FIELDS` & `forbiddenFields`):** Rejects unknown properties and blocks non-admins from setting `status`, `featured`, or `publishedAt` (`403 FORBIDDEN_FIELDS`), preventing **Mass Assignment** vulnerabilities.
  * **Dynamic Query Scoping (`getVisibilityFilter`):**
    * Guests & `READER`: `{ status: "PUBLISHED" }`
    * `AUTHOR`: `{ $or: [{ status: "PUBLISHED" }, { authorId: id }] }` (sees all published posts plus their own drafts/rejected posts)
    * `ADMIN`: `{}` (unrestricted visibility)
  * **Existence Masking (`getEditablePost`):** Returns `404 Post not found` instead of `403` when an author attempts to modify another user's post, preventing ID enumeration attacks.
  * **ReDoS Protection:** Escapes regex metacharacters (`/[.*+?^${}()|[\]\\]/g`) before building case-insensitive search expressions.
  * **Lock-Free Atomic Toggles (`togglePostMembership`):** Uses conditional `$addToSet` (`{ [field]: { $ne: userId } }`) followed by `$pull` fallback to toggle likes and bookmarks atomically without race conditions.
  * **Aggregation Pipelines (`getCounts`):** Computes category and tag frequencies inside MongoDB using `$match` $\rightarrow$ `$unwind` $\rightarrow$ `$group` $\rightarrow$ `$sort` $\rightarrow$ `$project`.

---

### E. `services/comment.service.js` — Threaded Comments & Counter Consistency
* **Purpose:** Manages flat and nested (reply) comments, moderation visibility, cascading deletes, and denormalized comment counters on `Post`.
* **Key Mechanisms:**
  * **Same-Post Reply Integrity (`createComment`):** Validates that `parentId` exists, belongs to the *exact same* `postId`, and is not `"hidden"` before creating a nested reply.
  * **Denormalized Counter Maintenance (`updatePostCommentCount`):** Uses a MongoDB aggregation-pipeline update (`$max: [0, { $add: [...] }]`) on `Post.commentCount` so counts increment/decrement atomically and never drift below `0`.
  * **Compensating Rollback:** If `createComment` inserts a `Comment` but the subsequent `Post` counter update finds `matchedCount === 0` (e.g., the post was deleted mid-request), it deletes the orphaned comment and throws `404`.
  * **Iterative Breadth-First Search (`deleteComment`):** Traverses arbitrary nesting depth in batches using a `frontier` array and `$in` queries (`while (frontier.length > 0)`) to collect and delete all descendant replies in $O(\text{depth})$ database round-trips rather than $O(N)$ recursive queries, then decrements `commentCount` by `result.deletedCount`.
  * **Optimistic Concurrency Control (`setCommentVisibility`):** Includes the prior status in the filter (`{ _id: id, status: comment.status }`) so concurrent moderation requests do not overwrite or double-process state transitions.

---

### F. `middlewares/error.middleware.js` — Centralized Error Normalization
* **Purpose:** Acts as the final safety net in Express (`(error, req, res, next)`), converting heterogeneous runtime errors into consistent `ApiError` responses.
* **Key Mechanisms:**
  * **`normalizeError()` Translation Table:**
    * Mongoose `ValidationError` $\rightarrow$ `400 VALIDATION_ERROR` (with field-level error array)
    * Mongoose `CastError` $\rightarrow$ `400 INVALID_VALUE`
    * MongoDB Duplicate Key (`code === 11000`) $\rightarrow$ `409 DUPLICATE_KEY`
    * Express Body Parser `entity.parse.failed` $\rightarrow$ `400 INVALID_JSON`
    * Express Body Parser `entity.too.large` / Multer `LIMIT_FILE_SIZE` $\rightarrow$ `413 PAYLOAD_TOO_LARGE`
    * Unknown/Unhandled Exceptions $\rightarrow$ `500 INTERNAL_SERVER_ERROR`
  * **Information Leakage Prevention:** For any status $\ge 500$, replaces the internal error message with generic `"Internal Server Error."` and strips `stack` traces outside `NODE_ENV === "development"`.
  * **Headers-Sent Guard (`if (res.headersSent) return next(error)`):** Delegates to Express's default handler if streaming has already started, preventing `ERR_HTTP_HEADERS_SENT` crashes.

---

## 3. System Design & Backend Engineering Concepts Used

| Concept / Pattern | Where It Appears | Engineering Purpose |
| :--- | :--- | :--- |
| **Layered / N-Tier Architecture** | `middlewares/` $\rightarrow$ `controllers/` $\rightarrow$ `services/` $\rightarrow$ `models/` | Decouples HTTP transport concerns (`req`, `res`) from domain business logic so services can be unit-tested or reused by background workers. |
| **Defense in Depth** | `auth.middleware` + `post.service` + Mongoose Schema | Validates at multiple boundaries (JWT layer, service allow-list, and ODM schema) so a single bypassed check does not compromise data integrity. |
| **Zero-Trust Input Validation** | `validatePostInput`, `validatePayload`, `parsePagination` | Treats every client input (`body`, `query`, `params`) as untrusted—enforcing types, bounds, string trimming, and strict field allow-lists. |
| **Role-Based & Resource-Based Access Control (RBAC + ABAC)** | `requireRole(...)` + `getVisibilityFilter` / `getEditablePost` | Combines coarse role checks (`ADMIN`, `AUTHOR`, `READER`) with fine-grained ownership checks (`post.authorId === actor.id`). |
| **Atomic Operations & Concurrency Control** | `$addToSet`, `$pull`, `$inc`, conditional `updateOne` | Prevents race conditions (lost updates on likes, comment counts, or status toggles) without heavy distributed locks. |
| **Denormalization with Compensating Actions** | `Post.commentCount` updated in `comment.service.js` | Trades write-side complexity (incrementing/decrementing counters + rollback on failure) for fast $O(1)$ read performance on feed views. |
| **DTO (Data Transfer Object) Serialization** | `serializeComment()` | Decouples internal MongoDB document structure (`_id`, `__v`) from the external public API schema (`id`, normalized defaults). |
| **Breadth-First Graph/Tree Traversal (BFS)** | `deleteComment` frontier loop | Solves hierarchical tree deletion in a document database using level-by-level `$in` queries instead of N+1 recursive calls. |

---

## 4. MERN Stack Interview Questions & Model Answers

### Q1: Why use `HS256` with a minimal JWT payload (`sub` only) and still query MongoDB in `auth.middleware.js`? Doesn't querying the DB defeat the purpose of "stateless" JWTs?
> **Answer:** Purely stateless JWTs cannot be revoked until they expire—if a user changes their password, gets banned, or has their role downgraded, an attacker with a stolen token retains access for the rest of its TTL. By keeping the JWT payload minimal (`sub` + `iat`) and performing a lightweight primary-key lookup (`User.findById(claims.sub).select(...)`), we get two major advantages:
> 1. **Immediate Revocation:** Comparing `claims.iat` against `user.passwordChangedAt` invalidates old tokens instantaneously upon password change, and checking `user.status === "ACTIVE"` blocks suspended accounts immediately.
> 2. **Fresh Authorization Claims:** Roles (`ADMIN` vs `AUTHOR`) are always up-to-date rather than stale inside a client token. Because `_id` lookups in MongoDB hit the primary B-tree index in sub-millisecond time, this gives us a pragmatic hybrid between stateless transport and stateful security.

---

### Q2: How do you prevent Mass Assignment (Over-Posting) vulnerabilities in Node/Express and MongoDB?
> **Answer:** Mass assignment happens when a backend passes `req.body` directly into `Model.create(req.body)` or `Model.findByIdAndUpdate(id, req.body)`, allowing a malicious user to inject privileged fields like `role: "ADMIN"`, `status: "PUBLISHED"`, or `featured: true`.
>
> In InkSpace, we prevent this using **strict allow-listing** (`POST_FIELDS` in `post.service.js` and `validatePayload(payload, ["postId", "parentId", "body"])` in `comment.service.js`). Any unexpected key throws a `400 VALIDATION_ERROR`, and privileged fields (`status`, `featured`, `publishedAt`) are explicitly blocked with `403 FORBIDDEN_FIELDS` unless `isAdmin` is verified on the server.

---

### Q3: Why return `404 Not Found` instead of `403 Forbidden` when an author tries to access or edit another author's unpublished post?
> **Answer:** Returning `403 Forbidden` confirms to an unauthorized caller that a resource with that exact ObjectId or slug *exists* in the database (an Insecure Direct Object Reference / ID enumeration leak). By scoping read queries with `getVisibilityFilter(actor)` and returning `404 Post not found` on unauthorized edits in `getEditablePost`, private drafts remain completely indistinguishable from non-existent records.

---

### Q4: How do you handle nested comment deletion in MongoDB without triggering an N+1 query problem?
> **Answer:** Since MongoDB stores comments in a flat collection linked by `parentId` (Adjacency List pattern), deleting a parent comment naively with recursion makes one database query per comment ($O(N)$ queries). Instead, `deleteComment` uses an **iterative Breadth-First Search (BFS)** with a `frontier` array: at each tree depth level, it fetches all child IDs in a single query (`parentId: { $in: frontier }`), collects them into `deletedIds`, and executes one bulk `Comment.deleteMany({ _id: { $in: deletedIds } })` followed by an atomic decrement of `Post.commentCount`. That reduces database round-trips from $O(N)$ to $O(\text{tree depth})$.

---

### Q5: How does your Express error-handling pipeline avoid leaking sensitive internals while keeping debugging easy in development?
> **Answer:** All async route handlers are wrapped with `asyncHandler` so rejected promises automatically forward to `next(err)`. In `error.middleware.js`, `normalizeError()` translates raw Mongoose (`ValidationError`, `CastError`), MongoDB (`11000` duplicate key), and body-parser errors into standardized `ApiError` instances. When serializing the response:
> * Client errors (`statusCode < 500`) return actionable field-level messages.
> * Server errors (`statusCode >= 500`) mask the internal error message behind `"Internal Server Error."` and omit the stack trace unless `NODE_ENV === "development"`, while logging the full stack internally via `console.error`.

---

### Q6: What happens if a user double-clicks "Like" on a post simultaneously? How does your implementation avoid race conditions?
> **Answer:** A naive read-then-write pattern (`findById` $\rightarrow$ check array in JS $\rightarrow$ `save()`) suffers from lost updates under concurrent requests. In `togglePostMembership`, we use MongoDB's atomic array operators: first we attempt `Post.updateOne({ _id: id, status: "PUBLISHED", likes: { $ne: userId } }, { $addToSet: { likes: userId } })`. Because `$addToSet` and the filter condition execute atomically at the document level in MongoDB, duplicate concurrent additions cannot insert `userId` twice.