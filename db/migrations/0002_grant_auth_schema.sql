-- The `authenticated` role must be able to call auth.user_id() (used in column defaults,
-- RLS policies and the RPC functions). Without this, every request fails with
-- "permission denied for schema auth" (42501).
grant usage on schema auth to authenticated;
grant execute on all functions in schema auth to authenticated;
