<div dir="rtl">

# مِشكاة

**مساحة آمنة وهادئة للأسئلة الكبرى عن الله والدين والمعنى.**

🔗 **الموقع المباشر:** <https://z-pearlina.github.io/mishkat/>

مِشكاة منصة موجّهة لمن يحمل شكوكًا أو أسئلة دينية ويبحث عن الحقيقة بصدق. تجمع مسارات قراءة مرتّبة حسب نوع السؤال، ومساعدًا ذكيًا يجيب من مكتبة موثقة ويذكر مصادره، ومرشدين ومختصين نفسيين يمكن التحدث معهم في جلسات خاصة، مع خصوصية كاملة ودون تسجيل إجباري.

الاسم مأخوذ من آية النور: ﴿ مَثَلُ نُورِهِ كَمِشْكَاةٍ فِيهَا مِصْبَاحٌ ﴾، والمشكاة هي الكوّة التي يوضع فيها السراج.

> نسخة تجريبية قابلة للاستخدام: اختبار البداية، ومسارات القراءة مع حفظ التقدّم، والمساعد الذكي، والأسئلة المجهولة، وطلب الجلسات، ومتابعة التذاكر، ولوحة المشرفين. نصوص المسارات مسودات للتجربة، وستُراجع علميًا قبل الإطلاق.

</div>

## What you can try

| Page | What it does | Needs the backend |
| --- | --- | --- |
| `/start` | Five gentle questions, then a suggested reading path, a way to begin (read, ask the assistant, or talk to a person) and a support note when the visitor says they are carrying a lot | No |
| `/paths`, `/paths/[path]`, `/paths/[path]/[station]` | Four paths of three short stations each, with verses, sources, a private journal per station and "I finished this station" progress | No |
| `/assistant` | Chat that answers only from the site's own library, streams its reply, lists the stations and books it drew on, and suggests a human mentor when that would help | Yes |
| `/ask` | Write a question to a mentor without a name or account; you get a ticket code | Yes |
| `/book` | Request a private session with a scholar, a science mentor or a counselor (preferred gender, language, times, optional contact) | Yes |
| `/ticket` | Enter a ticket code to read the mentor's answer or the session details | Yes |
| `/admin` | Mentors sign in to answer questions and schedule sessions | Yes |

Quiz answers, reading progress, journal notes and ticket codes stay in the visitor's browser (`localStorage`); nothing about them is sent anywhere. Without the backend, the pages that need it still open and explain that the service is not enabled yet.

## Homepage

The homepage tells one story: **from night to dawn**. It opens on a starlit night with a single lit niche, and as the visitor scrolls they literally walk *through* that niche into daylight. Every section after the passage is bright.

| Section | What happens |
| --- | --- |
| Intro | The niche is drawn, its lamp is lit, then a curtain lifts (once per session) |
| Hero | Breathing lamp inside a pointed arch, rotating star lattice, rising dust motes, floating questions with cursor parallax, word-by-word headline |
| Questions marquee | Two slow rivers of real questions moving in opposite directions |
| Heritage | Al-Ghazali's words on doubt light up one by one as you scroll |
| Paths | Four entry points (reason, science, values, pain); the active highlight glides between cards and the arch-shaped panel swaps its route |
| Journey | A line of light travels through the four steps with scroll |
| Arch passage | Sticky scroll scene: the night wall grows until you pass through the niche into the dawn, then the verse of the horizons appears |
| Assistant | Demo chat: question, typing, streamed answer, sources, then a hand-off to a human mentor |
| Library | Book covers that tilt toward the cursor with a moving glint |
| Mentors | Arch portraits with a light sweep (names and photos are placeholders) |
| Privacy | A dark card where the cursor carries a lamp that reveals the hidden pattern |
| Final call | A lit doorway with drifting gold dust and magnetic buttons |

Global touches: Lenis smooth scrolling, a navbar that hides on scroll down and switches between night and day styling depending on the section under it, a cursor light on dark sections, a gold reading-progress line and a subtle film grain.

## Stack

