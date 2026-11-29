# InkSpace Backend

The InkSpace backend is a REST API for the InkSpace editorial blogging platform.
It is built with Express, Mongoose, MongoDB, JSON Web Tokens, and Cloudinary.

- Base URL in development: `http://localhost:4000`
- API prefix: `/api`
- Health endpoint: `GET /api/health`
- Primary data store: MongoDB
- Authentication: HttpOnly access-token cookie or Bearer token

## Features

- Reader, author, and administrator role-based access
- Registration, login, logout, email verification, and password recovery
- Google Identity Services sign-in with short-lived, one-use nonces
- JWT signing, verification, expiration, and token revocation
- Published, draft, pending, scheduled, rejected, and featured posts
- Scheduled-post publication
- Post likes, bookmarks, categories, tags, related posts, and view counts
- Hierarchical comments and nested replies
- Comment ownership and post-author/admin moderation
- Public and private user profiles
- User role and account-status administration
- Site settings and dashboard statistics
- Cloudinary image uploads
- CORS allowlisting, Helmet security headers, rate limiting, and CSRF-origin checks
- Structured API errors and Mongoose validation normalization

## Requirements

- Node.js 18 or newer
- npm
- MongoDB
- SMTP credentials for account verification and password recovery
- Google OAuth client ID for Google sign-in
- Cloudinary credentials for image uploads

Google, SMTP, and Cloudinary features can remain disabled unless their credentials are configured.

## Installation

From the repository root:

```bash
cd backend
npm install
cp .env.example .env.development
```

Set real values in `.env.development`, then start the development server:

```bash
npm run dev
```

The server normally runs at `http://localhost:4000`.

For a local production-mode test:

```bash
cp .env.example .env.production
npm run start:prod-local
```

`npm start` also uses production mode.

## Environment Configuration

The server loads `.env.development` or `.env.production` according to `NODE_ENV`.

| Variable | Required | Purpose |
| --- | --- | --- |
| `PORT` | No | API port. Defaults to `4000`. |
| `MONGODB_URI` | Yes | MongoDB connection URI. |
| `JWT_SECRET` | Yes | JWT signing secret. It must contain at least 32 bytes. |
| `CORS_ORIGIN` | Yes in production | Comma-separated exact frontend origins. |
| `FRONTEND_URL` | Yes | Absolute frontend URL used in verification and reset links. |
| `GOOGLE_CLIENT_ID` | For Google sign-in | Google OAuth web client ID. |
| `SMTP_HOST` | For email | SMTP server hostname. |
| `SMTP_PORT` | No | SMTP port. Defaults to `587`. |
| `SMTP_USER` | For email | SMTP username. |
| `SMTP_PASSWORD` | For email | SMTP password. |
| `SMTP_FROM` | For email | Sender address. |
| `SMTP_SECURE` | No | Set to `true` for implicit TLS. |
| `CLOUDINARY_CLOUD_NAME` | For uploads | Cloudinary cloud name. |
| `CLOUDINARY_API_KEY` | For uploads | Cloudinary API key. |
| `CLOUDINARY_API_SECRET` | For uploads | Cloudinary API secret. |
| `AUTH_COOKIE_SECURE` | Recommended in production | Set to `true` outside HTTP development environments. |
| `AUTH_COOKIE_SAME_SITE` | No | `lax`, `strict`, or `none`. Defaults to `lax`. |
| `AUTH_COOKIE_DOMAIN` | No | Optional cookie domain. |
| `TRUST_PROXY` | No | Set to `true` when running behind a trusted reverse proxy. |

Use a long, random `JWT_SECRET`. Never commit real environment files or credentials.

Production startup requires:

- A configured MongoDB URI
- A JWT secret of at least 32 bytes
- Explicit `CORS_ORIGIN` values
- HTTPS frontend and CORS origins
- Secure authentication cookies
- Valid `AUTH_COOKIE_SAME_SITE` configuration

## Running and Scripts

```bash
npm run dev            # Development server with nodemon
npm run start:prod-local
npm start              # NODE_ENV=production node server.js
npm test               # Node test runner
```

## API Overview

The API accepts JSON through `express.json()` and uses a 1 MiB request-body limit.
Successful JSON responses normally use:

