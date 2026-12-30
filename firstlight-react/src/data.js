export const EMAIL = 'hi@lastframe.studio'
// the studio's own accounts (footer icons, 2026-12-09). facebook: add the page URL here when the manager sends it — the icon appears by itself
export const SOCIAL = { instagram: 'https://www.instagram.com/thelastframestudio/', youtube: 'https://www.youtube.com/@lastframe.studio', facebook: '' }

// the highlighted word in the hero title cycles through these
export const heroWords = ['Demo Videos', 'Launch Films', 'Explainer Videos', 'App Trailers']

// Hero stage. `src` is the big "NOW PLAYING" film (desktop merge + phone stage); leave it empty to fall back to projects[0].
// ad-HEROCARD-FINAL is the TheRoughCut ad rendered as the card itself (1560×1060, dark, its own NOW PLAYING pill and
// scene captions baked in), so the card draws no pill/caption over it. Source render: ~/theroughcut-ad/public/video/.
export const heroVideo = {
  // since 2026-11-18: a free Mixkit clip (44119, product photographer on a yellow set; 1280×720, 9.8 s, no audio).
  // The TheRoughCut ad render is still in public/video/ad-HEROCARD-FINAL.mp4 — set src/poster back and selfCaptioned: true to restore it.
  src: '/video/hero/main.mp4',
  poster: '/video/hero/main.jpg',
  ratio: '16 / 9',             // the phone stage card takes this shape so nothing is cropped
  selfCaptioned: false,        // plain footage: the card draws its own NOW PLAYING pill and title
  title: 'The Product Shoot',
  label: 'SHOWREEL · 2026',
  bg: '/video/hero-bg.mp4',   // full-bleed hero background (muted loop). Stock placeholder from Pexels — replace with your own footage
  bgPoster: '/video/hero-bg.jpg',
}

// hclip/hposter = the hero merge cards' own clips (free Mixkit stock, 640px / 8 s / no audio in public/video/hero/)
const H = (n) => ({ hclip: `/video/hero/${n}.mp4`, hposter: `/video/hero/${n}.jpg` })
// clip/poster = muted preview loop (stock placeholders from Pexels — swap for your own). Add video: 'https://...' to open the real film on click
export const projects = [
  { no: 'PRJ 01', title: 'Noir Nº9', cat: 'Beauty & Cosmetics', kind: 'Product ad', meta: '2026 · 00:45', tc: '00:45',
    art: 'radial-gradient(circle at 30% 70%,#C98A3B,#2A1708 75%)',
    clip: '/video/perfume.mp4', poster: '/video/perfume.jpg' },
  { no: 'PRJ 02', title: 'First Sip', cat: 'Food & Beverage Films', kind: 'Commercial', meta: '2026 · 00:30', tc: '00:30',
    art: 'linear-gradient(165deg,#3A2B20 0 55%,#E8A013 55% 58%,#C96A2B 58%)',
    clip: '/video/coffee.mp4', poster: '/video/coffee.jpg', ...H('coffee') },
  { no: 'PRJ 03', title: 'Runway Zero', cat: 'Fashion & Lifestyle Ads', kind: 'Fashion film', meta: '2025 · 01:00', tc: '01:00',
    art: 'repeating-linear-gradient(90deg,#191A16 0 16px,#EFEDE2 16px 32px)',
    clip: '/video/runway.mp4', poster: '/video/runway.jpg', ...H('runway') },
  { no: 'PRJ 04', title: 'The Unboxing', cat: '', kind: 'Launch film', meta: '2026 · 00:40', tc: '00:40',
    art: 'conic-gradient(from 210deg at 70% 20%,#1E3A8A,#7FA0E8 35%,#DCE6FA 60%,#1E3A8A 95%)',
    clip: '/video/unboxing.mp4', poster: '/video/unboxing.jpg', ...H('unboxing') },
  { no: 'PRJ 05', title: 'House of Ember', cat: 'Brand Films', kind: 'Brand story', meta: '2025 · 01:30', tc: '01:30',
    art: 'radial-gradient(circle at 30% 70%,#E8552F,#5A1210 75%)',
    clip: '/video/embers.mp4', poster: '/video/embers.jpg', ...H('ember') },
  { no: 'PRJ 06', title: 'Scroll Stopper', cat: 'Social Media Campaigns', kind: '9:16 reel', meta: '2026 · 00:15', tc: '00:15',
    art: 'linear-gradient(180deg,#A9C7E8 0 48%,#F2E3BC 48% 52%,#2E6B4F 52%)',
    clip: '/video/sneakers.mp4', poster: '/video/sneakers.jpg' },
]

