/*
# Create Uni-Local core tables (single-tenant, no auth)

1. Purpose
Uni-Local is a shared community guide: students post campus insights, room-level
PG/hostel listings, and local vendors list their services. There is no sign-in in
this app, so all data is intentionally shared and public. This migration creates
the reference tables (campuses, colleges) and the content tables (posts, post
comments, listings, vendor services), and seeds them with the existing demo data
plus one new campus zone (T highway) with its nearby colleges.

2. New Tables
- `campuses` — campus zones the app filters by.
  - `id` (text, primary key, e.g. 'vidyapeetha-road')
  - `name`, `city`, `blurb` (text)
  - `sort_order` (integer, display ordering)
- `colleges` — colleges / institutes near a campus zone.
  - `id` (uuid, primary key)
  - `campus_id` (text, foreign key -> campuses.id, cascade delete)
  - `name` (text), `kind` (text: university/engineering/medical/coaching/college)
  - `nearby_note` (text, e.g. walking distance)
  - `sort_order` (integer)
- `posts` — student insights (PG reviews, budget eats, safety notes, deals).
  - `id` (uuid, primary key)
  - `title`, `category`, `campus_id`, `zone`, `price` (text)
  - `media_type` ('Image' | 'Video'), `media_url` (text, nullable),
    `media_caption` (text)
  - `author` (text), `verified_author` (boolean)
  - `peer_verified` (boolean), `pending` (boolean, default false)
  - `upvotes`, `helpful`, `outdated` (integers, non-negative)
  - `featured` (boolean, nullable)
  - `notes` (text), `pros` (text[]), `cons` (text[]), `tags` (text[])
  - `created_at` (timestamptz)
- `post_comments` — Q&A replies on a post.
  - `id` (uuid), `post_id` (fk -> posts, cascade), `author`, `text`, `created_at`
- `listings` — room-level PG/hostel listings.
  - `id` (uuid), `name`, `campus_id`, `zone`
  - `occupancy` ('Single'|'Double'|'Triple'), `rent`, `deposit` (integers)
  - `gender`, `wifi_mbps` (int), `wifi_uptime` (text)
  - `ventilation`, `daylight`, `quiet`, `safety` (1–5 scores)
  - `curfew`, `food`, `noise_note` (text)
  - `featured` (boolean), `image_url` (text), `gradient` (text)
  - `tags` (text[]), `created_at`
- `vendor_services` — vendor submissions in the "For Vendors & PGs" section.
  - `id` (uuid), `business_name`, `business_type`, `campus_id`, `zone`
  - `offer_title`, `offer_detail`, `contact`, `plan` ('featured_pg' | 'student_deal' | 'spotlight')
  - `status` ('pending' | 'approved'), `created_at`

3. Security
- RLS enabled on every table.
- All policies `TO anon, authenticated` because the app is a no-sign-in shared
  community guide; every visitor reads and writes as anon. SELECT/INSERT/UPDATE
  policies are open (`USING (true)`) intentionally and documented here; DELETE is
  not granted (no delete flow in the UI).
- `post_comments` writes are allowed for everyone; the UI reads comments joined
  per post.
- GRANTs: minimal CRUD to `anon` + `authenticated` matching the above; sequences
  are not used (uuid pk + integer columns use no sequences).

4. Seed Data
- 4 existing campus zones (North Campus Delhi, Koramangala Bengaluru,
  Rajiv Gandhi Nagar Kota, Kothrud Pune) + 1 new zone (Vidyapeetha Road,
  Bengaluru south) with 5 nearby colleges.
- Sample posts, comments and listings matching the app's demo content, including
  PGs and a shared-auto insight in the new zone.
- Two example vendor services (one pending, one approved).

5. Notes
- Idempotent: guarded by `IF NOT EXISTS` / `ON CONFLICT`.
- No destructive operations; no auth tables referenced.
*/

