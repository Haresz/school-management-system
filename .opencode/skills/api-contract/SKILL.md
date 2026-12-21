---
name: api-contract
description: Single source of truth for endpoints, payloads and errors. Use whenever building or consuming the API.
---

# API Contract
Base `/api`. JSON only. Auth via `session` cookie. Ids are strings. No pagination.
Change this file only with user approval.

## Response envelope
Success: `{ "data": ... }`. Delete and logout: `204`, no body.
Error: `{ "error": { "message": "NIS sudah digunakan", "fields": { "nis": "NIS sudah digunakan" } } }`

Status: 200, 201, 204, 400 validation, 401 not logged in, 403 forbidden, 404 not found, 409 conflict, 500.

## Types
```ts
type Role = "ADMIN" | "GURU";
type User = { id: string; email: string; role: Role; teacherId: string | null };
type TeacherRef = { id: string; nip: string; name: string };
type ClassRef = { id: string; name: string };
type Student = { id: string; nis: string; name: string; status: "ACTIVE" | "INACTIVE"; class: ClassRef | null };
type Teacher = TeacherRef & { email: string | null; classes: ClassRef[]; homeroomOf: ClassRef[] };
type SchoolClass = ClassRef & { homeroomTeacher: TeacherRef; teachers: TeacherRef[]; activeStudentCount: number };
```

## Auth
| Method | Path | Body | Success |
|---|---|---|---|
| POST | /auth/login | `{ email, password }` | 200 User, sets cookie (wrong credentials: 401) |
| POST | /auth/logout | none | 204 |
| GET | /auth/me | none | 200 User |

## CRUD
GURU may only GET, within own classes. Records outside that scope return 404. Writes by GURU return 403.

| Resource | Endpoints | POST body (PATCH: any subset) |
|---|---|---|
| /students | GET, POST, GET/PATCH/DELETE /:id | `{ nis, name, status, classId }` |
| /teachers | GET, POST, GET/PATCH/DELETE /:id | `{ nip, name, email?, password? }` |
| /classes | GET, POST, GET/PATCH/DELETE /:id | `{ name, homeroomTeacherId, teacherIds: string[] }` |

- GET list returns an array; GET one, POST (201) and PATCH return the object.
- `classId` is required when status is ACTIVE, nullable otherwise.
- Teacher `email` and `password` (min 8) come together and create or update the GURU account.
- `teacherIds` replaces the whole teaching list.

## Errors by case
- Duplicate NIS, NIP, email or class name: 409 with `fields`.
- Delete class with active students: 409.
- Delete homeroom teacher: 409.

## Reports (GET, one item per class)
| Path | Item |
|---|---|
| /reports/students-by-class | `{ class: ClassRef, students: [{ id, nis, name }] }` |
| /reports/teachers-by-class | `{ class: ClassRef, teachers: [{ id, nip, name, isHomeroom }] }` |
| /reports/homeroom | `{ class: ClassRef, homeroomTeacher: TeacherRef, students: [{ id, nis, name }] }` |

Reports include ACTIVE students only, sorted by class name. Teacher lists include the homeroom teacher once.