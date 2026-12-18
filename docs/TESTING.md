# Testing Summary

| Suite | Location | Tooling | Status |
|---|---|---|---|
| Frontend components + validation | `client/src/test` | Vitest + React Testing Library | **8/8 passed** (run during development) |
| Backend auth / complaints / admin / DB | `server/tests` | Jest + Supertest + mongodb-memory-server (replica set) | **Written, NOT yet executed** |

## Why the backend suites have not been run
They were authored in an environment that cannot download the MongoDB binary that `mongodb-memory-server` needs (network blocked), so the first run attempt failed at the download step before any test executed. **No backend test result is claimed.** On a normal machine run:

```bash
cd server && npm install && npm test
```

Record the real pass/fail counts below and fix anything that fails (the first run is the first real verification).

### What the backend suites cover (≈ 25 tests)
- **auth**: register, ignored client role, duplicate email, weak password, invalid/valid login, deactivated account, missing auth + missing CSRF header, role enforcement, logout.
- **complaints**: create (history + notifications for user and admins), missing fields, invalid/inactive category, cross-user access → 404, user cannot change status/priority, full workflow + invalid/duplicate transitions + history values, reopen with reason, internal-comment privacy, invalid ids.
- **admin**: dashboard numbers from real documents (incl. average resolution time), filters/search/pagination, NoSQL-operator injection ignored, assignment rules, self-deactivation/last-admin guards, CSV export + formula-injection escaping, category deactivation and duplicate names.

### Results log (fill in)
| Date | Command | Passed | Failed | Notes |
|---|---|---|---|---|
| | `npm test` (server) | | | |
| | `npm test` (client) | 8 | 0 | |

## Manual verification checklist (not yet performed)
- [ ] Register → submit complaint with a PDF and a PNG → open it from the dashboard
- [ ] Admin: assign → In Progress → Resolved; user receives notifications at each step
- [ ] User reopens with a reason; admins are notified
- [ ] Internal note invisible to the user account
- [ ] CSV opens in Excel/Sheets; charts match the numbers in MongoDB
- [ ] Layout at 375 px, 768 px, 1280 px
