-- Sign-in to submit, admin review before anything is public.
CREATE TABLE IF NOT EXISTS admins (user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE);
ALTER TABLE admins ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION is_admin() RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$ SELECT EXISTS (SELECT 1 FROM admins WHERE user_id = auth.uid()) $$;
GRANT EXECUTE ON FUNCTION is_admin() TO anon, authenticated;

DO $$
DECLARE t text; p record;
BEGIN
  FOREACH t IN ARRAY ARRAY['campuses','colleges','listings','vendor_services'] LOOP
    -- existing rows stay approved; new rows start pending
    EXECUTE format('ALTER TABLE %I ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT ''approved''', t);
    EXECUTE format('ALTER TABLE %I ALTER COLUMN status SET DEFAULT ''pending''', t);
    EXECUTE format('ALTER TABLE %I ADD COLUMN IF NOT EXISTS submitted_by uuid DEFAULT auth.uid()', t);
    FOR p IN SELECT policyname FROM pg_policies WHERE schemaname = 'public' AND tablename = t LOOP
      EXECUTE format('DROP POLICY %I ON %I', p.policyname, t);
    END LOOP;
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('GRANT SELECT ON %I TO anon, authenticated', t);
    EXECUTE format('GRANT INSERT, UPDATE, DELETE ON %I TO authenticated', t);
    EXECUTE format('CREATE POLICY read_rows ON %I FOR SELECT USING (status = ''approved'' OR submitted_by = auth.uid() OR is_admin())', t);
    EXECUTE format('CREATE POLICY submit_rows ON %I FOR INSERT TO authenticated WITH CHECK (status = ''pending'' AND submitted_by = auth.uid())', t);
    EXECUTE format('CREATE POLICY admin_update ON %I FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin())', t);
    EXECUTE format('CREATE POLICY admin_delete ON %I FOR DELETE TO authenticated USING (is_admin())', t);
  END LOOP;
END $$;

-- Submitters cannot mark their own listing as featured
ALTER POLICY submit_rows ON listings WITH CHECK (status = 'pending' AND submitted_by = auth.uid() AND featured IS NOT TRUE);
