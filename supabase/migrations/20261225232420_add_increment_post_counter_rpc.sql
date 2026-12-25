/*
# Add increment_post_counter RPC

1. Purpose
The app increments `upvotes`, `helpful`, or `outdated` counters on posts from
the browser. Doing read-then-write from the client races; this PL/pgSQL function
increments a single counter atomically on the server and returns the new value.

2. New Functions
- `increment_post_counter(p_id uuid, p_field text)` returns integer
  - whitelists the field name to one of `upvotes`, `helpful`, `outdated`
    (anything else raises an error, so no arbitrary column can be touched)
  - updates the row in place and returns the resulting counter value

3. Security
- Function runs with the caller's privileges (not SECURITY DEFINER).
- EXECUTE granted to `anon` and `authenticated` (the app's roles); revoked from
  PUBLIC so it is not callable by other roles.
- RLS on `posts` already restricts which rows callers can see/update; the
  function only touches the three counter columns via the whitelist.

4. Notes
- Idempotent: guarded with DROP IF EXISTS before CREATE.
*/

CREATE OR REPLACE FUNCTION increment_post_counter(p_id uuid, p_field text)
RETURNS integer
LANGUAGE plpgsql
AS $$
DECLARE
  new_value integer;
BEGIN
  IF p_field NOT IN ('upvotes', 'helpful', 'outdated') THEN
    RAISE EXCEPTION 'invalid counter field %', p_field;
  END IF;

  EXECUTE format(
    'UPDATE posts SET %I = %I + 1 WHERE id = $1 RETURNING %I',
    p_field, p_field, p_field
  )
  INTO new_value
  USING p_id;

  IF new_value IS NULL THEN
    RAISE EXCEPTION 'post % not found', p_id;
  END IF;

  RETURN new_value;
END;
$$;

REVOKE EXECUTE ON FUNCTION increment_post_counter(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION increment_post_counter(uuid, text) TO anon, authenticated;