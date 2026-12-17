BEGIN;
CREATE TABLE IF NOT EXISTS accounts (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email varchar(254) NOT NULL UNIQUE CHECK(email=lower(email)),
  password_hash text NOT NULL,
  role varchar(12) NOT NULL CHECK(role IN ('admin','tutor','student')),
  tutor_id bigint UNIQUE REFERENCES tutors(id),
  student_id bigint UNIQUE REFERENCES students(id),
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((role='admin' AND tutor_id IS NULL AND student_id IS NULL) OR
    (role='tutor' AND tutor_id IS NOT NULL AND student_id IS NULL) OR
    (role='student' AND student_id IS NOT NULL AND tutor_id IS NULL))
);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash char(64) PRIMARY KEY,
  account_id bigint NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_account_idx ON sessions(account_id);
CREATE TABLE IF NOT EXISTS login_attempts (
  identifier_hash char(64) PRIMARY KEY,
  window_start timestamptz NOT NULL,
  attempts integer NOT NULL CHECK(attempts > 0)
);
COMMIT;
