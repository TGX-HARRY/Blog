# Authentication endpoint additions

## Google sign-in

First request a one-use challenge:

`GET /api/auth/google/nonce`

```json
{
  "success": true,
  "data": {
    "nonce": "<short-lived random challenge>",
    "expiresIn": 300
  }
}
```

Pass that nonce to Google Identity Services when requesting the ID token, then
submit both values:

`POST /api/auth/google`

```json
{
  "credential": "<Google Identity Services ID token>",
  "nonce": "<the same challenge>",
  "role": "READER"
}
```

The backend verifies the ID token signature, audience, expiry, subject,
one-use nonce, and Google's `email_verified` claim using `GOOGLE_CLIENT_ID`.
Send the ID token credential—not a client-supplied profile, email, or Google
access token. The route can create a Reader or Author account; omitting `role`
creates a Reader. Clients cannot create or promote an Administrator through
this endpoint.

On success the response contains the sanitized user, an access token for
non-browser clients, and an HttpOnly `accessToken` cookie for browser clients.
Google provider subjects are stored separately from user profile data and are
uniquely linked to one account.

## Logout

`POST /api/auth/logout`

Requires the current access token either in the `accessToken` cookie or an
`Authorization: Bearer <token>` header. The API revokes that token until its
expiration and clears the browser cookie. Reusing the token after logout
returns `401`.

## Configuration

Configure `GOOGLE_CLIENT_ID` in the environment-specific file used by
`server.js` (`.env.development` or `.env.production`). Use the same OAuth
client ID configured for Google Identity Services, and register the frontend
origin in Google Cloud Console. Do not commit credentials.

The Google sign-in route is disabled with `503` until `GOOGLE_CLIENT_ID` is set.

## Email verification and password recovery

- `POST /api/auth/verify-email` accepts `{ "token": "..." }`.
- `POST /api/auth/resend-verification` accepts `{ "email": "..." }` and
  intentionally returns the same response whether the account exists or needs
  a verification email.
- `POST /api/auth/forgot-password` accepts `{ "email": "..." }` and returns a
  generic response to prevent account enumeration.
- `POST /api/auth/reset-password` accepts `token`, `newPassword`, and
  `confirmPassword`. Tokens are single-use, hashed at rest, and expire.

Registration and password recovery require SMTP configuration. Verification
and reset emails link to the frontend routes `/verify-email` and
`/reset-password`; those pages should POST the token back to the API.
