<div dir="rtl">

# مِشكاة

**مساحة آمنة وهادئة للأسئلة الكبرى عن الله والدين والمعنى.**

🔗 **الموقع المباشر:** <https://mishkat-jet.vercel.app>

مِشكاة منصة موجّهة لمن يحمل شكوكًا أو أسئلة دينية ويبحث عن الحقيقة بصدق. تجمع مسارات قراءة مرتّبة حسب نوع السؤال، ومساعدًا ذكيًا يجيب من مكتبة موثقة ويذكر مصادره، ومرشدين ومختصين نفسيين يمكن التحدث معهم في جلسات خاصة، مع خصوصية كاملة ودون تسجيل إجباري.

الاسم مأخوذ من آية النور: ﴿ مَثَلُ نُورِهِ كَمِشْكَاةٍ فِيهَا مِصْبَاحٌ ﴾، والمشكاة هي الكوّة التي يوضع فيها السراج.

> نسخة تجريبية تعمل فعليًا: اختبار البداية، ومسارات القراءة مع حفظ التقدّم، والمساعد الذكي، والأسئلة المجهولة، وطلب الجلسات، ومتابعة التذاكر، ولوحة المشرفين. نصوص المسارات مسودات للتجربة، وستُراجع علميًا قبل الإطلاق.

</div>

## What you can try

| Page | What it does | Where its data lives |
| --- | --- | --- |
| `/start` | Five gentle questions, then a suggested reading path, a way to begin (read, ask the assistant, or talk to a person) and a support note when the visitor says they are carrying a lot | The visitor's browser |
| `/paths`, `/paths/[path]`, `/paths/[path]/[station]` | Four paths of three short stations each, with verses, sources, a private journal per station and "I finished this station" progress | The visitor's browser |
| `/assistant` | Chat that answers only from the site's own library, streams its reply, lists the stations and books it drew on, and suggests a human mentor when that would help | Nothing is stored |
| `/ask` | Write a question to a mentor without a name or account; you get a ticket code | Supabase |
| `/book` | Request a private session with a scholar, a science mentor or a counselor (preferred gender, language, times, optional contact) | Supabase |
| `/ticket` | Enter a ticket code to read the mentor's answer or the session details | Supabase |
| `/admin` | Mentors sign in to answer questions and schedule sessions | Supabase |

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

- [Next.js 16](https://nextjs.org) (App Router, partial prerendering) + TypeScript, hosted on [Vercel](https://vercel.com)
- [Tailwind CSS 4](https://tailwindcss.com) (theme tokens live in `src/app/globals.css`)
- [Motion](https://motion.dev) for animation, [Lenis](https://lenis.darkroom.engineering) for smooth scroll
- Self-hosted fonts via Fontsource: **Amiri** (headings), **Aref Ruqaa** (wordmark), **IBM Plex Sans Arabic** (text) and **Scheherazade New** for fully vowelled Qur'anic verses, because it places every diacritic correctly
- [Supabase](https://supabase.com) (project `mishkat`, Paris region): Postgres with row-level security, Auth for mentors, and an Edge Function for the assistant
- The assistant calls the Anthropic Messages API from that Edge Function, so the API key never reaches the browser

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000, connected to the live Supabase project
npm run build    # production build
npm run lint
```

The site points at the Mishkat Supabase project by default (`src/lib/backend.ts`). To use another project, copy `.env.example` to `.env.local` and fill in its URL and publishable key.

## Deploying

The repository is connected to Vercel: every push to `main` deploys <https://mishkat-jet.vercel.app>, and other branches get preview addresses. No environment variables are needed. The assistant accepts calls from the production address, from this project's Vercel preview addresses and from `http://localhost:3000`; if you add a custom domain, list it in the `ALLOWED_ORIGINS` function secret (see below).

## Backend (Supabase)

Visitors never touch the tables. They can only call three narrow database functions (`submit_question`, `submit_booking`, `get_ticket`), and a ticket code is the only key to a submission. Mentors are an email allowlist (`public.admins`): row-level security lets only those signed-in emails read and answer submissions.

| Piece | Where |
| --- | --- |
| Tables, security rules and functions | [`supabase/migrations`](supabase/migrations) (already applied to the project, in order) |
| The assistant | [`supabase/functions/assistant`](supabase/functions/assistant) (deployed as `assistant`, JWT check off because visitors are anonymous; it checks the site's address and rate-limits instead) |
| What the assistant may cite | `supabase/functions/assistant/library.ts`, generated from `src/lib/paths.ts` and `src/lib/library.ts` |

### Finishing the setup

1. **Turn on the assistant.** In the Supabase dashboard, open *Edge Functions → Secrets* and add `ANTHROPIC_API_KEY` with your key. It takes effect immediately; until then the assistant page says the service is not enabled yet.
2. **Add a mentor.** Open *Authentication → Users → Add user*, create a user with an email and password (auto-confirm), then run in the *SQL Editor*:

   ```sql
   insert into public.admins (email) values ('mentor@example.com');
   ```

   That person can now sign in at `/admin`. You can also turn off new sign-ups in the Auth settings; an account outside `public.admins` can't see anything anyway.

### Changing things later

- **Path or book content:** edit `src/lib/paths.ts` or `src/lib/library.ts`, run `npm run assistant:library`, then redeploy the function so the assistant cites the new text:

  ```bash
  npx supabase login
  npx supabase functions deploy assistant --project-ref hcwfzhtadkurcapiixij
  ```

- **Database changes:** add a new file to `supabase/migrations` and run it in the SQL Editor (or `npx supabase link --project-ref hcwfzhtadkurcapiixij` then `npx supabase db push`).
- **Optional function secrets:** `ASSISTANT_MODEL`, `ASSISTANT_HOURLY_LIMIT` (per visitor, default 20), `ASSISTANT_DAILY_CAP` (whole site, default 200) and `ALLOWED_ORIGINS` (comma-separated; `*` matches letters, digits and dashes).

Setting a monthly spending limit on the API account is a good extra safeguard. Free Supabase projects can be paused after a period of inactivity, so open the dashboard before a demo.

### Privacy by design

- No visitor accounts. Questions and session requests carry no name; the contact field for sessions is optional.
- The rate limiter stores a keyed hash of the visitor's address that changes every day, never the address itself.
- Mishkat does not store conversations with the assistant; each message is sent to the AI provider only to write the reply.
- Quiz answers, progress, journal notes and saved ticket codes live only in the visitor's browser.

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
    content.ts      homepage copy
    paths.ts        reading paths and stations (drafts for review)
    library.ts      what the assistant may cite
    local-store.ts  on-device storage (quiz, progress, journal, tickets)
    backend.ts      Supabase client and shared labels
supabase/
  migrations/           tables, row-level security and functions
  functions/assistant/  the assistant's server function
scripts/                regenerates the assistant's library
```

## Accessibility and performance

- Right-to-left Arabic layout (`<html lang="ar" dir="rtl">`), semantic sections, real buttons, links and form labels, visible focus rings
- `prefers-reduced-motion` is respected: the intro is skipped, smooth scrolling and the zoom passage are turned off, and content appears without movement
- Canvas animations pause when off screen, and pages are prerendered so they open fast

## To do before launch

- Have the reading paths reviewed by qualified scholars and specialists (they are marked as drafts on every station)
- Replace the mentor placeholders (`[اسم المرشد]`, `[صورة المرشد]`) with real, consenting mentors
- Recruit mentors and counselors, agree on response times, and add each one to `public.admins`
- Grow the assistant's library with reviewed sources
