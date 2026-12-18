# ResolveIT API Reference

Base URL: `http://localhost:5000/api` · JSON in/out · Auth via HTTP-only cookie (`COOKIE_NAME`).
**Every non-GET request must send the header `X-Requested-With: XMLHttpRequest`** (CSRF guard; the React client does this automatically).

Response envelope: `{ "success": true, "message": "...", "data": {...} }` or `{ "success": false, "message": "...", "errors": [{field,message}] }`.
List endpoints return `data: { items, pagination: { page, limit, total, pages } }`.

## Auth
| Method | Path | Access | Notes |
|---|---|---|---|
| POST | /auth/register | public | `{name,email,phone?,password}` → always creates role `user` |
| POST | /auth/login | public | `{email,password}`; rate-limited (20 / 15 min) |
| POST | /auth/logout | any | clears cookie |
| GET | /auth/me | auth | current user |
| PATCH | /users/me | auth | `{name,phone}` |
| PATCH | /users/me/password | auth | `{currentPassword,newPassword}` |

## Complaints (owner or admin)
| Method | Path | Notes |
|---|---|---|
| POST | /complaints | `multipart/form-data`: title, description, category, priority, location, `attachments` (≤5 files, JPG/PNG/PDF, 5 MB each) |
| GET | /complaints/my | query: `search,status,priority,category,from,to,sortBy(createdAt\|updatedAt\|priorityRank),order,page,limit` |
| GET | /complaints/my/summary | counts + 5 recently updated |
| GET | /complaints/:id | `_id` or `RIT-…` id. Returns `{complaint, comments, history}` (internal items hidden from users). Non-owners get 404 |
| PATCH | /complaints/:id | owner only, only while status is `Submitted`: title/description/priority/location |
| POST | /complaints/:id/comments | `{message, visibility}`; `internal` honoured only for admins |
| GET | /complaints/:id/history | activity history |
| POST | /complaints/:id/reopen | `{reason}`; Resolved/Closed → Under Review; records previous status + reason |

## Admin (role `admin`)
| Method | Path | Notes |
|---|---|---|
| GET | /admin/dashboard | totals, byStatus, byPriority, byCategory, 12-month trends |
| GET | /admin/complaints | same filters as above plus `statusGroup=pending\|active\|resolved`, `assignedTo` (id or `unassigned`), `submittedBy`; `search` also matches user name/email |
| PATCH | /admin/complaints/:id/status | `{status, remarks?}` – valid transitions only |
| PATCH | /admin/complaints/:id/priority | `{priority, remarks?}` |
| PATCH | /admin/complaints/:id/assign | `{assignedTo, remarks?}` – assignee must be an active admin |
| GET | /admin/staff | active admins (assignment dropdown) |
| GET | /admin/users | `search, role, isActive, page, limit` |
| GET | /admin/users/:id | user + complaint history |
| PATCH | /admin/users/:id/status | `{isActive}`; blocks self-deactivation and removing the last active admin |
| PATCH | /admin/users/:id/role | `{role}`; same guards |
| POST | /admin/categories | `{name, description?}` |
| PATCH | /admin/categories/:id | edit |
| PATCH | /admin/categories/:id/status | `{isActive}` (no delete endpoint by design) |
| GET | /admin/reports/overview | same payload as dashboard |
| GET | /admin/reports/export | CSV; accepts the complaint filters |

## Categories & notifications
| Method | Path | Notes |
|---|---|---|
| GET | /categories | active categories; admins may add `?all=true&withCounts=true` |
| GET | /notifications | `page, limit, unread=true` → `{items, unreadCount, pagination}` |
| PATCH | /notifications/read-all | mark all read |
| PATCH | /notifications/:id/read | mark one read (own notifications only) |

## Status workflow
`Submitted → Under Review → Assigned → In Progress → Resolved → Closed`. Anything else returns 400. “Assigned” requires an assignee; assigning while *Under Review* advances to *Assigned* automatically. Reopen returns the complaint to *Under Review*.
