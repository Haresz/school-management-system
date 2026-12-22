---
name: be-general
description: General backend rules: layering, auth and business rules. Use for any API or server work.
---

# Backend: General
Stack: Node.js, Express, TypeScript, PostgreSQL (`pg`), Zod, jose, bcryptjs, cookie-parser. Lives in `backend/`. No ORM and no query builder.

## Layers
Router -> middleware (authenticate, authorize, validate) -> controller -> service. Controllers stay thin; business rules live in `backend/src/services`.

In production Express also serves `frontend/dist`, so frontend and API share one origin and no CORS is needed.

## Auth
- Signed JWT in an httpOnly, sameSite=lax cookie (secure in production). Secret from env.
- ADMIN: full access. GURU: read-only, limited to classes they teach or are homeroom of. Filter in the query.

## Business rules
- NIS and NIP are unique.
- A student has at most one class. ACTIVE students must have one.
- A class with ACTIVE students cannot be deleted. Check and delete in one transaction; unassign INACTIVE students.
- A class has exactly one homeroom teacher. A homeroom teacher cannot be deleted (assumption).

Related skills: `be-code-style`, `be-database`, `api-contract`.