```json
{
  "success": true,
  "data": {}
}
```

Errors use:

```json
{
  "success": false,
  "statusCode": 400,
  "message": "Validation failed.",
  "code": "VALIDATION_ERROR"
}
```

### Authentication

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a reader or author |
| `POST` | `/api/auth/login` | Public | Sign in with email/username and password |
| `GET` | `/api/auth/google/nonce` | Public | Obtain a Google sign-in nonce |
| `POST` | `/api/auth/google` | Public | Sign in with a Google ID token |
| `POST` | `/api/auth/verify-email` | Public | Verify an account |
| `POST` | `/api/auth/resend-verification` | Public | Resend verification email |
| `POST` | `/api/auth/forgot-password` | Public | Request password recovery |
| `POST` | `/api/auth/reset-password` | Public | Reset a password |
| `GET` | `/api/auth/me` | Authenticated | Get the current user |
| `PATCH` | `/api/auth/change-password` | Authenticated | Change password |
| `POST` | `/api/auth/logout` | Authenticated | Revoke the current token |

The alias `PATCH /api/auth/changePassword` is also supported.

Public onboarding and credential endpoints are rate-limited. Google sign-in is disabled with `503` when `GOOGLE_CLIENT_ID` is not configured.

### Posts

| Method | Path | Access |
| --- | --- | --- |
| `GET` | `/api/posts` | Optional auth |
| `GET` | `/api/posts/published` | Optional auth |
| `GET` | `/api/posts/featured` | Optional auth |
| `GET` | `/api/posts/categories` | Optional auth |
| `GET` | `/api/posts/tags` | Optional auth |
| `GET` | `/api/posts/slug/:slug` | Optional auth |
| `GET` | `/api/posts/:id` | Optional auth |
| `GET` | `/api/posts/:id/related` | Public |
| `POST` | `/api/posts` | Author or admin |
| `PUT` | `/api/posts/:id` | Post owner or admin |
| `DELETE` | `/api/posts/:id` | Post owner or admin |
| `POST` | `/api/posts/:id/like` | Authenticated |
| `POST` | `/api/posts/:id/bookmark` | Authenticated |
| `POST` | `/api/posts/:id/view` | Public |
| `PATCH` | `/api/posts/:id/featured` | Admin |
| `PATCH` | `/api/posts/:id/status` | Admin |

Authors cannot bypass post visibility or set privileged fields such as status and featured.
Authors' publish and schedule requests enter `PENDING APPROVAL` unless the service rules otherwise.

### Comments

| Method | Path | Access |
| --- | --- | --- |
| `GET` | `/api/comments/post/:postId` | Public; optional auth |
| `GET` | `/api/comments` | Admin |
| `GET` | `/api/comments/:id` | Public; optional auth |
| `POST` | `/api/comments` | Authenticated |
| `PUT` | `/api/comments/:id` | Comment owner |
| `DELETE` | `/api/comments/:id` | Comment owner, post author, or admin |
| `PATCH` | `/api/comments/:id/status` | Post author or admin |

Comment status is `visible` or `hidden`. Deleting a comment removes its reply subtree.
See [COMMENT_WORKFLOW.md](./COMMENT_WORKFLOW.md) for payload and pagination details.

### Users

| Method | Path | Access |
| --- | --- | --- |
| `GET` | `/api/users/me` | Authenticated |
| `PUT` | `/api/users/me` | Authenticated |
| `PUT` | `/api/users/me/avatar` | Authenticated |
| `GET` | `/api/users/:id` | Public |
| `PUT` | `/api/users/:id` | Owner |
| `PUT` | `/api/users/:id/avatar` | Owner |
| `GET` | `/api/users` | Admin |
| `PATCH` | `/api/users/:id/role` | Admin |
| `PATCH` | `/api/users/:id/status` | Admin |

### Administration, Uploads, and Health

| Method | Path | Access |
| --- | --- | --- |
| `GET` | `/api/admin/settings` | Admin |
| `PUT` | `/api/admin/settings` | Admin |
| `GET` | `/api/admin/stats` | Admin |
| `GET` | `/api/stats/me` | Author or admin |
| `POST` | `/api/uploads/image` | Author or admin |
| `GET` | `/api/health` | Public |