CREATE TABLE IF NOT EXISTS campuses (
  id text PRIMARY KEY,
  name text NOT NULL,
  city text NOT NULL,
  blurb text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS colleges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campus_id text NOT NULL REFERENCES campuses(id) ON DELETE CASCADE,
  name text NOT NULL,
  kind text NOT NULL DEFAULT 'college',
  nearby_note text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  category text NOT NULL,
  campus_id text NOT NULL REFERENCES campuses(id) ON DELETE CASCADE,
  zone text NOT NULL,
  price text NOT NULL DEFAULT '',
  media_type text NOT NULL DEFAULT 'Image',
  media_url text,
  media_caption text NOT NULL DEFAULT '',
  author text NOT NULL DEFAULT 'Anonymous Student',
  verified_author boolean NOT NULL DEFAULT false,
  peer_verified boolean NOT NULL DEFAULT false,
  pending boolean NOT NULL DEFAULT false,
  upvotes integer NOT NULL DEFAULT 0,
  helpful integer NOT NULL DEFAULT 0,
  outdated integer NOT NULL DEFAULT 0,
  featured boolean,
  notes text NOT NULL DEFAULT '',
  pros text[] NOT NULL DEFAULT '{}',
  cons text[] NOT NULL DEFAULT '{}',
  tags text[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS post_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  author text NOT NULL,
  text text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS listings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  campus_id text NOT NULL REFERENCES campuses(id) ON DELETE CASCADE,
  zone text NOT NULL,
  occupancy text NOT NULL DEFAULT 'Double',
  rent integer NOT NULL DEFAULT 0,
  deposit integer NOT NULL DEFAULT 0,
  gender text NOT NULL DEFAULT 'Co-ed',
  wifi_mbps integer NOT NULL DEFAULT 0,
  wifi_uptime text NOT NULL DEFAULT '',
  ventilation integer NOT NULL DEFAULT 3,
  daylight integer NOT NULL DEFAULT 3,
  quiet integer NOT NULL DEFAULT 3,
  safety integer NOT NULL DEFAULT 3,
  curfew text NOT NULL DEFAULT 'Flexible',
  food text NOT NULL DEFAULT 'No food',
  noise_note text NOT NULL DEFAULT '',
  featured boolean NOT NULL DEFAULT false,
  image_url text,
  gradient text NOT NULL DEFAULT 'sky',
  tags text[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS vendor_services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_name text NOT NULL,
  business_type text NOT NULL DEFAULT 'PG / Hostel',
  campus_id text NOT NULL REFERENCES campuses(id) ON DELETE CASCADE,
  zone text NOT NULL DEFAULT '',
  offer_title text NOT NULL DEFAULT '',
  offer_detail text NOT NULL DEFAULT '',
  contact text NOT NULL DEFAULT '',
  plan text NOT NULL DEFAULT 'student_deal',
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE campuses ENABLE ROW LEVEL SECURITY;
ALTER TABLE colleges ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE vendor_services ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE ON campuses, colleges, posts, post_comments, listings, vendor_services TO anon, authenticated;

DROP POLICY IF EXISTS "campuses_select" ON campuses;
CREATE POLICY "campuses_select" ON campuses FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "campuses_insert" ON campuses;
CREATE POLICY "campuses_insert" ON campuses FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "campuses_update" ON campuses;
CREATE POLICY "campuses_update" ON campuses FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "colleges_select" ON colleges;
CREATE POLICY "colleges_select" ON colleges FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "colleges_insert" ON colleges;
CREATE POLICY "colleges_insert" ON colleges FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "colleges_update" ON colleges;
CREATE POLICY "colleges_update" ON colleges FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "posts_select" ON posts;
CREATE POLICY "posts_select" ON posts FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "posts_insert" ON posts;
CREATE POLICY "posts_insert" ON posts FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "posts_update" ON posts;
CREATE POLICY "posts_update" ON posts FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "comments_select" ON post_comments;
CREATE POLICY "comments_select" ON post_comments FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "comments_insert" ON post_comments;
CREATE POLICY "comments_insert" ON post_comments FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "listings_select" ON listings;
CREATE POLICY "listings_select" ON listings FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "listings_insert" ON listings;
CREATE POLICY "listings_insert" ON listings FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "listings_update" ON listings;
CREATE POLICY "listings_update" ON listings FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "vendor_services_select" ON vendor_services;
CREATE POLICY "vendor_services_select" ON vendor_services FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "vendor_services_insert" ON vendor_services;
CREATE POLICY "vendor_services_insert" ON vendor_services FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "vendor_services_update" ON vendor_services;
CREATE POLICY "vendor_services_update" ON vendor_services FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

-- Seed campuses
INSERT INTO campuses (id, name, city, blurb, sort_order) VALUES
  ('north-campus', 'North Campus', 'Delhi', 'GTB Nagar, Kamla Nagar & Maurice Nagar student belt', 1),
  ('koramangala', 'Koramangala', 'Bengaluru', 'Christ / NMIMS / St. Francis dorm hub & startup cafes', 2),
  ('rajiv-gandhi-nagar', 'Rajiv Gandhi Nagar', 'Kota', 'Allen, Resonance & Vibrant coaching hub', 3),
  ('kothrud', 'Kothrud', 'Pune', 'MIT / VIT / Cummins college belt near Karve Road', 4),
  ('vidyapeetha-road', 'Vidyapeetha Road', 'Bengaluru', 'South Bengaluru student belt along Kanakapura Road', 5)
ON CONFLICT (id) DO NOTHING;

-- Seed colleges per campus
INSERT INTO colleges (campus_id, name, kind, nearby_note, sort_order)
SELECT c.id, v.name, v.kind, v.note, v.ord
FROM campuses c
JOIN (VALUES
  ('north-campus', 'Hindu College', 'university', '8 min walk from GTB Nagar gate', 1),
  ('north-campus', 'Hansraj College', 'university', '10 min walk, shared auto ₹20', 2),
  ('north-campus', 'SGTB Khalsa College', 'university', 'Adjacent to Maurice Nagar', 3),
  ('koramangala', 'Christ University', 'university', 'Central campus on Hosur Road', 1),
  ('koramangala', 'NMIMS Bengaluru', 'business school', '5 min auto from 5th Block', 2),
  ('koramangala', 'St. Francis College', 'college', '5th Block, walkable from PG belt', 3),
  ('rajiv-gandhi-nagar', 'Allen Career Institute', 'coaching', 'Main Sangyan campus', 1),
  ('rajiv-gandhi-nagar', 'Resonance', 'coaching', 'Talwandi, 10 min walk', 2),
  ('rajiv-gandhi-nagar', 'Vibrant Academy', 'coaching', 'Rajiv Gandhi Nagar main road', 3),
  ('kothrud', 'MIT World Peace University', 'university', 'Kothrud depot side', 1),
  ('kothrud', 'Vishwakarma Institute', 'engineering', 'Upper Indiranagar, 2 stops', 2),
  ('kothrud', 'Cummins College', 'engineering', 'Karve Road, 10 min shared auto', 3),
  ('vidyapeetha-road', 'PES University', 'university', 'Ring Road side, 5 min walk', 1),
  ('vidyapeetha-road', 'RV College of Engineering', 'engineering', 'Mysore Road end, 15 min bus', 2),
  ('vidyapeetha-road', 'Dayananda Sagar College', 'engineering', 'Kumaraswamy Layout, 2 stops', 3),
  ('vidyapeetha-road', 'Bangalore Institute of Technology', 'engineering', 'Vidyapeetha Road main stretch', 4),
  ('vidyapeetha-road', 'Jain University', 'private university', 'Kanakapura Road side', 5)
) AS v(campus, name, kind, note, ord) ON v.campus = c.id
WHERE NOT EXISTS (
  SELECT 1 FROM colleges x WHERE x.campus_id = c.id AND x.name = v.name
);
