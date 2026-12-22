-- SekolahKu: initial schema (PostgreSQL / Supabase)

CREATE TABLE teachers (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nip         text NOT NULL CONSTRAINT teachers_nip_key UNIQUE,
  name        text NOT NULL,
  gender      text NOT NULL CHECK (gender IN ('MALE', 'FEMALE')),
  entry_year  smallint NOT NULL,
  exit_year   smallint,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT teachers_years_check CHECK (exit_year IS NULL OR exit_year >= entry_year)
);

CREATE TABLE classes (
  id                   uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name                 text NOT NULL CONSTRAINT classes_name_key UNIQUE,
  major                text NOT NULL,
  homeroom_teacher_id  uuid NOT NULL REFERENCES teachers(id) ON DELETE RESTRICT,
  created_at           timestamptz NOT NULL DEFAULT now(),
  updated_at           timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE students (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nis         text NOT NULL CONSTRAINT students_nis_key UNIQUE,
  name        text NOT NULL,
  gender      text NOT NULL CHECK (gender IN ('MALE', 'FEMALE')),
  entry_year  smallint NOT NULL,
  exit_year   smallint,
  status      text NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE')),
  class_id    uuid REFERENCES classes(id) ON DELETE RESTRICT,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT students_years_check CHECK (exit_year IS NULL OR exit_year >= entry_year),
  CONSTRAINT students_active_class_check CHECK (status <> 'ACTIVE' OR class_id IS NOT NULL),
  CONSTRAINT students_exit_status_check CHECK (exit_year IS NULL OR status = 'INACTIVE')
);

CREATE TABLE teacher_classes (
  teacher_id  uuid NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  class_id    uuid NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  PRIMARY KEY (teacher_id, class_id)
);

CREATE TABLE users (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email          text NOT NULL CONSTRAINT users_email_key UNIQUE,
  password_hash  text NOT NULL,
  role           text NOT NULL CHECK (role IN ('ADMIN', 'GURU')),
  teacher_id     uuid CONSTRAINT users_teacher_id_key UNIQUE
                 REFERENCES teachers(id) ON DELETE CASCADE,
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX students_class_id_idx ON students (class_id);
CREATE INDEX classes_homeroom_teacher_id_idx ON classes (homeroom_teacher_id);
CREATE INDEX teacher_classes_class_id_idx ON teacher_classes (class_id);

-- Block the public Supabase Data API (no policies on purpose)
ALTER TABLE teachers        ENABLE ROW LEVEL SECURITY;
ALTER TABLE classes         ENABLE ROW LEVEL SECURITY;
ALTER TABLE students        ENABLE ROW LEVEL SECURITY;
ALTER TABLE teacher_classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE users           ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS schema_migrations ENABLE ROW LEVEL SECURITY;