The image endpoint field name is `image`. It accepts JPEG, PNG, and WebP files up to 5 MiB.

## Authentication Details

Protected routes accept:

- An `Authorization: Bearer <token>` header, or
- An HttpOnly `accessToken` cookie

If both are provided, the Bearer header takes precedence.

Access tokens:

- Use the HS256 algorithm
- Last one hour
- Use `inkspace-api` as the issuer and audience
- Contain the user ID in `sub`
- Require a matching MongoDB user
- Are invalidated after logout or password change
- Are rejected if the account is suspended or banned
- Are rejected unless the account email is verified

The access-token cookie is scoped to `/api` and uses configured `Secure`, `SameSite`, and domain options.

## Authorization and Security

The backend applies validation and authorization at several layers:

- CORS exact-origin allowlisting
- Helmet HTTP security headers
- JSON and multipart upload limits
- Authentication middleware
- Role checks
- Resource ownership checks
- Post and comment visibility scopes
- Strict request-field allowlists
- One-time verification and password-reset tokens
- Hashed one-time tokens stored in MongoDB
- Revoked-token tracking
- Password-change token invalidation
- Generic verification/reset responses to reduce account enumeration
- One-time Google OAuth nonce consumption
- Google ID-token audience, signature, expiry, subject, and nonce verification
- Centralized error normalization
- Internal stack traces hidden outside development

Unsafe cookie-authenticated `/api` requests without an allowed request `Origin` are rejected.

## Project Structure

```text
backend/
├── server.js                 Express entry point
├── config/
│   ├── index.js              Environment and runtime configuration
│   ├── database.js           MongoDB connection
│   └── cloudinary.js         Cloudinary upload transport
├── controllers/              HTTP request/response adapters
├── routes/                   Express route definitions
├── middleware/               Authentication, upload, and errors
├── services/                 Business rules and MongoDB operations
├── models/                   Active Mongoose schemas
├── utils/                    JWT, validation, API errors, and helpers
├── API_WORKFLOW.md           API behavior and response contract
├── AUTH_ENDPOINTS.md         Authentication integration guide
└── COMMENT_WORKFLOW.md       Comment API and moderation guide
```

## Response and Error Behavior

The global error middleware translates:

- Mongoose validation errors
- Mongoose cast errors
- MongoDB duplicate-key errors
- Malformed JSON
- Oversized JSON bodies
- Multer/upload errors
- Invalid ObjectIds
- Unknown routes
- Unexpected application exceptions

Unexpected `5xx` error details are masked outside development.

## Development Workflow

1. Copy `.env.example` to `.env.development`.
2. Configure `MONGODB_URI` and a 32-byte-or-longer `JWT_SECRET`.
3. Configure CORS and frontend URLs.
4. Add Google, SMTP, and Cloudinary credentials for features you need.
5. Start MongoDB and run `npm run dev`.
6. Call the API through `http://localhost:4000/api`.
7. Run `npm test` before committing.

## Deployment Checklist

- Set `NODE_ENV=production`.
- Configure `.env.production` or the platform environment variables.
- Use an HTTPS MongoDB connection and restricted database credentials.
- Use HTTPS for `FRONTEND_URL` and all CORS origins.
- Set `AUTH_COOKIE_SECURE=true`.
- Use `lax`, `strict`, or `none` according to frontend/API deployment topology.
- Set `TRUST_PROXY=true` only behind a trusted proxy/load balancer.
- Provide real Google, SMTP, and Cloudinary credentials.
- Restrict MongoDB network access.
- Use a secret manager where possible.
- Rotate credentials if they are exposed.
- Put the API behind an HTTPS reverse proxy.
- Configure platform health checks and log monitoring.
- Run database backup and restore procedures.
- Remove or deprecate legacy mock implementations.

## Related Documentation

- [API_WORKFLOW.md](./API_WORKFLOW.md) - complete request and endpoint workflow
- [AUTH_ENDPOINTS.md](./AUTH_ENDPOINTS.md) - Google sign-in and account recovery integration
- [COMMENT_WORKFLOW.md](./COMMENT_WORKFLOW.md) - comment permissions and payloads
- [inkspace_backend_architecture_system_design_guide.md](./inkspace_backend_architecture_system_design_guide.md) - implementation and design details
