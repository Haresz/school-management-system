---
name: api-contract
description: Single source of truth for endpoints, payloads and errors. Use whenever building or consuming the API.
---

# API Contract
Base `/api`. JSON only. Auth via `session` cookie. Ids are strings.
Change this file only with user approval.

## Response envelope
Single/stats/report success: `{ "data": ... }`. Delete and logout: `204`, no body.
List success: `{ "data": [...], "meta": { "page": 1, "pageSize": 10, "total": 0, "totalPages": 0 } }`.
Error: `{ "error": { "message": "NIS sudah digunakan", "fields": { "nis": "NIS sudah digunakan" } } }`

Status: 200, 201, 204, 400 validation, 401 not logged in, 403 forbidden, 404 not found, 409 conflict, 500.

## Types
```ts
type Role = "ADMIN" | "GURU";
type Gender = "MALE" | "FEMALE";
type User = { id: string; email: string; role: Role; teacherId: string | null };
type TeacherRef = { id: string; nip: string; name: string };
type ClassRef = { id: string; name: string };
type Student = { id: string; nis: string; name: string; gender: Gender; entryYear: number; exitYear: number | null; status: "ACTIVE" | "INACTIVE"; class: ClassRef | null };
type Teacher = TeacherRef & { gender: Gender; entryYear: number; exitYear: number | null; email: string | null; classes: ClassRef[]; homeroomOf: ClassRef[] };
type SchoolClass = ClassRef & { major: string; homeroomTeacher: TeacherRef; teachers: TeacherRef[]; activeStudentCount: number };
type PaginationMeta = { page: number; pageSize: number; total: number; totalPages: number };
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
| /students | GET, POST, GET/PATCH/DELETE /:id | `{ nis, name, gender, entryYear, exitYear?, status, classId }` |
| /teachers | GET, POST, GET/PATCH/DELETE /:id | `{ nip, name, gender, entryYear, exitYear?, email?, password? }` |
| /classes | GET, POST, GET/PATCH/DELETE /:id | `{ name, major, homeroomTeacherId, teacherIds: string[] }` |

- GET list returns `{ data, meta }` (paginated). GET one, POST (201) and PATCH return the object.
- List query params: `page` (default 1), `pageSize` (default 10, max 100, values above max are clamped), `search` (optional).
- Search: students by name/NIS, teachers by name/NIP, classes by name/major (case-insensitive). Lists are sorted by name A-Z (stable).
- `classId` is required when status is ACTIVE, nullable otherwise.
- `exitYear`, when provided, must be `>= entryYear`. A student with `exitYear` set must have status `INACTIVE` (otherwise 400).
- A teacher with `exitYear` set is inactive: cannot be assigned as homeroom or teaching teacher (400). Setting `exitYear` on a current homeroom teacher is rejected (409). A non-homeroom teacher given an `exitYear` is removed from class teaching lists.
- Teacher `email` and `password` (min 8) come together and create or update the GURU account.
- `teacherIds` replaces the whole teaching list.

## Errors by case
- Duplicate NIS, NIP, email or class name: 409 with `fields`.
- Delete class with active students: 409.
- Delete homeroom teacher: 409.
- Set exitYear on a homeroom teacher: 409.
- Assign an inactive teacher to a class (homeroom/teaching): 400 with `fields`.
- Invalid exitYear / student exitYear with ACTIVE status: 400 with `fields`.

## Reports (GET, one item per class)
| Path | Item |
|---|---|
| /reports/students-by-class | `{ class: ClassRef, students: [{ id, nis, name }] }` |
| /reports/teachers-by-class | `{ class: ClassRef, teachers: [{ id, nip, name, isHomeroom }] }` |
| /reports/homeroom | `{ class: ClassRef, homeroomTeacher: TeacherRef, students: [{ id, nis, name }] }` |

Reports include ACTIVE students only, sorted by class name. Teacher lists include the homeroom teacher once. Reports are NOT paginated.

## Statistics & dashboard (GET, scoped for GURU like other reads)
Computed from all data (not the current page), within the caller's scope.

| Path | Data |
|---|---|
| /students/stats | `{ active: number, male: number, female: number }` (male/female count ACTIVE students only) |
| /teachers/stats | `{ total: number, male: number, female: number }` (active teachers only; `total` = active count) |
| /classes/stats | `{ total: number, majors: number }` (distinct majors) |
| /dashboard/summary | `{ teachers: number, students: number, classes: number, yearly: { year: number, studentsIn: number, studentsOut: number }[] }` (teachers/students = active, classes = total; yearly derived from entry/exit years, sorted by year) |
