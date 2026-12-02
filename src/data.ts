export type Category =
  | 'PGs & Hostels'
  | 'Budget Eats'
  | 'Study & Hangout Spots'
  | 'Safety & Commute'
  | 'Student Deals';

export type CampusId = 'north-campus' | 'koramangala' | 'rajiv-gandhi-nagar' | 'kothrud';

export interface Campus {
  id: CampusId;
  name: string;
  city: string;
  blurb: string;
}

export interface Comment {
  id: string;
  author: string;
  text: string;
  createdAt: number;
}

export interface Post {
  id: string;
  title: string;
  category: Category;
  campusId: CampusId;
  zone: string;
  price: string; // e.g. "₹9,500/mo" or "₹99 deal"
  mediaType: 'Image' | 'Video';
  mediaTint?: string; // gradient key for placeholder preview
  mediaUrl?: string;
  mediaCaption: string;
  author: string;
  verifiedAuthor: boolean;
  peerVerified: boolean;
  pending: boolean;
  upvotes: number;
  helpful: number;
  outdated: number;
  featured?: boolean;
  notes: string;
  pros: string[];
  cons: string[];
  tags: string[];
  comments: Comment[];
  createdAt: number;
}

export interface Listing {
  id: string;
  name: string;
  campusId: CampusId;
  zone: string;
  occupancy: 'Single' | 'Double' | 'Triple';
  rent: number;
  deposit: number;
  gender: string;
  wifiMbps: number;
  wifiUptime: string;
  ventilation: number; // 1-5
  daylight: number; // 1-5
  quiet: number; // 1-5
  safety: number; // 1-5 peer-verified
  curfew: string;
  food: string;
  noiseNote: string;
  featured?: boolean;
  imageUrl?: string;
  gradient: string;
  tags: string[];
  createdAt: number;
}

export interface VState {
  posts: Post[];
  listings: Listing[];
  verified: boolean;
  campusId: CampusId;
}

export const CATEGORIES: Category[] = [
  'PGs & Hostels',
  'Budget Eats',
  'Study & Hangout Spots',
  'Safety & Commute',
  'Student Deals',
];

export const SPOT_TAGS = [
  'Wi-Fi',
  'Ventilation',
  'Quiet',
  'Late-Night Food',
  'Safe Walk',
] as const;

export const CAMPUSES: Campus[] = [
  { id: 'north-campus', name: 'North Campus', city: 'Delhi', blurb: 'GTB Nagar, Kamla Nagar & Maurice Nagar student belt' },
  { id: 'koramangala', name: 'Koramangala', city: 'Bengaluru', blurb: 'Christ / NMIMS / St. Francis dorm hub & startup cafes' },
  { id: 'rajiv-gandhi-nagar', name: 'Rajiv Gandhi Nagar', city: 'Kota', blurb: 'Allen, Resonance & Vibrant coaching hub' },
  { id: 'kothrud', name: 'Kothrud', city: 'Pune', blurb: 'MIT / VIT / Cummins college belt near Karve Road' },
];

const DAY = 86_400_000;
const now = Date.now();

