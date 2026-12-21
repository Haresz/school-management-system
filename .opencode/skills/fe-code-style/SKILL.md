---
name: fe-code-style
description: Frontend TypeScript and React code style. Use whenever writing or editing frontend code.
---

# Frontend: Code Style
- TypeScript strict. No `any`, no `@ts-ignore`.
- Files `kebab-case.tsx`, components `PascalCase`, hooks `useXxx`, identifiers in English.
- Structure: `frontend/src/pages` (route pages), `frontend/src/routes` (router and guards), `src/components/ui` (generic), `src/features/<domain>` (domain UI and hooks).
- Function components and hooks only. Routing with React Router.
- One exported component per file. Split files over about 150 lines.
- Type props explicitly. Derive values during render; avoid `useEffect` for derived state.
- Use stable ids as list keys, never the index.
- Extract an abstraction only after a second use. Comment the "why" only.

Verify inside `frontend/`: `npm run lint && npx tsc --noEmit && npm run build`.