// the Work reel shows the six films above plus three more (Hero + film-reel components keep using `projects` only).
// 2026-12-08 "kya ham apne video ke liye ese nhi use kra skte" (streaming like the big video sites): a film may also carry
// `hls`, the same film cut into 4-second pieces at two or three qualities (made by video-originals/hls-off/scripts/hls.sh, in public/video/work/hls/).
// A clicked film streams from that; `full` (one MP4) stays as the fallback for a browser that cannot stream.
// Its clips are its own: free Mixkit stock (mixkit.co licence) re-encoded to 1280px / 10 s / no audio in public/video/work/
const W = (n) => ({ clip: `/video/work/${n}.mp4`, poster: `/video/work/${n}.jpg` })
const WORK_CLIPS = ['perfume', 'coffee', 'runway', 'unboxing', 'ember', 'sneakers']
export const workFilms = [
  ...projects.map((p, i) => ({ ...p, ...W(WORK_CLIPS[i]) })).map((p, i) => i !== 4 ? p : {
    // 2026-11-26: our own film in place of "House of Ember" (Work reel only; the hero still uses projects[4]).
    // clip = a silent 10 s loop for the frame; full = the whole film with sound, played when the frame is clicked
    no: 'PRJ 05', title: 'Snow Gate', cat: 'Cinematic Short Films', kind: 'Short film', meta: '2026 · 04:36', tc: '04:36',
    art: 'radial-gradient(circle at 50% 40%,#E8552F,#120C07 72%)', ...W('snowgate'), full: '/video/work/snowgate-full.mp4', hls: '/video/work/hls/snowgate/master.m3u8',
  }),
  { no: 'PRJ 07', title: 'Behind the Lens', cat: 'Documentary & Interviews', kind: 'Interview film', meta: '2026 · 00:50', tc: '00:50',
    art: 'linear-gradient(165deg,#1b1b1f,#4a4a55)', ...W('interview') },
  { no: 'PRJ 08', title: 'The Edit Suite', cat: 'Making-of & Process Films', kind: 'Behind the scenes', meta: '2026 · 00:35', tc: '00:35',
    art: 'linear-gradient(165deg,#2a2622,#8a6a4a)', ...W('edit') },
  // 2026-12-04: our own film "Barbarik" in place of the stock "Studio Light" teaser. Like Snow Gate: clip = silent 10 s loop,
  // full = the whole film with sound (re-encoded to ~20 MB; the 57 MB original is in video-originals/, outside public/)
  { no: 'PRJ 09', title: 'Barbarik', cat: 'Animated Mythological Films', kind: 'Animated film', meta: '2026 · 03:58', tc: '03:58',
    art: 'radial-gradient(circle at 35% 50%,#F2B34A,#120C07 70%)', ...W('barbarik'), full: '/video/work/barbarik-full.mp4', hls: '/video/work/hls/barbarik/master.m3u8' },
  // 2026-12-07: a third own film (P01 episode 01, a medieval fantasy series). Same set-up: clip = silent 10 s loop, full = the
  // whole episode with sound re-encoded to fit Cloudflare's 25 MB file limit; the 252 MB original is in video-originals/.
  // TITLE IS A PLACEHOLDER - the file carries no series name; replace 'The Broken Wheel' with the real one.
  { no: 'PRJ 10', title: 'The Broken Wheel', cat: 'Cinematic Series', kind: 'Series · Episode 01', meta: '2026 · 03:53', tc: '03:53',
    art: 'radial-gradient(circle at 50% 45%,#3E5A6B,#0B0E10 72%)', ...W('episode'), full: '/video/work/episode-full.mp4', hls: '/video/work/hls/episode/master.m3u8' },
  // 2026-12-07: the ApnaMunshi ad (27 s, shot 9:16). It sits in the same wide frame as every other film (user: "jaise sari
  // video hai vaise hi krna hoga"), so both files are a 16:9 re-crop of the vertical picture: each scene is cropped around its
  // own subject (face, phone, clock), cut by cut. Tried and dropped the same day: blurred side fill (manager: "why do we see
  // this space"), three panels, and a 9:16 frame (`portrait: true` in Work.jsx / styles.css still works if a film sets it).
  { no: 'PRJ 11', title: 'ApnaMunshi', cat: 'Product Commercials', kind: 'App ad', meta: '2026 · 00:27', tc: '00:27',
    art: 'radial-gradient(circle at 50% 45%,#8A2F3A,#160B0D 72%)', clip: '/video/work/apnamunshi.mp4?v=5', poster: '/video/work/apnamunshi.jpg?v=5', full: '/video/work/apnamunshi-full.mp4?v=5', hls: '/video/work/hls/apnamunshi/master.m3u8',
    // shot 9:16 for phones. `wide` is its desktop cut (re-framed scene by scene); wide screens play it, phones play the vertical film above
    wide: { clip: '/video/work/apnamunshi-wide.mp4?v=1', poster: '/video/work/apnamunshi-wide.jpg?v=1', full: '/video/work/apnamunshi-wide-full.mp4?v=1', hls: '/video/work/hls/apnamunshi-wide/master.m3u8' } },
  // 2026-12-08: the BrokerGully ad (42 s, shot 9:16; the original is in video-originals/). clip = silent first 10 s,
  // hls = the whole ad in streaming pieces up to 1080x1920, full = a 720x1280 single-file fallback.
  { no: 'PRJ 12', title: 'BrokerGully', cat: 'Product Commercials', kind: 'App ad', meta: '2026 · 00:42', tc: '00:42',
    art: 'radial-gradient(circle at 50% 45%,#2F6B4A,#0B140F 72%)', ...W('brokergully'), full: '/video/work/brokergully-full.mp4', hls: '/video/work/hls/brokergully/master.m3u8' },
  // 2026-12-09: the "Ashwatthama" trailer (70 s, 1920x1080; the 60 MB original is in video-originals/). clip = a silent 10 s loop
  // (0:05-0:15), full = the whole trailer with sound at 1080p, re-encoded to 19 MB to fit Cloudflare's 25 MB file limit.
  // NOT SHOWN: taken out of workShown below. Its three web files live in video-originals/ashwatthama-web/ (not in public/).
  // (2026-12-22: briefly added back and uploaded to the admin server to stream, then both removed on request.) To show it again:
  // copy the three files back to public/video/work/ and add workFilms[12] to workShown.
  { no: 'PRJ 13', title: 'Ashwatthama', cat: 'Animated Mythological Films', kind: 'Trailer', meta: '2026 · 01:10', tc: '01:10',
    art: 'radial-gradient(circle at 50% 45%,#1F7A55,#07110D 72%)', ...W('ashwatthama'), full: '/video/work/ashwatthama-full.mp4' },
  // 2026-12-21: perfume product ad added from the admin video server (slug 'fragrance-film'). clip + poster were downloaded from
  // the server into public/video/work/; on click it streams from the server when that film is published there (no local `full` yet).
  { no: 'PRJ 14', title: 'Fragrance Film', cat: 'Product Commercials', kind: 'Perfume ad', meta: '2026 · 00:19', tc: '00:19',
    art: 'radial-gradient(circle at 50% 45%,#C9A24B,#140F07 72%)', clip: '/video/work/fragrance-full.mp4', poster: '/video/work/fragrance.jpg', full: '/video/work/fragrance-full.mp4' },
  // 2026-12-22: the Nivara Cream ad (20 s, 1920x1080; uploaded to the admin video server, slug 'nivara-cream'). clip + poster
  // were downloaded from the server into public/video/work/; on click it streams from the server (site built with VITE_API_URL).
  { no: 'PRJ 15', title: 'Nivara Cream', cat: 'Product Commercials', kind: 'Skincare ad', meta: '2026 · 00:20', tc: '00:20',
    art: 'radial-gradient(circle at 50% 45%,#CBB487,#14110B 72%)', clip: '/video/work/nivara-cream.mp4?v=2', poster: '/video/work/nivara-cream.jpg', full: '/video/work/nivara-cream.mp4?v=2' },
]