let seq = 1;
export const uid = (prefix = 'id') => `${prefix}_${Date.now().toString(36)}_${(seq++).toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export const GRADIENTS: Record<string, string> = {
  sky: 'from-sky-400 via-brand-500 to-indigo-500',
  lav: 'from-lav-400 via-purple-400 to-fuchsia-400',
  mint: 'from-emerald-400 via-teal-400 to-cyan-500',
  amber: 'from-amber-400 via-orange-400 to-rose-400',
  rose: 'from-rose-400 via-pink-400 to-purple-400',
  teal: 'from-teal-400 via-sky-400 to-blue-500',
  slate: 'from-slate-500 via-slate-600 to-slate-700',
};

export const gradientOf = (key: string) => GRADIENTS[key] ?? GRADIENTS.sky;

const TINTS = ['sky', 'lav', 'mint', 'amber', 'rose', 'teal'];

export const mediaGradient = (id: string) => {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return GRADIENTS[TINTS[h % TINTS.length]];
};

const p = (
  title: string,
  category: Category,
  campusId: CampusId,
  zone: string,
  price: string,
  mediaType: 'Image' | 'Video',
  mediaCaption: string,
  author: string,
  verifiedAuthor: boolean,
  peerVerified: boolean,
  upvotes: number,
  helpful: number,
  outdated: number,
  featured: boolean,
  notes: string,
  pros: string[],
  cons: string[],
  tags: string[],
  comments: Comment[],
  daysAgo: number,
  mediaUrl?: string
): Post => ({
  id: uid('post'),
  title,
  category,
  campusId,
  zone,
  price,
  mediaType,
  mediaUrl,
  mediaCaption,
  author,
  verifiedAuthor,
  peerVerified,
  pending: false,
  upvotes,
  helpful,
  outdated,
  featured,
  notes,
  pros,
  cons,
  tags,
  comments,
  createdAt: now - daysAgo * DAY,
});

const mkComment = (author: string, text: string, daysAgo: number): Comment => ({
  id: uid('c'),
  author,
  text,
  createdAt: now - daysAgo * DAY,
});

export const INITIAL_POSTS: Post[] = [
  p(
    'Shivam Boys PG — 5 min walk to Allen Sangyan',
    'PGs & Hostels',
    'rajiv-gandhi-nagar',
    'Rajiv Gandhi Nagar, Kota',
    '₹9,500/mo',
    'Image',
    'Room tour: twin-sharing with study desk & window',
    'Aarav (Allen AH batch)',
    true,
    true,
    142,
    38,
    2,
    true,
    'Lived here for my full dropper year. Warden is strict about 10 PM entry but the building is dead-quiet during study hours — honestly perfect for JEE grind. Water cooler + RO on every floor, geyser works in winter. Mess is optional (₹2,800/mo extra) and the dal is decent but rotate with tiffin services.',
    ['3 Mbps stable Wi-Fi that actually held 2 AM lectures', 'Owner deducted only ₹500 from deposit, returned rest in 4 days', 'Laundry area on terrace, no extra charge'],
    ['No non-veg allowed', 'Bathroom shared between 4 boys on floor 2'],
    ['Wi-Fi', 'Quiet', 'Ventilation'],
    [
      mkComment('Ritika', 'Do they allow coaching-library books in the room? My parents visit next month.', 3),
      mkComment('Aarav', 'Yes bro, nobody checks. Just keep the room clean for visits.', 3),
    ],
    9,
    'https://images.pexels.com/photos/35165103/pexels-photo-35165103/free-photo-of-cozy-rustic-dorm-room-interior-with-bunk-beds.jpeg?auto=compress&cs=tinysrgb&w=800'
  ),
  p(
    'Ganga Sweets & Tiffin — ₹60 unlimited thali for students',
    'Budget Eats',
    'north-campus',
    'GTB Nagar, Delhi',
    '₹60 / thali',
    'Video',
    '60-sec walkthrough of the lunch rush',
    'Simran (Hansraj, 2nd yr)',
    true,
    true,
    210,
    55,
    1,
    false,
    'Best value veg thali in GTB Nagar, hands down. Show your college ID and they add a free boondi + extra sabzi refill. Between 1–2 PM it is packed with DU students, so go by 12:45 or after 2:15. The rajma on Tue/Thu is the reason I have saved almost ₹2,000 a month compared to ordering out.',
    ['₹60 with ID, otherwise ₹75', 'Free filtered water', '5 min walk from Gate 3'],
    ['Seating is only 10 stools', 'Closes sharp at 9 PM'],
    ['Late-Night Food', 'Safe Walk'],
    [mkComment('Dev', 'The aloo paratha breakfast combo (₹40) is also elite.', 5)],
    4
  ),
  p(
    'Marathahalli Bridge underpass — avoid after 9 PM, take the 500D route',
    'Safety & Commute',
    'koramangala',
    'Koramangala 5th Block ↔ Marathahalli',
    '₹15 bus / ₹120 cab',
    'Image',
    'Lit walkway alternate route map',
    'Nikhil (Christ University)',
    false,
    true,
    98,
    41,
    0,
    false,
    'After a 9 PM class the underpass gets sketchy — poor lighting on the eastern arm and no CCTV in the middle stretch. Safer option: hop the 500D from 5th Block to Kemgowdanna and walk the fully-lit service road. Auto drivers near the bridge quote ₹150 at night; walk 200m to the petrol-bunk stand and it is ₹90 metered.',
    ['Service road has 24/7 petrol bunk visibility', '500D runs till 10:40 PM'],
    ['Underpass lighting patchy on east arm', 'No police patrolling past 10 PM'],
    ['Safe Walk'],
    [],
    12
  ),
  p(
    'Kanhaiya News Agency Reading Room — free AC study till 11 PM',
    'Study & Hangout Spots',
    'rajiv-gandhi-nagar',
    'Rajiv Gandhi Nagar, Kota',
    'Free (₹300/mo locker)',
    'Image',
    'Main hall, 60 desks, full AC',
    'Ishita (Dropper, Resonance)',
    true,
    true,
    167,
    49,
    3,
    false,
    'Not just a news stall — the first floor is a proper reading room with 60 desks, individual lights and full-day AC for free if you buy anything small (even a ₹10 chai). Locker costs ₹300/month. Comes alive 6–9 AM with self-study students, silent rule is actually enforced by the uncle at the counter.',
    ['Genuinely cold AC even in May', 'Zero-tolerance phone policy', 'Open 5:30 AM – 11 PM'],
    ['Weekend afternoons get crowded', 'Only 2 power sockets at back row'],
    ['Quiet', 'Wi-Fi'],
    [mkComment('Manav', 'The back-row sockets fit wide chargers, front ones are loose.', 8)],
    15,
    'https://images.pexels.com/photos/8199659/pexels-photo-8199659.jpeg?auto=compress&cs=tinysrgb&w=800'
  ),
  p(
    'Kothrud Diaries Cafe — flat 20% student discount after 6 PM',
    'Student Deals',
    'kothrud',
    'Kothrud, Pune',
    '₹120 avg / student',
    'Image',
    'Corner booth with plug points',
    'Sanya (MIT WPU)',
    true,
    false,
    88,
    22,
    1,
    false,
    'Show any college ID and get flat 20% off after 6 PM — the cold coffee (₹95 → ₹76) is the classic group-study order. Corner booths have plug points and the staff never rush you out. Wi-Fi password changes weekly but they print it on the receipt, which is honestly genius.',
    ['Plug points at every booth', 'Free Wi-Fi password on receipt', 'Open till midnight'],
    ['Weekend evenings get loud — not for study', 'Only 4 booths, go early'],
    ['Wi-Fi', 'Quiet'],
    [mkComment('Tejas', 'Their maggi-toast combo plus discount is the budget GOAT.', 6)],
    7
  ),
  p(
    'Sri Krishna PG for Girls — lowest deposit near Kothrud depot',
    'PGs & Hostels',
    'kothrud',
    'Kothrud West, Pune',
    '₹7,200/mo',
    'Image',
    'Single room with balcony + study table',
    'Ananya (Cummins College)',
    true,
    true,
    121,
    33,
    0,
    false,
    'Singles from ₹7,200 with only one month deposit — everything else on Karve Road asks for 2–3 months. Tai (the caretaker) cooks Maharashtrian ghar-ka-khana and never locks the gate for late-college days if you inform her. Geyser in all bathrooms, and the balcony rooms on the 3rd floor get afternoon sun — great in monsoon.',
    ['Single-room privacy at double-sharing price', 'Homemade Maharashtrian meals (veg + non-veg days)', '10 min shared-auto to campus'],
    ['Water pressure drops on ground floor', 'No male visitors beyond reception'],
    ['Ventilation', 'Safe Walk'],
    [mkComment('Rhea', 'Confirming the deposit story — I paid exactly 1 month in June.', 4)],
    20
  ),
  p(
    '5th Block Night Canteen circuit — food under ₹90 till 1 AM',
    'Budget Eats',
    'koramangala',
    'Koramangala 5th Block, Bengaluru',
    '₹50–90 / item',
    'Video',
    'Egg Maggi + chai night run',
    'Farhan (NMIMS)',
    false,
    true,
    176,
    47,
    1,
    false,
    'The holy trinity for late submissions and post-exam hunger: Empire parotta (₹55), the egg-rice cart near Jyoti Nivas (₹70) and chai + bun at the Bakery Lane stall (₹25). All within a 700m loop, all with decent lighting and crowds around till 1 AM — feels safe even walking back alone.',
    ['Open till 1 AM every day', 'Consistent ₹70–90 per full meal', 'Well-lit, busy streets the whole loop'],
    ['Peak 11 PM–12 AM queues take 15 min', 'Mostly cash / UPI, no cards'],
    ['Late-Night Food', 'Safe Walk'],
    [mkComment('Zoya', 'The bun-chai guy also keeps phone chargers for emergencies, legend.', 2)],
    5
  ),
  p(
    'Kamla Nagar wholesale stationery run — save ₹600+ per semester',
    'Student Deals',
    'north-campus',
    'Kamla Nagar, Delhi',
    'Semester saves ₹600+',
    'Image',
    'Row of photocopy + stationery shops',
    'Simran (Hansraj, 2nd yr)',
    true,
    true,
    94,
    30,
    2,
    false,
    'Skip the campus store. In Kamla Nagar: copies at ₹18/kg bulk photocopy (₹0.40/page vs ₹1), register bundles ₹120 for 10, and college-project printing at ₹2/page flat. Go in the first week of sem when shops do student bundles. Second-hand Du splash-proof files are ₹30 each near the Bazaar gate.',
    ['Bulk photocopy at ₹0.40/page', 'Project printing ₹2/page', '5 shops in one lane, compare rates'],
    ['Closed Sundays', 'Bulk rates need min 100 pages'],
    ['Safe Walk'],
    [],
    18
  ),
  p(
    'Coaching-to-hostel shared auto pool at 9:30 PM (₹40/seat)',
    'Safety & Commute',
    'rajiv-gandhi-nagar',
    'Talwandi ↔ Rajiv Gandhi Nagar',
    '₹40 / seat',
    'Video',
    'How the 9:30 PM pool lines up',
    'Aarav (Allen AH batch)',
    true,
    true,
    73,
    26,
    0,
    false,
    'After the 9 PM batch lets out, autowalas run a fixed-seat pool from the Allen gate to Talwandi hostels — ₹40 per seat for a shared 6-seater instead of ₹120 solo. Look for the board "G-14 Pool" near the gate or ask the guard; it leaves when full, max 15 min wait. Girls-only pool at 9:15 PM also exists (₹40).',
    ['₹40 vs ₹120 solo auto', 'Girls-only slot at 9:15 PM', 'Drivers known to the coaching guards'],
    ['Leaves only when full', 'No rides after 10:15 PM'],
    ['Safe Walk'],
    [mkComment('Neha', 'The girls pool has the red-tarp auto, very reliable.', 1)],
    3,
    'https://images.pexels.com/photos/37991386/pexels-photo-37991386/free-photo-of-colorful-auto-rickshaw-in-vibrant-indian-street.jpeg?auto=compress&cs=tinysrgb&w=800'
  ),
  p(
    'JNU-ish Forest Trail & Chandni Chowk study break loop',
    'Study & Hangout Spots',
    'north-campus',
    'GTB Nagar ↔ Kingsway Camp',
    'Free',
    'Image',
    'Morning trail entry point',
    'Dev (SGTB Khalsa)',
    false,
    false,
    41,
    12,
    4,
    false,
    'A 40-minute morning walking loop that locals use — enters behind the ridges near Kingsway Camp and pops out at the parade ground. Great reset before exams. Note: the further stretch is unlit and I would not recommend it after 6 PM or solo. Go in groups of 2+ before 8 AM.',
    ['Free, open at dawn', 'Never crowded even in exam season'],
    ['Unlit after 6 PM', 'Monsoon mud patches', 'Not signed — first-timers need a guide friend'],
    ['Safe Walk'],
    [],
    25
  ),
  p(
    'Woodside Cafe study afternoons — 1 coffee = 3 hours of plug-point peace',
    'Study & Hangout Spots',
    'koramangala',
    'Koramangala 6th Block, Bengaluru',
    '₹160 / visit',
    'Image',
    'Window bar seats with sockets',
    'Zoya (St. Francis)',
    true,
    true,
    132,
    39,
    1,
    false,
    'Unofficial co-working for design students: order any one coffee (₹160) and staff leave you alone for hours. Window bar has individual sockets, and weekday afternoons have lo-fi playlists at conversation-safe volume. Wi-Fi (30 Mbps) is complimentary but they will ask you to switch tables only if it is full house.',
    ['Weekday plug-point window seats', 'Wi-Fi 30 Mbps, reliable', 'Staff genuinely chill about long stays'],
    ['Weekends = brunch crowd, forget studying', '₹160 minimum per person'],
    ['Wi-Fi', 'Quiet'],
    [mkComment('Arjun', 'Cold-brew + window seat on a Tuesday is the fixed combo.', 9)],
    10
  ),
];

const l = (
  name: string,
  campusId: CampusId,
  zone: string,
  occupancy: Listing['occupancy'],
  rent: number,
  deposit: number,
  gender: string,
  wifiMbps: number,
  wifiUptime: string,
  ventilation: number,
  daylight: number,
  quiet: number,
  safety: number,
  curfew: string,
  food: string,
  noiseNote: string,
  featured: boolean,
  gradient: string,
  tags: string[],
  daysAgo: number,
  imageUrl?: string
): Listing => ({
  id: uid('lst'),
  name,
  campusId,
  zone,
  occupancy,
  rent,
  deposit,
  gender,
  wifiMbps,
  wifiUptime,
  ventilation,
  daylight,
  quiet,
  safety,
  curfew,
  food,
  noiseNote,
  featured,
  gradient,
  imageUrl,
  tags,
  createdAt: now - daysAgo * DAY,
});

export const INITIAL_LISTINGS: Listing[] = [
  l('Shivam Boys PG', 'rajiv-gandhi-nagar', 'Rajiv Gandhi Nagar, Kota', 'Double', 9500, 9500, 'Boys', 3, '95% uptime, stable for late-night lectures', 4, 4, 5, 5, '10 PM (flexible with notice)', 'Optional mess ₹2,800/mo', 'Library-quiet, ideal for droppers', true, 'sky', ['Wi-Fi', 'Quiet', 'Ventilation'], 12, 'https://images.pexels.com/photos/35165103/pexels-photo-35165103/free-photo-of-cozy-rustic-dorm-room-interior-with-bunk-beds.jpeg?auto=compress&cs=tinysrgb&w=800'),
  l('Sunrise Girls Hostel', 'rajiv-gandhi-nagar', 'Talwandi, Kota', 'Triple', 6500, 8000, 'Girls', 5, '99% uptime, router on each floor', 3, 3, 4, 5, '9:30 PM (girls-pool drop allowed)', 'Mess included, 3 meals', 'Common-room chatter till 10 PM', false, 'lav', ['Wi-Fi', 'Safe Walk'], 8, 'https://images.pexels.com/photos/4907208/pexels-photo-4907208.jpeg?auto=compress&cs=tinysrgb&w=800'),
  l('Anand Residency', 'rajiv-gandhi-nagar', 'Mahaveer Nagar, Kota', 'Single', 12000, 12000, 'Co-ed', 10, '98% uptime, fiber line', 5, 5, 5, 4, 'No curfew', 'Tiffin service tie-up (₹2,400/mo)', 'Pin-drop silence, all singles', true, 'mint', ['Wi-Fi', 'Quiet', 'Ventilation'], 3, 'https://images.pexels.com/photos/5158462/pexels-photo-5158462.jpeg?auto=compress&cs=tinysrgb&w=800'),
  l('Nestaway Girls PG', 'koramangala', '5th Block, Bengaluru', 'Double', 14000, 20000, 'Girls', 40, '97% uptime, 40 Mbps real speed', 3, 3, 3, 5, '11 PM', 'Breakfast included', 'Street noise from 5th Block pubs on weekends', false, 'amber', ['Wi-Fi', 'Safe Walk'], 15, 'https://images.pexels.com/photos/4907208/pexels-photo-4907208.jpeg?auto=compress&cs=tinysrgb&w=800'),
  l('Beacon House Boys Hostel', 'koramangala', '6th Block, Bengaluru', 'Triple', 10500, 15000, 'Boys', 25, '92% uptime, slows after 9 PM', 4, 4, 2, 4, '11:30 PM', 'No mess, fridge per floor', 'Guitar circle on the terrace some nights', false, 'teal', ['Wi-Fi', 'Ventilation'], 6, 'https://images.pexels.com/photos/35165103/pexels-photo-35165103/free-photo-of-cozy-rustic-dorm-room-interior-with-bunk-beds.jpeg?auto=compress&cs=tinysrgb&w=800'),
  l('Karthik Mens PG', 'koramangala', '7th Block, Bengaluru', 'Single', 16500, 25000, 'Boys', 50, '99% uptime, dedicated fiber', 4, 3, 4, 4, 'No curfew', 'Optional mess ₹3,500/mo', 'Quiet but not strict, mix of students & interns', true, 'sky', ['Wi-Fi', 'Quiet'], 2, 'https://images.pexels.com/photos/5158462/pexels-photo-5158462.jpeg?auto=compress&cs=tinysrgb&w=800'),
  l('Sai Sidhi Ladies PG', 'kothrud', 'Karve Road, Pune', 'Double', 8200, 8200, 'Girls', 15, '94% uptime', 5, 5, 4, 5, '10:30 PM (inform for late class)', 'Home cooked Maharashtrian, 3 meals', 'Very calm lane, temple bells at 6 AM', false, 'lav', ['Ventilation', 'Safe Walk'], 9, 'https://images.pexels.com/photos/4907208/pexels-photo-4907208.jpeg?auto=compress&cs=tinysrgb&w=800'),
  l('Kaveri Hostel for Girls', 'kothrud', 'Kothrud West, Pune', 'Single', 9800, 9800, 'Girls', 20, '96% uptime', 4, 5, 5, 5, '11 PM', 'Mess included, veg', 'Premium-quiet, all singles, serious exam batch', true, 'mint', ['Wi-Fi', 'Quiet', 'Ventilation', 'Safe Walk'], 4, 'https://images.pexels.com/photos/35165103/pexels-photo-35165103/free-photo-of-cozy-rustic-dorm-room-interior-with-bunk-beds.jpeg?auto=compress&cs=tinysrgb&w=800'),
  l('Ganesh Boys Lodge', 'kothrud', 'Bavdhan, Pune', 'Triple', 6800, 10000, 'Boys', 8, '85% uptime, fails in monsoon', 3, 2, 2, 3, 'Flexible', 'No food', 'Cricket-watching nights in the common room', false, 'amber', ['Ventilation'], 14, 'https://images.pexels.com/photos/35165103/pexels-photo-35165103/free-photo-of-cozy-rustic-dorm-room-interior-with-bunk-beds.jpeg?auto=compress&cs=tinysrgb&w=800'),
  l('GTB Residency', 'north-campus', 'GTB Nagar, Delhi', 'Double', 11000, 15000, 'Co-ed (separate wings)', 12, '93% uptime', 3, 3, 3, 4, '11 PM', 'Tiffin tie-up ₹2,600/mo', 'Metro hum audible on road-facing rooms', false, 'rose', ['Wi-Fi'], 11, 'https://images.pexels.com/photos/4907208/pexels-photo-4907208.jpeg?auto=compress&cs=tinysrgb&w=800'),
  l('Maurice Nagar Womans PG', 'north-campus', 'Maurice Nagar, Delhi', 'Double', 12500, 18000, 'Girls', 18, '95% uptime', 4, 4, 4, 5, '10:30 PM (late entry slips available)', 'Breakfast + dinner included', 'Very strict quiet hours from 9 PM', true, 'teal', ['Wi-Fi', 'Quiet', 'Safe Walk'], 7, 'https://images.pexels.com/photos/5158462/pexels-photo-5158462.jpeg?auto=compress&cs=tinysrgb&w=800'),
  l('Vidya Vihar Boys PG', 'north-campus', 'Roop Nagar, Delhi', 'Triple', 8800, 12000, 'Boys', 6, '88% uptime, ok for browsing not streaming', 2, 2, 3, 4, '11 PM', 'Mess optional ₹2,900/mo', 'Room coolers recommended in May–June', false, 'slate', ['Late-Night Food'], 16, 'https://images.pexels.com/photos/35165103/pexels-photo-35165103/free-photo-of-cozy-rustic-dorm-room-interior-with-bunk-beds.jpeg?auto=compress&cs=tinysrgb&w=800'),
];
