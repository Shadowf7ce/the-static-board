# THE STATIC BOARD — project status

## Implemented
- React/Vite archive interface with search, status filtering, record details, submission, replies, and status updates.
- Express REST API backed by MongoDB Atlas via Mongoose.
- Repeatable local JSON-to-MongoDB import using upserts that do not overwrite existing database records.
- Health, discussion CRUD-style routes, analytics summary, and JSON export endpoints.
- Request body size limit, basic security headers, CORS origin allow-list support, write throttling, and input validation.
- Python/Pandas descriptive analytics that can read either a local JSON snapshot or the running API's MongoDB-backed export.
- Unit tests for input validation.

## Verified in this delivery environment
- `node --test backend/test/*.test.js`: 5 tests passed.
- Existing frontend production build was previously reported successful by the project owner; re-run `npm.cmd run build` after applying this update.

## Must still be completed by the owner / in a real deployment environment
- Re-run full CRUD and persistence checks against the owner's live Atlas cluster after applying the consolidated update.
- Authentication and role-based moderation are not implemented. The current board uses pseudonymous aliases, not user accounts.
- Run the Python analytics script in the owner's Python environment and inspect generated outputs.
- Conduct accessibility and usability testing; the case study must not claim research that has not occurred.
- Create an actual Figma prototype and add verified screenshots/flows. Documentation is not a Figma deliverable.
- Add end-to-end tests and deploy frontend/backend with production environment variables and restricted CORS origins.
- Rotate the Atlas database password because it was exposed in a shared archive/chat; update the owner's private backend `.env` afterward.

## Important data note
MongoDB is the source of truth when the backend runs. Keep `backend/.env` private and never commit it. The local JSON files are migration snapshots / backups and are excluded from Git.
