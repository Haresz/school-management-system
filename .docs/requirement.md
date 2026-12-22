# Requirements (translated from the test PDF)
- Login and logout; roles Admin and Guru.
- CRUD for students, teachers, classes.
- A class has many students; a teacher can teach several classes; each class has one homeroom teacher.
- Table reports: students by class; teachers by class; students with class and homeroom teacher. A class name must not repeat as a main row.
- Unique NIS and NIP; one active class per student; no deleting a class with active students.
- Backend, frontend, API/AJAX, database, GitHub source, runnable and testable, demo.

Assumptions (not in the PDF): Guru is read-only for own classes; a teacher may be homeroom of several classes.

## Approved additions (beyond the PDF)
- Student and Teacher: gender (MALE/FEMALE), entry year (required), exit year (nullable, >= entry year). Student with an exit year is INACTIVE. Teacher with an exit year is inactive.
- A homeroom teacher cannot be given an exit year (409). Inactive teachers cannot be assigned to classes. A non-homeroom teacher given an exit year is removed from teaching lists.
- Class: major (required string, shown as "Jurusan"). No major CRUD.
- Lists (students, teachers, classes): paginated (page default 1, pageSize default 10 max 100) and searchable (students name/NIS, teachers name/NIP, classes name/major). Reports are not paginated.
- Statistics (computed from all data, scoped for GURU): students active+male/female (active only), teachers total+male/female (active only), classes total+distinct majors.
- Dashboard: scorecards (active teachers, active students, classes) and yearly bar charts "Siswa Masuk" / "Siswa Keluar" (derived from entry/exit years), values shown as text. Built with CSS/SVG, no chart library.
