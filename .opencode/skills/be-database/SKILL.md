---
name: be-database
description: PostgreSQL rules using the pg library without any ORM. Use whenever writing or changing schema, migrations, SQL queries, transactions or seed data.
---
# Backend: Database
PostgreSQL through `pg`. No ORM and no query builder.

## Schema
| Table | Columns |
|---|---|
| teachers | id, nip (unique), name, gender, entry_year, exit_year |
| classes | id, name (unique), major, homeroom_teacher_id (FK teachers, RESTRICT) |
| students | id, nis (unique), name, gender, entry_year, exit_year, status, class_id (FK classes, RESTRICT) |
| teacher_classes | teacher_id, class_id (composite PK, both CASCADE) |
| users | id, email (unique), password_hash, role, teacher_id (unique, FK teachers, CASCADE) |

- Ids: `uuid DEFAULT gen_random_uuid()`, returned as strings.
- Every table except teacher_classes has `created_at` and `updated_at`; set `updated_at = now()` on update.
- NIS and NIP are `text`. gender: MALE/FEMALE. status: ACTIVE/INACTIVE. role: ADMIN/GURU (CHECK constraints).
- CHECK `exit_year IS NULL OR exit_year >= entry_year`.
- CHECK `status <> 'ACTIVE' OR class_id IS NOT NULL`.
- CHECK on students: `exit_year IS NULL OR status = 'INACTIVE'`.
- Index class_id, homeroom_teacher_id and teacher_classes(class_id).

## Migrations
- Files: `backend/migrations/001_init.sql`, `002_...sql`.
- The runner records applied files in `schema_migrations` and runs each new file in its own transaction.
- Never edit an applied migration. Never drop or reset a database without permission.

## Queries
- One shared `Pool`. SQL lives only in `backend/src/repositories`.
- Always pass values as `$1, $2`. Never concatenate user input. Whitelist sort columns.
- List columns explicitly. Select `password_hash` only for login.
- Alias to camelCase: `entry_year AS "entryYear"`.
- Avoid N+1: join or aggregate (`json_agg` with `FILTER`).
- Search: `ILIKE $1`, escaping `%` and `_` in the input.
- Pagination: `LIMIT $n OFFSET $m` with a stable `ORDER BY name, id`, plus a matching `COUNT(*)`.
- `COUNT` returns a string; cast with `::int`.

## Transactions
- Take one client with `pool.connect()`, then BEGIN, COMMIT or ROLLBACK, and release in `finally`.
- Class delete: lock the class row (`FOR UPDATE`), reject if active students exist, set `class_id = NULL` on inactive ones, delete.
- Teacher exit or delete: lock the teacher row, reject if homeroom.
- Assigning a homeroom or teaching teacher: lock that teacher row and require `exit_year IS NULL`.

## Errors
23505 -> 409 (map the constraint name to the field). 23503 -> 409. 23514 -> 400. No row -> 404.

## Seed
Idempotent (`ON CONFLICT DO NOTHING`): 1 admin, teacher accounts, several classes and majors, more than 10 students across several entry and exit years. Hash passwords with bcryptjs.