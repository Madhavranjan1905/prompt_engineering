https://uni-local-student-gu-c0ti.bolt.host


## Backend setup (Supabase)
1. Create a Supabase project and run the files in `supabase/migrations` in filename order.
2. Copy `.env.example` to `.env` and fill in the project URL and anon key.
3. In Authentication, add your site URL to the redirect URLs.
4. Sign in once, then make yourself admin in the SQL editor:
   `insert into admins select id from auth.users where email = 'you@example.com';`
5. `npm install && npm run dev`

New zones, colleges, PGs and vendors stay pending until an admin verifies them.