// 2026-12-04: the Work section shows only a few of the films above (2026-12-08: five - three own films and two app ads).
// workFilms above stays as it is because the hero and the edit suite read it by index.
// Order (2026-12-08): Barbarik, Snow Gate, then the two upright app ads in the middle (ApnaMunshi, BrokerGully), then The Broken Wheel.
// The films' YouTube links, by title. A film listed here shows a "Watch the full film →" button on its card (opens in a new tab);
// a film that is not listed has no button. ApnaMunshi and BrokerGully have no link yet (2026-12-09: to come from the manager).
const YT = {
  Barbarik: 'https://youtu.be/q43XZK6sJ-I',
  'Snow Gate': 'https://youtu.be/SZlIAk2wHc0',
  'The Broken Wheel': 'https://youtu.be/iqlDpRafeCw',
}
// `hls` on a film is NOT read at the moment: streaming was switched off on 2026-12-09 (clicked films play their `full` MP4). The stream
// files were moved out of public/ to video-originals/hls-off/; see video-originals/hls-off/scripts/hls-player.removed.txt to turn it back on.
// The films' names on the video server (../server), by title. Used only when the site is built with VITE_API_URL: a film the
// server can stream then plays from there when clicked; any other film, or all of them without a server, play their `full` file.
const SLUG = { Barbarik: 'barbarik', 'Snow Gate': 'snow-gate', ApnaMunshi: 'apnamunshi', BrokerGully: 'brokergully', 'The Broken Wheel': 'the-broken-wheel', 'Fragrance Film': 'fragrance-film', 'Nivara Cream': 'nivara-cream' }
// Fragrance Film (workFilms[13]) shown first on request. Nivara Cream (workFilms[14]) added 2026-12-22, shown last. ApnaMunshi (workFilms[10]) and BrokerGully (workFilms[11]) hidden — add them back here to restore.
export const workShown = [workFilms[13], workFilms[8], workFilms[4], workFilms[9], workFilms[14]].map((p, i) => ({ ...p, no: `PRJ 0${i + 1}`, yt: YT[p.title], slug: SLUG[p.title] }))

