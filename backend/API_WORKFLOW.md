# Backend API workflow

The API is mounted under `/api`. Protected endpoints accept an access token in
the `accessToken` HttpOnly cookie or as `Authorization: Bearer <token>`. If both
are sent, the Authorization header takes precedence. Successful JSON endpoints
normally return `{ "success": true, "data": ... }`; errors return
`{ "success": false, "statusCode": ..., "message": ..., "code": ... }`.

## Request and response cycle

1. Express applies the exact CORS allowlist, security headers, JSON size limit,
   cookie parsing, and request logging. Unsafe cookie-authenticated requests
   must include an allowed `Origin`.
2. Protected routes verify the signed JWT's algorithm, issuer, audience,
   expiration, subject, and token ID; check revocation and load the active,
   verified MongoDB user. The authenticated actor—not a client-supplied user
   ID—is passed to the controller.
3. Controllers delegate to services. Services validate input and ownership,
   enforce role and visibility rules, and read/write MongoDB with Mongoose.
4. Controllers serialize the success response. Unknown routes, validation
   failures, database conflicts, malformed JSON, oversized bodies, and upload
   failures use the global error middleware. Unexpected server details are
   hidden outside development.

## Endpoints

`Public` means no token is required. `Optional auth` means a token may be used
to tailor visibility. Otherwise the listed role or authenticated access is
required.

### Posts

| Method and path | Access | Purpose |
| --- | --- | --- |
| `GET /api/posts` | Optional auth | List posts; supports `page`, `category`, `tag`, `search`, and authorized `status` filters. |
| `GET /api/posts/published` | Optional auth | List published posts. |
| `GET /api/posts/featured` | Optional auth | List featured posts (falls back to recent published posts when none are featured). |
| `GET /api/posts/categories` | Optional auth | List published-post categories with counts. |
| `GET /api/posts/tags` | Optional auth | List published-post tags with counts. |
| `GET /api/posts/slug/:slug` | Optional auth | Get a post by slug. |
| `GET /api/posts/:id` | Optional auth | Get a post by ID. |
| `GET /api/posts/:id/related` | Public | Get related published posts. |
| `POST /api/posts` | Author or Admin | Create a post. Author publish/schedule requests enter pending approval. |
| `PUT /api/posts/:id` | Owner Author or Admin | Update an owned post. |
| `DELETE /api/posts/:id` | Owner Author or Admin | Delete a post and its comments. |
| `POST /api/posts/:id/like` | Authenticated | Toggle the current user's like. |
| `POST /api/posts/:id/bookmark` | Authenticated | Toggle the current user's bookmark. |
| `POST /api/posts/:id/view` | Public | Increment published-post views. |
| `PATCH /api/posts/:id/featured` | Admin | Set `{ "featured": true }` or `false`. |
| `PATCH /api/posts/:id/status` | Admin | Set a post status; provide `scheduledAt` for `SCHEDULED`. |

### Comments

See [COMMENT_WORKFLOW.md](./COMMENT_WORKFLOW.md) for comment visibility,
ownership rules, request examples, and pagination. The route family is
`/api/comments`: public per-post and single-comment reads; admin global listing;
authenticated create, owner edit, authorized delete, and author/admin
hide-or-restore.

### Authentication

| Method and path | Access | Purpose |
| --- | --- | --- |
| `POST /api/auth/register` | Public, rate-limited | Create a Reader or Author account and send verification email. |
| `POST /api/auth/login` | Public, rate-limited | Sign in with email/username and password. |
| `GET /api/auth/google/nonce` | Public, rate-limited | Issue a short-lived, one-use Google ID-token nonce. |
| `POST /api/auth/google` | Public, rate-limited | Verify Google ID token and establish a session. |
| `POST /api/auth/verify-email` | Public, rate-limited | Consume an email-verification token. |
| `POST /api/auth/resend-verification` | Public, rate-limited | Request a verification email; response does not reveal account existence. |
| `POST /api/auth/forgot-password` | Public, rate-limited | Request a password-reset email; response does not reveal account existence. |
| `POST /api/auth/reset-password` | Public, rate-limited | Atomically consume a one-time reset token and set a new password. |
| `GET /api/auth/me` | Authenticated | Return the current profile. |
| `PATCH /api/auth/changePassword` | Authenticated | Change password and invalidate previously issued tokens. |
| `POST /api/auth/logout` | Authenticated | Revoke the current token and clear the access cookie. |

Google sign-in requires `GOOGLE_CLIENT_ID`. The client must pass the nonce to
Google Identity Services and submit the resulting **ID token**, nonce, and
optional `READER` or `AUTHOR` role. Never submit a client-provided profile as
proof of identity. Account verification and password recovery require SMTP.

### Users, admin, uploads, stats, health

| Method and path | Access | Purpose |
| --- | --- | --- |
| `GET /api/users/me` | Authenticated | Get the current profile, including private email. |
| `PUT /api/users/me` | Authenticated | Update the current profile. |
| `PUT /api/users/me/avatar` | Authenticated | Set the current profile's avatar URL. |
| `GET /api/users/:id` | Public | Get an active, verified public profile. |
| `PUT /api/users/:id` | Owner | Update that user's profile. |
| `PUT /api/users/:id/avatar` | Owner | Update that user's avatar URL. |
| `GET /api/users` | Admin | Paginated user listing. |
| `PATCH /api/users/:id/role` | Admin | Change a non-admin user's role to Reader or Author. |
| `PATCH /api/users/:id/status` | Admin | Activate, suspend, or ban a non-admin user. |
| `GET /api/admin/settings` | Admin | Read persisted site settings. |
| `PUT /api/admin/settings` | Admin | Update supported site settings, including registration availability. |
| `GET /api/admin/stats` | Admin | Read dashboard totals. |
| `POST /api/uploads/image` | Author or Admin | Validate and upload one JPEG, PNG, or WebP image (maximum 5 MiB). |
| `GET /api/stats/me` | Author or Admin | Read stats for the authenticated author's published posts. |
| `GET /api/health` | Public | Basic process health and uptime. |

## Configuration and frontend integration

Copy `backend/.env.example` to the environment-specific file loaded by
`backend/server.js` and set real values. The API fails at startup without a
MongoDB URI, a 32-byte `JWT_SECRET`, or production CORS/HTTPS configuration.
Set Google, SMTP, and Cloudinary credentials only when enabling those features;
never commit secrets.

Set the frontend API base URL to the deployed API's `/api` path. Browser clients
using cookies must enable credentials and use an allowed exact CORS origin.
Non-browser clients can use the returned bearer token. Existing demo/local
storage tokens are not accepted by the API. See [AUTH_ENDPOINTS.md](./AUTH_ENDPOINTS.md)
and [COMMENT_WORKFLOW.md](./COMMENT_WORKFLOW.md) for detailed handoffs.
