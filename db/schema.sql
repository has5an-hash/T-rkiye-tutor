CREATE TABLE leads (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 name varchar(100) NOT NULL,
 language varchar(40) NOT NULL CHECK(language IN ('Turkish','English','German','French')),
 level varchar(4) NOT NULL CHECK(level IN ('A1','A2','B1','B2','C1','C2')),
 status varchar(20) NOT NULL DEFAULT 'new' CHECK(status IN ('new','contacted','trial','enrolled')),
 created_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO leads(name,language,level,status) VALUES
('Demo learner 01','Turkish','A1','new'),
('Demo learner 02','German','B1','trial'),
('Demo learner 03','English','A2','enrolled');