SELECT pg_advisory_xact_lock(hashtext('codezoo schema'));

CREATE TABLE IF NOT EXISTS users (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    username text NOT NULL UNIQUE,
    password_hash text NOT NULL,
    is_admin boolean NOT NULL DEFAULT false,
    first_name text,
    last_name text,
    email text UNIQUE,
    mobile text,
    gender text,
    google_id text UNIQUE
);

CREATE TABLE IF NOT EXISTS user_progress (
    user_id integer PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    points integer NOT NULL DEFAULT 0,
    level integer NOT NULL DEFAULT 1,
    xp_to_next_level integer NOT NULL DEFAULT 100,
    badges integer NOT NULL DEFAULT 0,
    rank_val integer NOT NULL DEFAULT 0,
    streak integer NOT NULL DEFAULT 0,
    last_login date,
    completed_skills jsonb NOT NULL DEFAULT '{}'::jsonb,
    unlocked_achievements jsonb NOT NULL DEFAULT '[]'::jsonb
);