// Concept / spec ads (not client campaigns): shown with a small "Concept film" tag on the home deck and Ad Studio (reviewer,
// 2026-12-29). Matched by title, exactly as the catalog names them.
// 2026-12-30: ONLY for the built-in fallback films now (server unreachable). A server film's chip and line come from the admin
// ("Concept film" tick, "Line" field — api.js concept/blurb); migration 005 there seeded these four from this list.
export const CONCEPT_FILMS = ['Fragrance Film', 'Nivara Cream', 'Chatak Bites', 'Anyra Slushie']
// 2026-12-29 (user, reference card): one line about each product under its card on /ads, keyed by the film's title in the admin.
// The catalog API carries no description, so the line lives here (a short paragraph under the card); a film without one shows nothing there.
export const AD_BLURBS = {
  'Fragrance Film': 'An evening, a memory, and one question — will he remember?',
  'Nivara Cream': 'A fingertip sinks into the cream, close enough to feel.',
  'Chatak Bites': 'The crackle of the bag, and the reach for one more.',
  'Anyra Slushie': 'Strawberry pink, foam, and a grin under the shower.',
}

// six visual tiles — title + tag only, the picture does the talking
export const services = [
  { t: 'Product ad films', clip: '/video/perfume.mp4', poster: '/video/perfume.jpg', tag: '15–60s', art: 'radial-gradient(circle at 30% 70%,#C98A3B,#2A1708 75%)' },
  { t: 'Brand films', clip: '/video/embers.mp4', poster: '/video/embers.jpg', tag: '60–120s', art: 'radial-gradient(circle at 30% 70%,#E8552F,#5A1210 75%)' },
  { t: 'Social reels', clip: '/video/sneakers.mp4', poster: '/video/sneakers.jpg', tag: '9:16', art: 'linear-gradient(180deg,#A9C7E8 0 48%,#F2E3BC 48% 52%,#2E6B4F 52%)' },
  { t: 'Explainers & demos', clip: '/video/unboxing.mp4', poster: '/video/unboxing.jpg', tag: '30–90s', art: 'linear-gradient(135deg,#2B3A6B,#7FA0E8,#DCE6FA)' },
  { t: 'Launch films', clip: '/video/runway.mp4', poster: '/video/runway.jpg', tag: 'Campaign', art: 'conic-gradient(from 210deg at 70% 20%,#1E3A8A,#7FA0E8 35%,#DCE6FA 60%,#1E3A8A 95%)' },
  { t: 'Testimonial films', clip: '/video/interview.mp4', poster: '/video/interview.jpg', tag: 'Interview', art: 'linear-gradient(160deg,#3A2B20,#E8A013 55%,#F2E3BC)' },
]

