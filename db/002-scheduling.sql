BEGIN;
CREATE EXTENSION IF NOT EXISTS btree_gist;
CREATE TABLE IF NOT EXISTS tutors (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name varchar(100) NOT NULL CHECK (length(trim(name)) > 0),
  language varchar(40) NOT NULL CHECK (language IN ('Turkish','English','German','French')),
  UNIQUE(id,language)
);
CREATE TABLE IF NOT EXISTS students (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name varchar(100) NOT NULL CHECK (length(trim(name)) > 0),
  language varchar(40) NOT NULL CHECK (language IN ('Turkish','English','German','French')),
  level varchar(4) NOT NULL CHECK (level IN ('A1','A2','B1','B2','C1','C2')),
  UNIQUE(id,language)
);
CREATE TABLE IF NOT EXISTS lessons (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  tutor_id bigint NOT NULL,
  student_id bigint NOT NULL,
  language varchar(40) NOT NULL,
  starts_at timestamptz NOT NULL,
  ends_at timestamptz NOT NULL,
  status varchar(12) NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled','completed','cancelled','no-show')),
  FOREIGN KEY (tutor_id,language) REFERENCES tutors(id,language),
  FOREIGN KEY (student_id,language) REFERENCES students(id,language),
  CHECK (ends_at > starts_at AND ends_at <= starts_at + interval '4 hours'),
  CONSTRAINT lessons_tutor_overlap EXCLUDE USING gist (tutor_id WITH =, tstzrange(starts_at,ends_at,'[)') WITH &&) WHERE (status <> 'cancelled'),
  CONSTRAINT lessons_student_overlap EXCLUDE USING gist (student_id WITH =, tstzrange(starts_at,ends_at,'[)') WITH &&) WHERE (status <> 'cancelled')
);
CREATE INDEX IF NOT EXISTS lessons_starts_at_idx ON lessons(starts_at);
COMMIT;