- [Next.js 16](https://nextjs.org) (App Router, static export) + TypeScript
- [Tailwind CSS 4](https://tailwindcss.com) (theme tokens live in `src/app/globals.css`)
- [Motion](https://motion.dev) for animation, [Lenis](https://lenis.darkroom.engineering) for smooth scroll
- Self-hosted fonts via Fontsource: **Amiri** (headings), **Aref Ruqaa** (wordmark), **IBM Plex Sans Arabic** (text) and **Scheherazade New** for fully vowelled Qur'anic verses, because it places every diacritic correctly
- [Supabase](https://supabase.com): Postgres with row-level security for questions, session requests and the mentor allowlist, Auth for mentors, and an Edge Function for the assistant
- The assistant calls the Anthropic Messages API from that Edge Function, so the API key never reaches the browser

## Getting started

```bash
npm install
cp .env.example .env.local   # optional: fill in your Supabase URL and anon key
npm run dev                  # http://localhost:3000
npm run build                # production build
npm run lint
```

## Backend setup (Supabase)

The site is static, so it can stay on GitHub Pages; the live features talk to Supabase directly from the browser. Visitors never touch the tables: they can only call three narrow database functions (`submit_question`, `submit_booking`, `get_ticket`), and a ticket code is the only key to a submission.

1. **Create a project** on Supabase (the free plan is enough for testing).
2. **Create the schema**: open *SQL Editor*, paste the contents of [`supabase/migrations/20261130120000_mishkat_init.sql`](supabase/migrations/20261130120000_mishkat_init.sql) and run it.
3. **Deploy the assistant** (from this folder, with the Supabase CLI):

   ```bash
   npx supabase login
   npx supabase functions deploy assistant --project-ref <your-project-ref>
   npx supabase secrets set ANTHROPIC_API_KEY=<your-key> --project-ref <your-project-ref>
   ```

   `supabase/config.toml` already turns off JWT verification for this function: visitors are anonymous, so it checks the site's origin and rate-limits instead. The key can also be added in the dashboard under *Edge Functions → Secrets*.
4. **Add a mentor account**: *Authentication → Users → Add user* (email and password, auto-confirm), then in the SQL Editor:

   ```sql
   insert into public.admins (email) values ('mentor@example.com');
   ```

   You can also turn off new sign-ups in the Auth settings; only emails in `public.admins` can read or answer anything anyway.
5. **Connect the site**: in GitHub, *Settings → Secrets and variables → Actions → Variables*, add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` (the project URL and the anon or publishable key from the project's API settings). Both are public by design. Then re-run the *Deploy to GitHub Pages* workflow.

Optional function secrets: `ASSISTANT_MODEL`, `ASSISTANT_HOURLY_LIMIT` (per visitor, default 20), `ASSISTANT_DAILY_CAP` (whole site, default 200) and `ALLOWED_ORIGINS` (default: the GitHub Pages site and `http://localhost:3000`). Setting a monthly spending limit on the API account is a good extra safeguard. Free Supabase projects can be paused after a period of inactivity, so open the dashboard before a demo.

The assistant can only cite what is in `supabase/functions/assistant/library.ts`, which is generated from the paths and books in `src/lib`. After editing that content, run `npm run assistant:library` and deploy the function again.

### Privacy by design

- No visitor accounts. Questions and session requests carry no name; the contact field for sessions is optional.
- The rate limiter stores a salted hash of the visitor's address that changes every day, never the address itself.
- Conversations with the assistant are not stored.
- Quiz answers, progress, journal notes and saved ticket codes live only in the visitor's browser.

## Deploying

- **GitHub Pages** (set up): every push to `main` runs `.github/workflows/deploy.yml`, which builds a static export and publishes it to <https://z-pearlina.github.io/mishkat/>. Pages must be enabled once in *Settings → Pages → Source: GitHub Actions*. The workflow sets `GITHUB_PAGES=true`, which turns on `output: "export"` and the `/mishkat` base path in `next.config.ts`.
- **Vercel or Render**: import the repo and add the two `NEXT_PUBLIC_SUPABASE_*` variables. Without `GITHUB_PAGES` the site builds as a normal Next.js app. Add the new domain to `ALLOWED_ORIGINS` for the assistant.

## Structure

```
src/
  app/            homepage, /start, /paths, /assistant, /ask, /book, /ticket, /admin
  components/
    admin/        mentor dashboard
    assistant/    chat with streaming, sources and hand-off
    effects/      intro curtain, star field, dust canvas, cursor light, progress line
    forms/        anonymous question, session request, ticket lookup
    paths/        path index, overview, station reader, journal and progress
    providers/    motion config, smooth scroll, intro state
    sections/     one file per homepage section
    site/         shared inner-page layout
    start/        onboarding questions and result
    ui/           buttons, reveals, word-by-word text, eight-pointed star, icons
  lib/
    content.ts    homepage copy
    paths.ts      reading paths and stations (drafts for review)
    library.ts    what the assistant may cite
    local-store.ts  on-device storage (quiz, progress, journal, tickets)
    backend.ts    Supabase client and shared labels
supabase/
  migrations/     tables, row-level security and functions
  functions/assistant/  the assistant's server function
scripts/          regenerates the assistant's library
```

## Accessibility and performance

- Right-to-left Arabic layout (`<html lang="ar" dir="rtl">`), semantic sections, real buttons, links and form labels, visible focus rings
- `prefers-reduced-motion` is respected: the intro is skipped, smooth scrolling and the zoom passage are turned off, and content appears without movement
- Canvas animations pause when off screen; every page is prerendered as static HTML

## To do before launch

- Have the reading paths reviewed by qualified scholars and specialists (they are marked as drafts on every station)
- Replace the mentor placeholders (`[اسم المرشد]`, `[صورة المرشد]`) with real, consenting mentors
- Recruit mentors and counselors, agree on response times, and add each one to `public.admins`
- Grow the assistant's library with reviewed sources
