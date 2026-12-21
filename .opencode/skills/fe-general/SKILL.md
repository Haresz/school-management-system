---
name: fe-general
description: General frontend rules for the School Management System. Use for any page, component, form, table or report work.
---

# Frontend: General
Stack: React, Vite, TypeScript, React Router, Tailwind CSS, Zod. Lives in `frontend/`. Add no other library without approval.

## Pages
`/login`, `/dashboard`, `/students`, `/teachers`, `/classes`, `/reports` (3 tabs). UI copy is in Indonesian.

## Shared components
Button, Input, Select, Modal, ConfirmDialog, DataTable, EmptyState, Toast.

## Rules
- Every data view has loading, empty and error states.
- Hide menus and actions by role. The API remains the real enforcement.
- Destructive actions require a confirmation dialog.
- Reports: a class name appears exactly once as a main row. Render related students or teachers inside that row or with `rowSpan`. Classes with no students still appear.

Related skills: `fe-code-style`, `fe-css-style`, `fe-api-integration`, `brand-guideline`.