// No shoots: product videos for software / IT products are written, designed and animated remotely
export const steps = [
  { k: 'STEP 01', t: 'Brief', d: 'Your product, who it is for, and where the video will run. Share a demo login or screen recordings.' },
  { k: 'STEP 02', t: 'Script & storyboard', d: 'Script, voice-over draft and storyboard frames — you approve before anything is animated.' },
  { k: 'STEP 03', t: 'Design & animate', d: 'UI motion, 2D/3D animation, screen captures and voice-over. No camera, no crew, no shoot day.' },
  { k: 'STEP 04', t: 'Review & deliver', d: 'Two revision rounds, then final files in every ratio — ready for your site, ads and app store.' },
]

// PLACEHOLDER figures — replace with your real numbers before launch
export const stats = [
  { n: '120+', l: 'Ad films delivered' },
  { n: '60+', l: 'Brands served' },
  { n: '12', l: 'Industries covered' },
  { n: '8', l: 'Languages' },
]

// Clients: logo files live in public/logos/
export const clients = [
  { name: 'Padhai247', logo: '/logos/padhai247.png', url: 'https://staging.app.padhai247.com/', about: "An all-in-one learning platform for students, teachers and administrators, with AI classrooms, tests and video lectures." },
  { name: 'DoubtBuddy', logo: '/logos/doubtbuddy.png', url: 'https://doubtbuddy.ai/', about: "Custom AI agent systems built on governed company data, deployed on cloud or fully on-premise." },
  { name: 'BrokerGully', logo: '/logos/brokergully.png', url: 'https://brokergully.com/', about: "A free network for property dealers in Agra to share enquiries and transfer leads to KYC-verified brokers." },
  { name: 'MITRO', logo: '/logos/mitro.png', url: 'https://mitro.live/', about: "A creator engagement and live streaming platform." },
  { name: 'ApnaMunshi', logo: '/logos/apnamunshi-icon.png', url: 'https://apnamunshi.store/', about: "A voice khata on WhatsApp: shopkeepers track udhaar and sales by simply speaking, with no app to download." },
  { name: 'Apex Chess Academy', logo: '/logos/apex-chess.png', url: 'https://apex-chess-academy.netlify.app/', about: "Personal chess coaching in Ahmedabad, with weekly assignments, game analysis and a members platform." },
  { name: 'FutureFunding', logo: '/logos/futurefunding.png', url: 'https://www.futurefunding.in/', about: "India's AI-native quantitative research lab and evaluation platform." },
  { name: 'SocialRipple', logo: '/logos/socialripple.png', url: 'https://www.socialripple.ai/', about: "An employee advocacy platform that helps B2B teams share approved content across social networks." },
]

