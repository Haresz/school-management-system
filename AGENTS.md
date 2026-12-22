# School Management System: Agent Rules
Requirements: `docs/requirements.md`. Skills: `.claude/skills/`. Read the relevant skill before coding.

## Stack (do not change)
`frontend/`: React + Vite. `backend/`: Node.js + Express. `shared/`: Zod schemas. Database: PostgreSQL + `pg` (plain parameterized SQL, no ORM/query builder). All TypeScript.

## Backend data rules
- Versioned SQL files in `backend/migrations`, plus a small runner that records applied files and runs each one in a transaction.
- SQL lives in `backend/src/repositories`. Services hold business rules.
- Never concatenate user input into SQL. Whitelist any sort column.
- Transactions use one client from the pool (`BEGIN`, `COMMIT`, `ROLLBACK`, `release`). Lock rows where a check precedes a delete or update.
- Constraints in the schema: unique, foreign keys, checks (`exit_year >= entry_year`), indexes on foreign keys.
- Map error `23505` to 409 and `23503` to 409. `23514` to 400. No row means 404.
- Map `snake_case` columns to the camelCase fields in `api-contract`.

## Focus
1. Do only the current phase. No extra features, pages or libraries.
2. Do not touch unrelated files. Put out-of-scope ideas in `docs/backlog.md`.
3. Per phase: implement, verify, commit, report, STOP and wait for "lanjut".
4. Never claim done without command output.
5. No secrets in git. No database reset, force push or deploy without permission.

## Blockers
A blocker is an ambiguous requirement, a missing credential or decision, or the same error after 2 fix attempts.
Stop, do not work around it, log it in `docs/blockers.md` and report:
Phase / Problem (actual error) / Tried / Options / Recommendation / Needed from user.

Reply to the user in Indonesian.
