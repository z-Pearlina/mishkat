<div dir="rtl">

# مِشكاة

**مساحة آمنة وهادئة للأسئلة الكبرى عن الله والدين والمعنى.**

🔗 **الموقع المباشر:** <https://mishkat-jet.vercel.app>

مِشكاة منصة موجّهة لمن يحمل شكوكًا أو أسئلة دينية ويبحث عن الحقيقة بصدق. تجمع مسارات قراءة مرتّبة حسب نوع السؤال، ومساعدًا ذكيًا يجيب من مكتبة موثقة ويذكر مصادره، ومرشدين ومختصين نفسيين يمكن التحدث معهم في جلسات خاصة، مع خصوصية كاملة ودون تسجيل إجباري.

الاسم مأخوذ من آية النور: ﴿ مَثَلُ نُورِهِۦ كَمِشۡكَوٰةٖ فِيهَا مِصۡبَاحٌ ﴾، والمشكاة كوّةٌ في الجدار يوضع فيها السراج: لا تصنع النور، بل تحفظه وتجمع ضوءه.

> نسخة تجريبية تعمل فعليًا: اختبار البداية، ومسارات القراءة مع حفظ التقدّم، والمساعد الذكي، والأسئلة المجهولة، وطلب الجلسات، ومتابعة التذاكر، ولوحة المشرفين. نصوص المسارات مسودات للتجربة، وستُراجع علميًا قبل الإطلاق.

</div>

## What you can try

| Page | What it does | Where its data lives |
| --- | --- | --- |
| `/start` | Five gentle questions, then a suggested reading path, a way to begin (read, ask the assistant, or talk to a person) and a support note when the visitor says they are carrying a lot | The visitor's browser |
| `/paths`, `/paths/[path]`, `/paths/[path]/[station]` | A "before you begin" threshold, then four paths of four stations each. Every station moves from night to dawn: an opening verse, verses in the Uthmani script, hadith with their references, sayings of scholars, honest objections with calm answers, pauses to breathe, a du'a, one sentence to carry away, a private journal, and a lamp the reader lights when they finish | The visitor's browser |
| `/library`, `/library/[book]`, `/library/[book]/[chapter]` | A library of books chosen for people who doubt: eight public-domain classics read in full on the site (short chapters, text size, a night page, the reading place remembered, EPUB, PDF and TXT downloads), and eleven more found elsewhere, through their legal free editions or their publishers. Search, themes, levels and "start from your question" | The visitor's browser |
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

## Reading paths

