# Comment API workflow

## What changed

- Comments are stored in MongoDB through `models/comment.model.js`.
- New comments are immediately visible; there is no approval or pending state.
- `status` is `visible` or `hidden`. Authors can hide comments on their posts; admins can manage all comments.
- Comment creation, editing, hiding, and deletion use the authenticated user from the JWT, never a client-supplied `userId`.
- Replies reference a parent comment. Deleting a comment removes its full reply subtree.
- `Post.commentCount` tracks total comments (including hidden comments) and is adjusted on create/delete; hiding a comment does not change the total.
- Lists are paginated and ordered oldest-first for threaded display.
- Existing records with a status other than `hidden` are treated as visible in API responses. Seed new records with `visible` (or omit `status`) and omit `isApproved`.

## Request and response cycle

1. Express parses the request and applies CORS handling.
2. Protected routes validate the bearer token or `accessToken` cookie. The authentication middleware loads the active, verified user and places `{ id, _id, role }` on `req.user`.
3. The comment controller passes request data and the authenticated actor to `services/comment.service.js`.
4. The service validates identifiers, payloads, post visibility, reply relationships, and ownership; it performs the MongoDB reads/writes through the Mongoose models.
5. The controller returns `{ "success": true, "data": ... }`. Comment objects use string `id`, `postId`, `userId`, and nullable `parentId` fields.
6. Route misses and thrown async errors reach the global middleware. It returns a consistent `{ "success": false, "statusCode": ..., "message": ..., "code": ... }` response, with validation details when applicable. Internal errors do not expose their messages outside development.

## Comment endpoints

All paths below are relative to `/api/comments`.

| Method and path | Access | Purpose |
| --- | --- | --- |
| `GET /post/:postId?page=1&limit=10` | Public; optional JWT | Get visible comments for a published post. Returns a page. |
| `GET /post/:postId?includeHidden=true&page=1&limit=10` | Post author or admin | Include hidden comments for post management. |
| `GET /?page=1&limit=10&status=visible&postId=...` | Admin | Paginated global comment list; optional `status` and `postId` filters. |
| `GET /:id` | Public; optional JWT | Get one visible comment. Post authors/admins can also retrieve hidden comments. |
| `POST /` | Authenticated user | Create a comment or reply. |
| `PUT /:id` | Comment owner | Edit the comment body. |
| `DELETE /:id` | Comment owner, post author, or admin | Delete the comment and all nested replies. |
| `PATCH /:id/status` | Post author or admin | Set `status` to `hidden` or `visible`. |

### Payloads

Create a top-level comment:

```json
{
  "postId": "507f1f77bcf86cd799439011",
  "body": "A useful question or response."
}
```

Create a reply by adding `"parentId": "<comment ObjectId>"`. The parent must belong to the same post and must not be hidden. The authenticated user supplies the author identity; do not send `userId`.

Edit:

```json
{ "body": "Updated comment text." }
```

Hide or restore:

```json
{ "status": "hidden" }
```

### Paginated response

List endpoints return:

```json
{
  "success": true,
  "data": {
    "comments": [],
    "page": 1,
    "pageSize": 10,
    "total": 0,
    "totalPages": 0
  }
}
```

`COMMENTS_PER_PAGE` in `config/index.js` sets the default page size (10). `MAX_COMMENTS_PER_PAGE` caps a requested page size (50). Page numbers start at 1. Invalid page/limit values return a `400 VALIDATION_ERROR`.

## MongoDB seed data

Use actual MongoDB ObjectIds that reference existing Post and User documents. Frontend fixture IDs such as `post-1` or `user-reader` are not valid references. A comment document has this shape:

```json
{
  "postId": "507f1f77bcf86cd799439011",
  "userId": "507f1f77bcf86cd799439012",
  "parentId": null,
  "body": "A useful question or response.",
  "status": "visible"
}
```

`createdAt` and `updatedAt` are managed by Mongoose timestamps. Set `parentId` to the parent comment ObjectId for replies. For older comment data, map `approved` and `pending` to `visible`, retain `hidden`, and remove `isApproved`.

## Frontend handoff

The frontend is intentionally not changed in this backend task. To consume this API:

1. Use a real backend access token (or the backend's HttpOnly cookie); the existing `demo-token-*` value is not accepted by JWT middleware.
2. Update comment reads to unwrap `response.data.data.comments` and pagination metadata. Public pages should call the per-post endpoint; `GET /api/comments` is admin-only.
3. Send `postId`, `parentId` (optional), and `body` when creating; do not send `userId`. The backend derives it from the JWT.
4. Replace `approved`/`pending`/`isApproved` checks and approve actions with `visible`/`hidden`. A new comment is visible as soon as it is created.
5. Use the `id` and string reference fields from the API response. For author tools, fetch each owned post's comments with `includeHidden=true`; authors cannot use the global admin listing.
6. Keep hide/restore actions for post authors/admins and delete actions for comment owners/post authors/admins. Display pages using `page`, `pageSize`, `total`, and `totalPages`.

## Error behavior

The global error middleware handles application errors, Mongoose validation and cast errors, duplicate-key conflicts, malformed JSON, oversized request bodies, upload errors, and unknown routes. Error responses include `success: false`, `statusCode`, and `message`; expected errors may include `code` and field-level `errors`. Stack traces and unexpected internal details are only returned in development.
