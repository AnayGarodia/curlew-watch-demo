-- Curlew: one table for approvals and grants. Adapt types to the site's DB.
CREATE TABLE curlew_records (
  id         TEXT PRIMARY KEY,          -- apr_* | grt_*
  kind       TEXT NOT NULL,             -- 'approval' | 'grant'
  user_id    TEXT,                      -- site's user id (grants + approved approvals)
  token_hash TEXT UNIQUE,               -- grants only; sha256 of the agent token
  revoked    BOOLEAN NOT NULL DEFAULT FALSE,
  expires    BIGINT,                    -- ms epoch; grants only
  data       JSONB NOT NULL             -- full record (agent_name, scopes, ...)
);
CREATE INDEX curlew_records_user ON curlew_records (user_id) WHERE kind = 'grant';
