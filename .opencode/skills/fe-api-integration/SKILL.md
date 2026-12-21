---
name: fe-api-integration
description: How the frontend calls the API. Use whenever fetching or mutating data.
---

# Frontend: API Integration
Follow `api-contract` exactly. If it is wrong or incomplete, report a blocker; do not invent fields.

- One typed client in `frontend/src/lib/api-client.ts`. Components never call `fetch` directly.
- Call relative `/api` paths. In development Vite proxies them to Express.
- The client sends JSON, includes same-origin cookies and throws `ApiError { status, message, fields }`.
- Handle errors: 400 show field errors; 401 redirect to `/login` (except on the login request); 403 show "Tidak punya akses"; 404 show empty state; 409 show the server message; 500 show a generic message.
- Disable submit while pending to prevent double submission.
- After a mutation, refetch the affected list.
- Reuse Zod schemas from `shared/schemas` for form validation and types.