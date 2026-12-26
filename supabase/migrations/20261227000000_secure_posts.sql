-- Signed-in users can post; only admins can edit or verify posts.
DROP POLICY IF EXISTS "posts_insert" ON posts;
DROP POLICY IF EXISTS "posts_update" ON posts;
CREATE POLICY "posts_insert" ON posts FOR INSERT TO authenticated WITH CHECK (
  pending AND NOT peer_verified AND NOT verified_author AND featured IS NOT TRUE
  AND upvotes = 0 AND helpful = 0 AND outdated = 0
);
CREATE POLICY "posts_update" ON posts FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());

-- Voting still works for everyone, but only changes the three counters
ALTER FUNCTION increment_post_counter(uuid, text) SECURITY DEFINER SET search_path = public;
