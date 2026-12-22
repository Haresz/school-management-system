# Prompts
## Start
Read CLAUDE.md, docs/ and all skills. Do not code yet. Reply in Indonesian with a requirement summary, file plan per phase, and risks. Wait for "lanjut".

## Phases ("Do Phase N only, then report and stop.")
1. Setup `frontend/`, `backend/`, `shared/` (npm workspaces), Vite proxy, SQL migrations + runner, seed. Skills: be-general, be-database, be-code-style.
2. Auth and roles. Skills: be-general, api-contract, fe-api-integration.
3. CRUD API and UI. Skills: all fe-*, be-*, api-contract, brand-guideline.
4. Three reports. Skills: api-contract, fe-general.
5. E2E, UI states, README (setup, .env.example, demo accounts, assumptions), LICENSE.

## If the agent drifts
Stop. That is outside Phase N. Revert the unrequested changes, log the idea in docs/backlog.md and resume the task.
