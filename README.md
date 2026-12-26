# ***🎓 Uni-Local: Student Guide Beyond Campus***

**Discover your neighborhood. Find your people. Feel at home beyond campus.**

Uni-Local is a responsive web application designed for Indian college students, especially outstation newcomers, to explore nearby PGs and hostels, budget-friendly eateries, study spots, student deals, and neighborhood insights. It brings student experiences and room-level accommodation details together to make settling into a new city easier.

Live app: https://prompt-engineering-nu.vercel.app

## *** 🌟 The Problem***

Moving to a new city for college can be overwhelming. Students often struggle to compare PGs beyond their advertised rent, identify affordable local spots, and find reliable, up-to-date advice from fellow students.

## ***💡 Our Solution***

Uni-Local provides a campus-focused discovery platform where students can browse local insights, compare housing options, share reviews, and help verify information contributed by peers.

## ***✨ Key Features***

### **🏫 Campus-Based Discovery**
- Switch between campus neighborhoods such as North Campus, Koramangala, Rajiv Gandhi Nagar, and Kothrud.
- Browse campus-specific listings and student posts.
- Search and filter by category, including PGs & Hostels, Budget Eats, Study & Hangout Spots, Safety & Commute, and Student Deals.
- Sort results by verification, upvotes, recency, or budget.

### **🏠 Hostel & PG Explorer**
- Compare room-level details, including monthly rent, deposit, and occupancy.
- Filter by budget, room sharing, safety, Wi-Fi, ventilation, and study environment.
- Review practical details such as noise, curfew, and food arrangements.
- Identify featured housing listings.


### **✅ Peer Insights & Verification**
- Read student reviews with pros, cons, and helpful tips.
- Upvote useful posts and flag outdated information.
- Participate in comments and Q&A.
- Submit insights that enter a **Post → Verify → Discover** flow.


### **🍜 Local Spots & Student Deals**
- Discover affordable eateries, hangout spots, study-friendly locations, and student offers.
- View prices and deals in Indian rupees (₹).


### **🏪 Vendor & PG Showcase**
- Explore featured housing placements and student-exclusive deals.
- Preview how promoted listings appear to students searching near a campus.


Who can do what
Action	   Who
Browse, comment and vote   	   Anyone
Create posts and submit zones or places	   Signed-in users
Approve submissions and verify posts	   Admin


### ***📱 Responsive Experience***
- Modern, card-based interface with pastel-blue and lavender accents.
- Designed for mobile and desktop browsing.

## *** 🛠️ Tech Stack***

| Layer                     |   Technology |
| ------------------------- | ------------ |
| Frontend development      |     Bolt     |
| Backend and database      |   Supabase   |
| Deployment                |    Vercel    | 
|Coding Language            |React ,TypeScript ,Vite , Tailwind CSS|

> **Note:** Bolt is the development tool used to build the frontend. The specific frontend framework and package scripts depend on the generated project files.

## *** 🔄 How It Works***

1. **Select a campus** to explore relevant nearby places and housing.
2. **Discover** posts using search, category filters, and sorting.
3. **Compare PGs and hostels** using room-level criteria.
4. **Post an insight** about a property or local student spot.
5. **Verify and engage** with community contributions through peer feedback, upvotes, and comments.
6. **Explore vendor listings** and student-oriented deals.

## ***🚀 Getting Started***

You need Node.js and a Supabase project.
1.	Download the code and install the packages: 
bash
git clone https://github.com/Madhavranjan1905/prompt_engineering.git
cd prompt_engineering
npm install
2.	In the Supabase SQL Editor, run every file in supabase/migrations, one at a time, in filename order. Use this order for a new database only.
3.	Copy .env.example to .env and fill in your values: 
4.	VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=your-publishable-or-anon-key
Never use the secret or service_role key here, and never commit .env.
5.	In Supabase, under Authentication → URL Configuration, add http://localhost:5173 to the redirect URLs.
6.	Start the app: 
bash
npm run dev
On Windows PowerShell, use npm.cmd if npm is blocked.
7.	Sign in once, then make yourself admin in the SQL Editor: 
sql
insert into admins select id from auth.users where email = 'you@example.com';


## ***🌐 Deployment***

The application is deployed using **Vercel**, with **Supabase** used for backend services.

**Live Demo:** [Live app: https://prompt-engineering-nu.vercel.app)


## 🧪 Demo Data & Verification

The original application specification includes sample campus listings, local persistence for interactive demos, and simulated student-verification controls. **Simulated verification is not proof of student identity or a real-world safety guarantee.** Confirm which demo behaviors are connected to Supabase before describing them as production-ready.

## ***🔮 Future Enhancements***

- Real college email or student-ID verification
- Location-aware maps and commute estimates
- Image uploads and moderation workflows
- Personalized recommendations
- More campus and city coverage

## ***🎯 Project Vision***

**Uni-Local aims to make life beyond campus easier, more affordable, and more informed by putting student experiences at the center of local discovery.**

---

Made with 💙 for students navigating life beyond campus.


**Known limitations**
•	Comments are open to anyone, and votes can be repeated.
•	PG and vendor submissions can’t be rejected from inside the app.
•	Colleges can only be added along with a new zone.
•	The phone layout needs improvement.


