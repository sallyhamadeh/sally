BEGIN;

ALTER TABLE skill_requests
    ADD COLUMN IF NOT EXISTS learning_goal VARCHAR(500),
    ADD COLUMN IF NOT EXISTS matched_match_id INTEGER REFERENCES matches(match_id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS skill_requests_matched_match_user_idx
    ON skill_requests (matched_match_id, user_id);

COMMIT;
