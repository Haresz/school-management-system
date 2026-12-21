---
name: be-code-style
description: Backend code style. Use whenever writing or editing server code.
---

# Backend: Code Style
- TypeScript strict. No `any`.
- Folders under `backend/src`: `routes`, `controllers`, `services`, `middlewares`, `lib`.
- One central error middleware, registered last. Pass async errors to it.
- Files `kebab-case.ts`; services named `<domain>-service.ts`.
- Validate every input (body, params, query) with Zod before use.
- Services throw `AppError(status, message, fields?)`; the error middleware maps them to responses.
- Map Prisma `P2002` to 409 and `P2025` to 404.
- Never return `passwordHash`; use explicit `select`.
- No secrets in code or logs. Never expose stack traces.
- Read env variables through one validated module.

Verify inside `backend/`: `npm run lint && npx tsc --noEmit`.