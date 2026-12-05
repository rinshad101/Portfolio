# Beyond the Code — Developer Portfolio

A futuristic, production-ready developer portfolio: premium minimalism, a short auto-playing story intro on `/`, and the full portfolio on its own `/work` page.

**Stack:** Next.js 16 (App Router, Turbopack) · React 19 · TypeScript (strict) · Tailwind CSS v4 · GSAP + ScrollTrigger + SplitText · Motion for React · Redux Toolkit · Zod · Lucide icons

---

## Quick start

```bash
npm install
cp .env.example .env.local   # optional — see "Environment variables"
npm run dev                  # http://localhost:3000
```

| Script              | What it does                              |
| ------------------- | ----------------------------------------- |
| `npm run dev`       | Dev server with Turbopack                 |
| `npm run build`     | Production build                          |
| `npm start`         | Serve the production build                |
| `npm run lint`      | ESLint (Next core-web-vitals + TS rules)  |
| `npm run typecheck` | `tsc --noEmit`                            |

Requires Node.js 20.9+.

---

## Make it yours (customisation)

All personal content lives in **`src/data/`** — no personal data is hardcoded in components.

| File                     | Contents |
| ------------------------ | -------- |
| `src/data/profile.ts`    | Name, initials, bio, email, location, availability, socials, resume path, GitHub username, About cards, JSON snapshot. Every value to replace is marked `[EDIT]`. |
| `src/data/projects.ts`   | Project cards **and** case-study pages (`/projects/[slug]`). Set `placeholder: false` once real, add `links.github` / `links.demo`, and only add verified `outcomes`. |
| `src/data/skills.ts`     | Bento grid categories, items and which illustration each card shows. |
| `src/data/experience.ts` | Timeline milestones (currently clearly labelled placeholders). |
| `public/resume.pdf`      | Replace with your real resume (keep the name or update `profile.resume`). |

Notes:

- **Social links with an empty `href` are hidden everywhere** (navbar, contact), so there are never broken placeholder links.
- Set `githubUsername` to show your live public repositories in the "Building in Public" section. Without it, curated projects are shown instead.
- Colours, fonts and spacing are design tokens in `src/app/globals.css` (`@theme`).

---

## Environment variables

See `.env.example`. All are optional for local development.

| Variable               | Purpose |
| ---------------------- | ------- |
| `NEXT_PUBLIC_SITE_URL` | Production URL — used for canonical URLs, sitemap, robots and Open Graph. |
| `RESEND_API_KEY`       | Server-only key for sending contact-form emails via [Resend](https://resend.com). |
| `CONTACT_TO_EMAIL`     | Inbox that receives messages. |
| `CONTACT_FROM_EMAIL`   | Verified sender, e.g. `Portfolio <contact@your-domain.com>`. |
| `GITHUB_TOKEN`         | Optional, no scopes needed — raises the GitHub API rate limit for the repo section. |

Until the three contact variables are set, the form validates normally but the API answers `503 — not configured` and the UI offers a direct `mailto:` link. Secrets are only read in the server route (`src/app/api/contact/route.ts`) and are never sent to the browser.

---

## Deploying to Vercel

1. Push this repository to GitHub.
2. In Vercel: **Add New → Project**, import the repo (framework preset: Next.js — no build settings to change).
3. Add the environment variables above under **Settings → Environment Variables** (at minimum `NEXT_PUBLIC_SITE_URL`).
4. Deploy. Home, case studies, sitemap, robots and the OG image are statically prerendered; only `/api/contact` runs on demand.

---

## Project structure

```
src/
├── app/
│   ├── layout.tsx             # Fonts, metadata, JSON-LD, boot script, global chrome
│   ├── page.tsx               # Home: composes all sections
│   ├── globals.css            # Design tokens, utilities, keyframes, reduced-motion rules
│   ├── projects/[slug]/       # Static case-study pages + dynamic metadata
│   ├── api/contact/route.ts   # Validated, rate-limited, spam-filtered contact endpoint
│   ├── opengraph-image.tsx    # Generated social preview image
│   └── sitemap.ts · robots.ts · icon.svg · not-found.tsx
├── components/
│   ├── layout/                # Navbar (+ accessible mobile overlay)
│   ├── sections/              # IntroStory, About, Projects, Skills, Experience, GitHub, Contact
│   ├── animations/            # Preloader, Reveal, SplitHeading, ScrollProgress
│   ├── ui/                    # MagneticButton, ProjectCard, BentoCard, ContactForm, CustomCursor…
│   └── providers/             # Redux store + MotionConfig + accent sync
├── data/                      # ← all editable content
├── hooks/                     # useMediaQuery, useReducedMotion
├── lib/                       # animations (GSAP setup), contactSchema, github
├── store/                     # Redux Toolkit store (intro state, accent theme)
└── types/
```

---

## Animation system

Each library owns distinct elements — no element is animated by two libraries.

**GSAP** (precise sequencing and scroll storytelling)
- Preloader: terminal boot lines → progress bar → "BEYOND THE CODE." reveal → slide-away (≈2.6s, once per session, hard 5s timeout, skipped on deep links and for reduced motion).
- Story intro (`IntroStory.tsx`): a ~12s auto-playing timeline with Skip / Replay and bass hits on the key beats (after the first click): HELLO in a design-tool selection frame → pen tool draws the silhouette (`src/data/silhouettePath.ts`) and fills it → name flies in → role with annotations → dark "Dev mode" toggle → "Building …" rotating words → How I work → finale with CTAs ("Explore My Work" opens `/work`).
- Masked word reveals on every section heading (SplitText keeps an `aria-label` for screen readers).
- Experience timeline: scrubbed line fill + milestone dots (ScrollTrigger).
- About: scrubbed parallax on the decorative ring.

**Motion for React** (UI and micro-interactions)
- Viewport fade-ups, magnetic buttons, 3D tilt + pointer spotlight on project cards, bento hover elevation, animated nav indicator (`layoutId`), mobile menu stagger, copy-email feedback, custom cursor, scroll progress bar.

**Story intro details**
- Text crossing the silhouette uses `mix-blend-mode: difference` so it inverts. All moving offsets are measured pixel values (percent transforms get baked in when ScrollTrigger re-measures a pin), recalculated on resize via `invalidateOnRefresh`. Only the silhouette outline is published, not the photo.

**Reduced motion** is honoured globally: CSS durations collapse, GSAP animations live inside `gsap.matchMedia('(prefers-reduced-motion: no-preference)')`, Motion uses `<MotionConfig reducedMotion="user">`, and the story intro is replaced by its static finale screen (no playback).

---

## Performance & accessibility notes

- No WebGL, canvas or 3D library: the hero effects are CSS and GSAP only, so they cost almost nothing on any device.
- Fonts via `next/font` (self-hosted, `display: swap`); project mockups are pure markup (no image downloads).
- Semantic landmarks, one `h1` per page, skip link, visible focus rings, labelled form fields with inline errors, focus-trapped mobile menu with Escape + focus restore, 44px touch targets.
- The custom cursor is decorative and never hides the native cursor; it is disabled on touch devices.

---

## Known limitations

- **Content is placeholder.** Name, bio, projects, experience and resume must be replaced before publishing.
- **Contact form delivery** requires a Resend account and a verified sender domain.
- **Rate limiting** in the contact route is in-memory (per server instance). For strict limits on serverless, swap in a shared store such as Upstash Redis.
- Accent theme switching applies to all CSS-driven colours; the generated OG image always uses the default purple.