The paths are the heart of the site, so they are written to be read slowly. Each path is a door on `/paths` (an arch of night sky with the path's verse and a small constellation that lights up as stations are read). A path's page draws its stations as a journey along a thread of light. A station opens at night with its verse, passes through a dawn as the reader scrolls, and ends with a lamp to light.

| Piece | Where |
| --- | --- |
| Titles, summaries and reading times (small, used in the browser) | `src/lib/paths.ts` |
| The full text of every station, the threshold and the path verses (read on the server only) | `src/lib/stations/` (`reason.ts`, `science.ts`, `values.ts`, `pain.ts`) |
| Block types | `lead`, `p`, `h`, `verse`, `hadith`, `quote`, `list`, `note`, `objection`, `pause`, `dua` (see `src/lib/paths.ts`) |

**Verses are never typed by hand.** Content calls `verse("52:35-36")` for whole verses, `verse("2:260", [1, 16])` for a few words of one, and `q("2:186", [5, 6])` for a phrase inside a sentence. The text comes from `src/lib/quran-ayat.json`, which holds only the verses the site quotes. After adding a verse anywhere in `src/`, regenerate it:

```bash
npm install --no-save quran-json@3.1.2   # large, so not a project dependency
npm run quran:verses
```

Every hadith carries its collection and number, and every saying its author and book. They were checked against published sources, and the paths stay marked as drafts until qualified scholars review them.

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
| What the assistant may cite | `public/assistant-library.txt`, generated from `src/lib/stations` and `src/lib/library.ts` and published with the site; the function reads it from the live site |

### Finishing the setup

1. **Turn on the assistant.** In the Supabase dashboard, open *Edge Functions → Secrets* and add `ANTHROPIC_API_KEY` with your key. It takes effect immediately; until then the assistant page says the service is not enabled yet.
2. **Add a mentor.** Open *Authentication → Users → Add user*, create a user with an email and password (auto-confirm), then run in the *SQL Editor*:

   ```sql
   insert into public.admins (email) values ('mentor@example.com');
   ```

   That person can now sign in at `/admin`. You can also turn off new sign-ups in the Auth settings; an account outside `public.admins` can't see anything anyway.

### Changing things later

- **Path or book content:** edit `src/lib/stations` (or `src/lib/paths.ts` for titles, `src/lib/library.ts` for books), run `npm run quran:verses` if you quoted a new verse, then `npm run assistant:library`, and push. The assistant reads its library from the live site, so it cites the new text after the deploy, with no function redeploy (it keeps a copy for up to ten minutes).
- **The assistant's code** (`supabase/functions/assistant/index.ts`): redeploy it after a change:

  ```bash
  npx supabase login
  npx supabase functions deploy assistant --project-ref hcwfzhtadkurcapiixij --no-verify-jwt
  ```

- **Database changes:** add a new file to `supabase/migrations` and run it in the SQL Editor (or `npx supabase link --project-ref hcwfzhtadkurcapiixij` then `npx supabase db push`).
- **Optional function secrets:** `ASSISTANT_MODEL`, `ASSISTANT_HOURLY_LIMIT` (per visitor, default 20), `ASSISTANT_DAILY_CAP` (whole site, default 200), `ALLOWED_ORIGINS` (comma-separated; `*` matches letters, digits and dashes) and `LIBRARY_URL` (where the function reads its library; defaults to the production site).

Setting a monthly spending limit on the API account is a good extra safeguard. Free Supabase projects can be paused after a period of inactivity, so open the dashboard before a demo.

### Privacy by design

- No visitor accounts. Questions and session requests carry no name; the contact field for sessions is optional.
- The rate limiter stores a keyed hash of the visitor's address that changes every day, never the address itself.
- Mishkat does not store conversations with the assistant; each message is sent to the AI provider only to write the reply.
- Quiz answers, progress, journal notes and saved ticket codes live only in the visitor's browser.

## Library

`/library` holds two kinds of book, listed in `src/lib/books/catalog.ts` (titles, authors, why each book is there, themes, levels, cover colours):

- **Read here.** Eight public-domain classics whose full text comes from the [OpenITI](https://openiti.org) corpus: al-Ghazali's *al-Munqidh min al-Dalal*, *Mishkat al-Anwar* and *al-Maqsad al-Asna*, Ibn Tufayl's *Hayy ibn Yaqzan*, Muhammad Abduh's *Risalat al-Tawhid*, Ibn Hazm's *al-Akhlaq wa-l-Siyar*, al-Nawawi's *Forty Hadith* and Ibn al-Qayyim's *al-Wabil al-Sayyib*. Each is read in short chapters (`/library/[book]/[chapter]`), with a text size, a choice of naskh or modern type, a paper or night page, and the reading place remembered on the device. The covers are drawn by the site; no real covers are used.
- **Found elsewhere.** Free books link to a legal free edition (Hindawi's public-domain editions, Wikisource, al-Maktaba al-Shamila). Books still under copyright link to a page about the book; the site never hosts or points to a copy of them.

OpenITI publishes its texts under **CC BY-NC-SA 4.0**, so the hosted books and their downloads keep that licence and its attribution on every book page and inside every file. **The site has to stay non-commercial while it hosts them.** The wording of the texts is not edited: the conversion only removes the corpus markup and page markers, joins paragraphs broken by printed page breaks, turns marked Qur'anic quotations into ﴿﴾, and divides each book into chapters. One copy carried a modern editor's material, which is left out: the editor's biography and footnotes in Ibn Hazm's book.

| Step | Command | Output |
| --- | --- | --- |
| Convert the OpenITI files to chapters | `OPENITI_DIR=/path/to/clones npm run books:texts` (the repositories to clone are listed at the top of `scripts/build-books.mjs`) | `src/lib/books/texts/*.json`, `src/lib/books/toc.json` |
| Build the downloads | `npm i --no-save puppeteer-core && CHROME_PATH=/path/to/chrome npm run books:files` | `public/books/*.{epub,pdf,txt}`, `src/lib/books/files.json` |

Without puppeteer-core the EPUB and TXT files are still built and the PDFs are left as they are. To add a book: add its file to `BOOKS` in `scripts/build-books.mjs` (with any chapter rules it needs), its entry to `HOSTED_BOOKS` in `catalog.ts` and its loader to `src/lib/books/index.ts`, then run both commands.

## Structure

```
src/
  app/            homepage, /start, /paths, /assistant, /ask, /book, /ticket, /admin
  components/
    admin/        mentor dashboard
    assistant/    chat with streaming, sources and hand-off
    effects/      intro curtain, star field, dust canvas, cursor light, progress line
    forms/        anonymous question, session request, ticket lookup
    library/      catalogue, generated covers, the chapter reader and its settings
    paths/        threshold, path doors, journey overview, station reader, journal and the lamp
    providers/    motion config, smooth scroll, intro state
    sections/     one file per homepage section
    site/         shared inner-page layout, page verses and steps
    start/        onboarding questions and result
    ui/           buttons, reveals, word-by-word text, Qur'anic phrases in running text, eight-pointed star, icons
  lib/
    content.ts      homepage copy
    paths.ts        reading paths: titles, summaries, block types
    stations/       the full text of every station (drafts for review)
    quran.ts        verse lookup; quran-ayat.json holds the quoted verses
    books/          the library: catalogue, chapter texts, downloads' sizes, reader settings
    library.ts      the books the assistant may cite
    library-text.ts the assistant's library, built from the stations
    local-store.ts  on-device storage (quiz, progress, journal, tickets, reading places, reader settings)
    backend.ts      Supabase client and shared labels
supabase/
  migrations/           tables, row-level security and functions
  functions/assistant/  the assistant's server function
public/assistant-library.txt   the assistant's library, read by the function
public/books/           EPUB, PDF and TXT downloads of the hosted books
scripts/                regenerates the quoted verses, the assistant's library and the books
```

## Accessibility and performance

- Right-to-left Arabic layout (`<html lang="ar" dir="rtl">`), semantic sections, real buttons, links and form labels, visible focus rings
- `prefers-reduced-motion` is respected: the intro is skipped, smooth scrolling and the zoom passage are turned off, and content appears without movement
- Canvas animations and looping decorations pause when off screen, and pages are prerendered so they open fast
- Built for phones: animations move only opacity and transforms; on touch screens and narrow windows the blurred entrances, film grain, a second star layer and slow decorative rotations are switched off, and the dust canvas draws at a lower resolution and frame rate. Scroll entrances on reading pages need no script per paragraph: one observer plays them all. With a phone profile (4× CPU slowdown) in Chrome, scrolling the homepage went from about 41 ms to about 22 ms per frame, and the reading pages hold about 17 ms (60 frames a second)

## To do before launch

- Have the reading paths reviewed by qualified scholars and specialists (they are marked as drafts on every station)
- Replace the mentor placeholders (`[اسم المرشد]`, `[صورة المرشد]`) with real, consenting mentors
- Recruit mentors and counselors, agree on response times, and add each one to `public.admins`
- Grow the assistant's library with reviewed sources

## Credits

- Qur'anic text: the Uthmani script of [The Noble Qur'an Encyclopedia](https://quranenc.com), taken from the [quran-json](https://github.com/risan/quran-json) package (CC BY 4.0)
- Library texts: the [OpenITI](https://openiti.org) corpus ([CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)); each book page names the file and the printed edition it comes from
