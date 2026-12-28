SELECT pg_advisory_xact_lock(hashtext('codezoo schema'));

CREATE TABLE IF NOT EXISTS custom_courses (
    id text PRIMARY KEY,
    content jsonb NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    CHECK (jsonb_typeof(content) = 'object' AND content->>'id' IS NOT DISTINCT FROM id)
);
