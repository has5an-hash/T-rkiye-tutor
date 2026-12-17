BEGIN;
CREATE TABLE IF NOT EXISTS lesson_reports (
  lesson_id bigint PRIMARY KEY REFERENCES lessons(id) ON DELETE CASCADE,
  topic varchar(120) NOT NULL CHECK(length(trim(topic))>0),
  summary text NOT NULL CHECK(length(trim(summary)) BETWEEN 1 AND 4000),
  homework text NOT NULL DEFAULT '' CHECK(length(homework)<=2000),
  internal_notes text NOT NULL DEFAULT '' CHECK(length(internal_notes)<=4000),
  updated_by bigint NOT NULL REFERENCES accounts(id),
  updated_at timestamptz NOT NULL DEFAULT now()
);
COMMIT;