export const tilesA = [
  { k: 'clip', t: 'Perfume film · the reveal', shape: 'desk', clip: '/video/sm/perfume.mp4', poster: '/video/sm/perfume.jpg' },
  { k: 'ken', t: 'Luxury watch · macro', art: 'linear-gradient(135deg,#2B3A6B,#7FA0E8,#DCE6FA)', shape: 'desk' },
  { k: 'type', t: 'Cosmetics campaign', w: 'Glow', shape: 'desk' },
  { k: 'clip', t: 'Coffee spot · the pour', shape: 'desk', clip: '/video/sm/coffee.mp4', poster: '/video/sm/coffee.jpg' },
  { k: 'scan', t: 'Sneaker drop · tracking', shape: 'desk' },
  { k: 'ken', t: 'F&B commercial · the pour', art: 'linear-gradient(160deg,#3A2B20,#E8A013 55%,#F2E3BC)', shape: 'desk' },
  { k: 'clip', t: 'Fashion film · runway', shape: 'desk', clip: '/video/sm/runway.mp4', poster: '/video/sm/runway.jpg' },
  { k: 'type', t: 'Food film · title sting', w: 'Crave', shape: 'desk' },
]

// second "Now Playing" strip — rolls the opposite way
export const tilesA2 = [
  { k: 'type', t: 'Sneaker drop · hype cut', w: 'Run', shape: 'desk' },
  { k: 'clip', t: 'Founder story · interview', shape: 'desk', clip: '/video/sm/interview.mp4', poster: '/video/sm/interview.jpg' },
  { k: 'wave', t: 'Tech launch · sound bed', shape: 'desk' },
  { k: 'clip', t: 'Unboxing · launch film', shape: 'desk', clip: '/video/sm/unboxing.mp4', poster: '/video/sm/unboxing.jpg' },
  { k: 'grade', t: 'Automotive · night grade', shape: 'desk' },
  { k: 'scan', t: 'Fashion · motion track', shape: 'desk' },
  { k: 'clip', t: 'Fireside · brand film', shape: 'desk', clip: '/video/sm/embers.mp4', poster: '/video/sm/embers.jpg' },
  { k: 'type', t: 'Streetwear · title card', w: 'Bold', shape: 'desk' },
]

// 2026-12-05: the Team section ("The people behind the frame"). Placeholder people — swap in the real names, roles and lines.
// photo: put the picture in public/team/ and write its path here, e.g. '/team/asha.jpg' (portrait, about 800×1000). Empty = initials.
// links: each person's OWN YouTube / Instagram / Facebook. A missing or empty '' link hides that icon; no links = no icon row.
// 2026-12-09 (manager: "use each person's own accounts or remove them"): each person has only their own links now. Vishal's Facebook is a
// personal profile, which Facebook may not show to visitors who are not logged in (the manager saw it as broken) — a public Page link
// would be safer. Ankur has his own YouTube channel; Yash has none yet.
const VISHAL = { youtube: 'https://www.youtube.com/@VishalKumar1145', instagram: 'https://www.instagram.com/vis894/', facebook: 'https://www.facebook.com/profile.php?id=1618885231' }
export const team = [
  { name: 'Ankur Shahi', role: 'Lead Editor', photo: '/team/ankur.webp', bio: 'Cuts, grades and scores the films — the reason a thirty-second ad feels like cinema.', links: { youtube: 'https://www.youtube.com/@epicstoriesbyankur' } },
  { name: 'Vishal Kumar Gupta', role: 'Founder · Director', photo: '/team/vishal.webp', bio: 'Sets the story for every film and stays on it from the first brief to the last frame.', links: VISHAL },
  { name: 'Yash Gupta', role: 'Creative Producer', photo: '/team/yash.webp', bio: 'Keeps the brief, the schedule and the client on the same page, so films ship on time.', links: {} },
]
