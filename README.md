# ResolveIT – Smart Complaint & Issue Management System

A MERN-stack platform where users submit complaints, track progress and talk to administrators, while administrators prioritise, assign, resolve and analyse issues.

> **Status honesty:** the backend was syntax-checked and smoke-tested for non-database routes; the frontend builds and its 8 tests pass. **The backend integration tests and all end-to-end flows against a real MongoDB have not been run yet** (see [docs/TESTING.md](docs/TESTING.md)). Run them before demonstrating.

## 1. Problem statement
Complaints sent over chat, email or paper get lost, have no owner and no visible progress. ResolveIT gives one tracked, auditable place for every issue in campuses, offices, residential societies and support teams.

## 2. Features
- Register/login (JWT in HTTP-only cookie), profile and password change
- Complaint submission with category, priority, location and JPG/PNG/PDF attachments (server-side type + signature + size checks)
- Strict status workflow `Submitted → Under Review → Assigned → In Progress → Resolved → Closed`, reopen with recorded reason
- Public comments and admin-only internal notes
- Full activity timeline (status, priority, assignment, comments, reopen)
- Persistent in-app notifications (unread badge, mark read / all)
- Admin: all/pending/in-progress/resolved views, search + filters + sorting + pagination, change status/priority, assign, user management (activate/deactivate with last-admin and self guards, promote/demote), category management (deactivate, never delete)
- Analytics from MongoDB aggregations (status, category, priority, 12-month trends, average resolution time) and CSV export
- Transactions for status change / assignment / reopen / comments + history + notifications (automatic fallback on standalone MongoDB)

## 3. Roles
**User** – own complaints only. **Admin** – everything. Public registration can only create users; the first admin comes from the seed script. Roles are always read from the database, never from the client.

## 4. Stack
React 18 + Vite, React Router, Tailwind CSS 3, Axios, React Hook Form + Zod, Recharts, Lucide, react-hot-toast · Node.js, Express 4, Mongoose 8, JWT, bcryptjs, Zod, Multer, Helmet, express-rate-limit, CORS · MongoDB · Jest, Supertest, Vitest, React Testing Library.

## 5. Architecture
```
React SPA ──(cookie + X-Requested-With)──▶ Express: routes → middleware (auth, role, validate) → controllers → services → Mongoose models ──▶ MongoDB
                                                                         └─ storage driver (local ./uploads or Cloudinary)
```

## 6. Database schema
`users` (email unique, role, isActive) · `categories` (name unique, isActive) · `complaints` (complaintId unique, category→categories, submittedBy/assignedTo→users, attachments[], status, priority, resolvedAt/closedAt) · `comments` (complaint, author, visibility) · `complaintHistories` (complaint, action, previous/newValue, performedBy, remarks, internal) · `notifications` (recipient, complaint?, isRead). Indexes on email, complaintId, status, priority, category, submittedBy, assignedTo, createdAt, and notification (recipient,isRead,createdAt).

## 7. API
See [docs/API.md](docs/API.md).

## 8. Folder structure
```
resolveit/
├── server/ src/{config,models,controllers,routes,middleware,services,validators,utils,storage,scripts}, app.js, server.js · tests/ · uploads/
├── client/ src/{components,pages,layouts,routes,context,hooks,services,utils,test}
├── docs/ (API.md, TESTING.md, CODE0_LOG.md) · screenshots/
```

## 9. Prerequisites
Node.js ≥ 18, npm, and MongoDB (Atlas free tier recommended — it is a replica set, so transactions work; or local `mongod`).

## 10. Install
```bash
cd server && npm install
cd ../client && npm install
```

## 11. Environment variables
```bash
cp server/.env.example server/.env      # set MONGODB_URI, JWT_SECRET (32+ random chars), ADMIN_* values
cp client/.env.example client/.env      # VITE_API_URL=http://localhost:5000/api
```
Generate a secret: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`.
**Atlas:** create a cluster → Database Access user → Network Access (allow your IP) → Connect → Drivers → copy the URI into `MONGODB_URI` (add a database name, e.g. `/resolveit`). **Local:** `mongodb://127.0.0.1:27017/resolveit`.
Cloudinary is optional: set all three `CLOUDINARY_*` values to store uploads remotely; otherwise files go to `server/uploads` and are served from `/uploads`.

## 12. Initialise the first admin (and default categories)
Set `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` in `server/.env`, then:
```bash
cd server && npm run seed
```
Safe to re-run. Further admins: log in as admin → Users → user → “Make admin”.

## 13. Run
```bash
cd server && npm run dev        # http://localhost:5000  (health: /api/health)
cd client && npm run dev        # http://localhost:5173
```

## 14. Tests
```bash
cd server && npm test           # needs internet on first run (downloads a MongoDB binary)
cd client && npm test
```

## 15. Screenshots
Add real screenshots to `screenshots/` after running the app (landing, user dashboard, submit form, complaint details, admin overview, complaints table, reports).

## 16. Known limitations
- End-to-end behaviour against a real MongoDB has **not** been verified yet; backend tests unexecuted.
- Locally stored uploads are served publicly by an unguessable filename (no per-file authorization). Use Cloudinary or add a signed-download route for sensitive data.
- Logout clears the cookie but an already-issued JWT stays valid until expiry (7 days); deactivated users are rejected immediately because the user is loaded on every request.
- No password-reset or remember-me flow (deliberately omitted rather than half-built). Notifications poll every 30 s (no Socket.IO).
- Users can edit a complaint via the API (`PATCH /complaints/:id`, only while *Submitted*) but there is no edit screen in the UI.
- Single JS bundle (~965 kB); route-level code splitting would help.
- Dashboard definitions: *Pending* = Submitted + Under Review; *In progress* = Assigned + In Progress; *Resolved* = Resolved + Closed.

## 17. Future enhancements
Socket.IO live notifications, email notifications, password reset, SLA timers and escalation, signed attachment URLs, audit export, i18n.

## 18. AI development experience
See [docs/CODE0_LOG.md](docs/CODE0_LOG.md) — a template to fill with genuine Code0 activity and evidence. No Code0 interactions are claimed in this repository.
