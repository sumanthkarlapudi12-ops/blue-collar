# Blue Collar — clickable mock

A web + mobile (responsive) mock of the Blue Collar hiring app: employers post jobs and find nearby workers; workers find nearby jobs. Everything runs in the browser with made-up data — there is no backend, no real SMS and no real calls.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000. To deploy, import this repo in Vercel (no settings needed).

## Try it

On the welcome screen, use **Explore as an employer** or **Explore as a worker**, or log in:

| Account | Mobile | MPIN |
|---|---|---|
| Employer — Sri Sai Supermarket, hiring 2 salespeople | 90000 00001 | 1234 |
| Worker — Lakshmi, salesperson | 90000 00002 | 1234 |

The OTP for sign-up and "log in with OTP" is always **123456**. **Profile → Reset demo data** clears everything made in the browser.

## What's in the flow

- **Sign-up** (employer and worker): name → mobile → OTP → set MPIN → business/household or trades → location (current location or pick an area). Workers also verify ID (mock DigiLocker) and confirm they are 18+.
- **Post a job** (employer): role and openings → description + optional hiring video → job type and timings → pay (with typical pay nearby) and start date → workplace photo → review.
- **Work profile** (worker): photo (required) → skills and experience → optional skills video → working hours → expected pay → start date and languages → review.
- **Home (30 / 70 split)**
  - Left 30% (sticky; a slide-in panel on phones): who is logged in, how long they've been searching, new matches today, counts within 5 / 10 / 25 / 50 km with "increase to X km to see N more", and where most matches are by state and area.
  - Right 70%: filters (Trade, Distance, Status, Pay + More filters), colour-coded photo tiles (green online, amber away, grey offline) with name, trade and distance, and a Photos / Map switch. The map shows everyone at once as clustered pins, with a radius slider and live count.
- **Profile panel**: full details, reviews, work history, skills/hiring video placeholder. Online → call or video call; away/offline → message or request a call back. Employers can shortlist / hire / mark not a fit, rate, and request a background check.
- **After a call**: hire / keep pending / not a fit (employer) or got the job / still talking / not interested (worker). When all openings are filled the job disappears for workers; a hired worker's profile is hidden until they turn it back on (with a disclaimer).
- **Also**: My jobs (history + candidates), Applications, Messages (incl. group message to everyone in the list), Profile (availability, location, ID, language, sign out).
- **Two colour zones**: workers get a fun Fresh Magenta + Ice Aqua zone; employers get a serious, premium Dark Cherry zone. Each zone has its own faint icon pattern in the background (tools and playful icons for workers, business icons for employers). The welcome page and role picker preview both. Tokens live in `src/app/globals.css` (`[data-zone]`).
- **Live strip** under the header: what's available right now for the logged-in user (workers or jobs within their distance, online now, new today, best pay or hiring progress, ID verified, busiest area). Tap a pill to jump to Home with that filter.
- **Languages**: English, Hindi and Telugu across the whole app. The Hindi and Telugu text should be checked by a native speaker before launch.

## Not built yet

Subscriptions / premium plans (features not defined), voice navigation, government schemes info, admin console, real backend (accounts, OTP, calls, payments).

## Tech

Next.js 16 (App Router), Tailwind CSS 4, Leaflet + OpenStreetMap tiles, DiceBear avatars, animated icons from [lucide-animated](https://lucide-animated.com) (MIT, in `src/components/icons`, powered by Motion), Noto Sans (Latin, Devanagari, Telugu). State is kept in `localStorage`.
