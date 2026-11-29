<div dir="rtl">

# مِشكاة

**مساحة آمنة وهادئة للأسئلة الكبرى عن الله والدين والمعنى.**

🔗 **الموقع المباشر:** <https://z-pearlina.github.io/mishkat/>

مِشكاة منصة موجّهة لمن يحمل شكوكًا أو أسئلة دينية ويبحث عن الحقيقة بصدق. تجمع مسارات قراءة مرتّبة حسب نوع السؤال، ومساعدًا ذكيًا يجيب من مكتبة موثقة ويذكر مصادره، ومرشدين ومختصين نفسيين يمكن التحدث معهم في جلسات خاصة، مع خصوصية كاملة ودون تسجيل إجباري.

الاسم مأخوذ من آية النور: ﴿ مَثَلُ نُورِهِ كَمِشْكَاةٍ فِيهَا مِصْبَاحٌ ﴾، والمشكاة هي الكوّة التي يوضع فيها السراج.

> هذا المستودع يحتوي حاليًا على **الواجهة الرئيسية** للمنصة (نموذج تصميم أولي).

</div>

## The concept

The homepage tells one story: **from night to dawn**. It opens on a starlit night with a single lit niche, and as the visitor scrolls they literally walk *through* that niche into daylight. Every section after the passage is bright.

## Sections

| Section | What happens |
| --- | --- |
| Intro | The niche is drawn, its lamp is lit, then a curtain lifts (once per session) |
| Hero | Breathing lamp inside a pointed arch, rotating star lattice, rising dust motes, floating questions with cursor parallax, word-by-word headline |
| Questions marquee | Two slow rivers of real questions moving in opposite directions |
| Heritage | Al-Ghazali's words on doubt light up one by one as you scroll |
| Paths | Four entry points (reason, science, values, pain); the active highlight glides between cards and the arch-shaped panel swaps its route |
| Journey | A line of light travels through the four steps with scroll |
| Arch passage | Sticky scroll scene: the night wall grows until you pass through the niche into the dawn, then the verse of the horizons appears |
| Assistant | Live demo chat: question, typing, streamed answer, sources, then a hand-off to a human mentor |
| Library | Book covers that tilt toward the cursor with a moving glint |
| Mentors | Arch portraits with a light sweep (names and photos are placeholders) |
| Privacy | A dark card where the cursor carries a lamp that reveals the hidden pattern |
| Final call | A lit doorway with drifting gold dust and magnetic buttons |

Global touches: Lenis smooth scrolling, a navbar that hides on scroll down and switches between night and day styling depending on the section under it, a cursor light on dark sections, a gold reading-progress line and a subtle film grain.

## Stack

- [Next.js 16](https://nextjs.org) (App Router, static output) + TypeScript
- [Tailwind CSS 4](https://tailwindcss.com) (theme tokens live in `src/app/globals.css`)
- [Motion](https://motion.dev) for animation, [Lenis](https://lenis.darkroom.engineering) for smooth scroll
- Self-hosted fonts via Fontsource: **Amiri** (headings), **Aref Ruqaa** (wordmark), **IBM Plex Sans Arabic** (text) and **Scheherazade New** for fully vowelled Qur'anic verses, because it places every diacritic correctly

## Getting started

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build
npm run lint
```

### Deploying

- **GitHub Pages** (set up): every push to `main` runs `.github/workflows/deploy.yml`, which builds a static export and publishes it to <https://z-pearlina.github.io/mishkat/>. Pages must be enabled once in *Settings → Pages → Source: GitHub Actions*. The workflow sets `GITHUB_PAGES=true`, which turns on `output: "export"` and the `/mishkat` base path in `next.config.ts`.
- **Vercel or Render**: import the repo; no configuration is needed. Without `GITHUB_PAGES` the site builds as a normal Next.js app.

## Structure

```
src/
  app/            layout (RTL, fonts, providers), page, global theme
  components/
    effects/      intro curtain, star field, dust canvas, cursor light, progress line
    providers/    motion config, smooth scroll, intro state
    sections/     one file per homepage section
    ui/           buttons, reveals, word-by-word text, eight-pointed star, icons
  lib/            all Arabic copy and data (content.ts), hooks, helpers
```

All text lives in `src/lib/content.ts`, so copy can be edited without touching components.

## Accessibility and performance

- Right-to-left Arabic layout (`<html lang="ar" dir="rtl">`), semantic sections, real buttons and links, visible focus rings
- `prefers-reduced-motion` is respected: the intro is skipped, smooth scrolling and the zoom passage are turned off, and content appears without movement
- Canvas animations pause when off screen; the whole page is prerendered as static HTML

## To do before launch

- Replace the mentor placeholders (`[اسم المرشد]`, `[صورة المرشد]`) with real, consenting mentors
- Connect the assistant to a retrieval pipeline over a reviewed library
- Build the onboarding questionnaire, reading paths and session booking
