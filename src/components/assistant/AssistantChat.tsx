"use client";

import { useLenis } from "lenis/react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Fragment, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { ASSISTANT_URL, backendReady, SUPABASE_ANON_KEY } from "@/lib/backend";
import { LIBRARY_REFS, type LibraryRef } from "@/lib/library";
import { getPath, getStationMeta } from "@/lib/paths";
import { cn, EASE_OUT } from "@/lib/utils";
import { ArchMark } from "../ui/ArchMark";
import { ArrowIcon, ReplayIcon } from "../ui/Icons";
import { Rich } from "../ui/Rich";
import { Star8 } from "../ui/Star8";

type Role = "user" | "assistant";
type ErrorKind = "offline" | "rate" | "generic" | "unconfigured";
type Message = { id: string; role: Role; content: string; error?: ErrorKind };

const STARTERS = [
  "هل يمكن أن يكون الكون قد وُجد صدفة؟",
  "لماذا يسمح الله بالألم والظلم؟",
  "هل يتعارض العلم مع الإيمان؟",
  "لا أشعر بشيء حين أصلّي، ماذا أفعل؟",
];

const ERRORS: Record<ErrorKind, string> = {
  unconfigured: "المساعد غير مفعّل بعد في هذه النسخة التجريبية. جرّب «اسأل مرشدًا» في الأثناء.",
  offline: "المساعد متوقف مؤقتًا. حاول بعد قليل، أو اكتب سؤالك لمرشد.",
  rate: "وصلت إلى الحد المسموح من الأسئلة لهذه الساعة. خذ استراحة قصيرة ثم عُد إلينا.",
  generic: "حدث خلل أثناء الإجابة. حاول مرة أخرى.",
};

/** Splits the raw stream into visible text, cited library items and a hand-off flag. */
function parseReply(raw: string) {
  const handoff = /<handoff\s*\/?>/i.test(raw);
  const match = raw.match(/<sources>([\s\S]*?)<\/sources>/i);
  const ids = match ? match[1].split(/[\s,،]+/).map((s) => s.trim()).filter(Boolean) : [];
  const seen = new Set<string>();
  const sources: LibraryRef[] = [];
  ids.forEach((id) => {
    const ref = LIBRARY_REFS.get(id);
    if (ref && !seen.has(id)) {
      seen.add(id);
      sources.push(ref);
    }
  });
  const text = raw
    .replace(/<sources>[\s\S]*?(<\/sources>|$)/i, "")
    .replace(/<handoff\s*\/?>/gi, "")
    .replace(/<[^>]*$/, "")
    .trim();
  return { text, sources, handoff };
}

let idCounter = 0;
const nextId = () => `m${++idCounter}`;

export function AssistantChat() {
  const params = useSearchParams();
  const lenis = useLenis();
  const stationParam = params.get("station");
  const pathParam = params.get("path");

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  const stationContext = (() => {
    if (!stationParam) return null;
    const dash = stationParam.lastIndexOf("-");
    return getStationMeta(stationParam.slice(0, dash), stationParam.slice(dash + 1));
  })();
  const pathContext = pathParam ? getPath(pathParam) : null;

  const starters = stationContext
    ? [`لدي سؤال عن محطة «${stationContext.station.title}»`, ...STARTERS.slice(0, 3)]
    : STARTERS;

  useEffect(() => {
    if (!messages.length) return;
    const el = endRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - window.innerHeight + 220;
    if (lenis) lenis.scrollTo(Math.max(0, top), { immediate: streaming });
    else window.scrollTo({ top });
  }, [messages, streaming, lenis]);

  const send = async (text: string) => {
    const question = text.trim();
    if (!question || streaming) return;
    const userMessage: Message = { id: nextId(), role: "user", content: question };
    const assistantId = nextId();

    if (!backendReady) {
      setMessages((prev) => [...prev, userMessage, { id: assistantId, role: "assistant", content: "", error: "unconfigured" }]);
      setInput("");
      return;
    }

    const history = [...messages.filter((m) => !m.error && m.content), userMessage].slice(-12).map((m) => ({
      role: m.role,
      content: m.role === "assistant" ? parseReply(m.content).text : m.content,
    }));

    setMessages((prev) => [...prev, userMessage, { id: assistantId, role: "assistant", content: "" }]);
    setInput("");
    setStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;
    let received = "";

    try {
      const res = await fetch(ASSISTANT_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: SUPABASE_ANON_KEY },
        body: JSON.stringify({ messages: history, context: stationParam ?? pathParam ?? null }),
        signal: controller.signal,
      });
      if (res.status === 429) throw new Error("rate");
      if (res.status === 503) throw new Error("offline");
      if (!res.ok || !res.body) throw new Error("generic");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        received += decoder.decode(value, { stream: true });
        const snapshot = received;
        setMessages((prev) => prev.map((m) => (m.id === assistantId ? { ...m, content: snapshot } : m)));
      }
      if (!received.trim()) throw new Error("generic");
    } catch (err) {
      if (controller.signal.aborted) {
        // Stopped before any words arrived: drop the empty bubble instead of leaving dots.
        if (!parseReply(received).text) setMessages((prev) => prev.filter((m) => m.id !== assistantId));
        return;
      }
      const kind = (err instanceof Error && (err.message as ErrorKind)) || "generic";
      setMessages((prev) =>
        prev.map((m) => (m.id === assistantId ? { ...m, error: ERRORS[kind] ? kind : "generic" } : m)),
      );
    } finally {
      setStreaming(false);
      abortRef.current = null;
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    send(input);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      send(input);
    }
  };

  const reset = () => {
    abortRef.current?.abort();
    setMessages([]);
    setInput("");
  };

  return (
    <main data-nav="light" className="relative min-h-[100svh] bg-parchment pb-10 pt-28 text-teal-ink">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[480px] bg-[radial-gradient(ellipse_55%_70%_at_50%_0%,rgba(255,236,196,0.8),rgba(244,238,226,0)_70%)]"
      />
      <div className="relative mx-auto flex min-h-[calc(100svh-9rem)] max-w-[820px] flex-col px-4 sm:px-6">
        <header className="flex items-center gap-3 rounded-[24px] border border-sand bg-paper/80 px-4 py-3 backdrop-blur-sm sm:px-5">
          <span className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-teal-ink">
            <ArchMark className="h-[22px] w-[18px] text-gold-400" />
          </span>
          <div className="flex flex-1 flex-col">
            <h1 className="text-[16px] font-medium">مساعد مِشكاة</h1>
            <p className="text-[12.5px] text-muted">يجيب من مكتبة المنصة ويذكر مصادره · لا نحفظ محادثاتك</p>
          </div>
          {messages.length > 0 && (
            <button
              type="button"
              onClick={reset}
              className="flex items-center gap-1.5 rounded-full px-3 py-2 text-[13px] text-muted transition-colors hover:bg-parchment hover:text-teal-ink"
            >
              <ReplayIcon className="h-4 w-4" />
              <span className="hidden sm:inline">محادثة جديدة</span>
            </button>
          )}
        </header>

        <div className="flex flex-1 flex-col gap-5 py-8" aria-live="polite">
          {messages.length === 0 ? (
            <EmptyState
              starters={starters}
              onPick={send}
              contextTitle={stationContext?.station.title ?? pathContext?.title ?? null}
            />
          ) : (
            <AnimatePresence initial={false}>
              {messages.map((m, i) => (
                <MessageBubble key={m.id} message={m} streaming={streaming && i === messages.length - 1} />
              ))}
            </AnimatePresence>
          )}
          <div ref={endRef} />
        </div>

        <form
          onSubmit={onSubmit}
          className="sticky bottom-4 z-10 flex items-end gap-2 rounded-[28px] border border-sand bg-paper/90 p-2 shadow-[0_30px_60px_-40px_rgba(18,48,47,0.6)] backdrop-blur-md"
        >
          <label htmlFor="assistant-input" className="sr-only">
            اكتب سؤالك
          </label>
          <textarea
            id="assistant-input"
            value={input}
            onChange={(e) => setInput(e.target.value.slice(0, 1500))}
            onKeyDown={onKeyDown}
            rows={1}
            placeholder="اكتب سؤالك… لن نسألك عن اسمك"
            className="max-h-40 min-h-[48px] flex-1 resize-none bg-transparent px-4 py-3 text-[16px] leading-[1.8] text-teal-ink outline-none [field-sizing:content] placeholder:text-muted"
          />
          {streaming ? (
            <button
              type="button"
              onClick={() => abortRef.current?.abort()}
              className="flex h-12 flex-none items-center rounded-full border border-teal-ink/30 px-4 text-[14px] text-teal-ink transition-colors hover:bg-parchment"
            >
              إيقاف
            </button>
          ) : (
            <button
              type="submit"
              aria-label="إرسال السؤال"
              disabled={!input.trim()}
              className="flex h-12 w-12 flex-none items-center justify-center rounded-full bg-teal-ink text-parchment transition-colors enabled:hover:bg-teal-deep disabled:opacity-40"
            >
              <ArrowIcon className="h-[18px] w-[18px]" />
            </button>
          )}
        </form>
        <p className="mt-3 text-center text-[12px] leading-[1.8] text-muted">
          المساعد قد يخطئ، ولا يُصدر فتاوى. إن كنت تفكر في إيذاء نفسك، تواصل الآن مع شخص تثق به أو مع خدمات الطوارئ في بلدك.
        </p>
      </div>
    </main>
  );
}

function EmptyState({
  starters,
  onPick,
  contextTitle,
}: {
  starters: string[];
  onPick: (text: string) => void;
  contextTitle: string | null;
}) {
  return (
    <motion.div
      className="my-auto flex flex-col items-center gap-6 text-center"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: EASE_OUT }}
    >
      <span
        aria-hidden="true"
        className="block h-16 w-16 animate-breathe rounded-full bg-[radial-gradient(circle,#FFF6DC_0%,#F2D08E_34%,rgba(226,196,135,0)_70%)]"
      />
      <h2 className="font-display text-[clamp(1.9rem,4vw,2.6rem)] font-bold leading-[1.35]">اسأل ما في صدرك</h2>
      <figure className="flex flex-col items-center gap-1">
        <blockquote className="font-display text-[clamp(1.25rem,2.6vw,1.5rem)] leading-[1.8] text-gold-700">«فإنما شفاء العِيّ السؤال»</blockquote>
        <figcaption className="text-[12px] text-muted">حديثٌ رواه أبو داود (336) وحسّنه الألباني · العِيّ: العجز عن الفهم والبيان</figcaption>
      </figure>
      <p className="max-w-[520px] text-[16px] leading-[2] text-body">
        يجيبك المساعد من مكتبة مِشكاة فقط، ويضع المصدر تحت كل فكرة. وإن احتاج سؤالك إلى إنسان، يخبرك بذلك بصراحة.
        {contextTitle && (
          <>
            <br />
            <span className="text-gold-700">أنت قادم من: «{contextTitle}»</span>
          </>
        )}
      </p>
      <ul className="mt-2 grid w-full max-w-[640px] grid-cols-1 gap-3 sm:grid-cols-2">
        {starters.map((s, i) => (
          <motion.li
            key={s}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE_OUT, delay: 0.25 + i * 0.07 }}
          >
            <button
              type="button"
              onClick={() => onPick(s)}
              className="group flex h-full w-full items-center justify-between gap-3 rounded-[20px] border border-sand bg-paper px-5 py-4 text-start text-[15px] text-teal-ink transition-[border-color,box-shadow] duration-300 hover:border-gold-500/60 hover:shadow-[0_18px_40px_-30px_rgba(126,91,28,0.6)]"
            >
              {s}
              <Star8 size={16} className="flex-none text-gold-500 transition-transform duration-700 group-hover:rotate-45" />
            </button>
          </motion.li>
        ))}
      </ul>
    </motion.div>
  );
}

function MessageBubble({ message, streaming }: { message: Message; streaming: boolean }) {
  if (message.role === "user") {
    return (
      <motion.p
        className="max-w-[85%] self-end whitespace-pre-wrap rounded-[24px] rounded-bl-md bg-teal-ink px-5 py-3.5 text-[16px] leading-[1.85] text-parchment"
        initial={{ opacity: 0, y: 16, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: EASE_OUT }}
      >
        {message.content}
      </motion.p>
    );
  }

  if (message.error) {
    return (
      <motion.div
        className="max-w-[92%] self-start rounded-[24px] rounded-br-md border border-gold-700/25 bg-paper px-5 py-4 text-[15px] leading-[1.9] text-body"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {ERRORS[message.error]}
        {message.error !== "rate" && (
          <div className="mt-3">
            <Link href="/ask" className="text-gold-700 underline decoration-gold-700/40 underline-offset-4">
              اكتب سؤالك لمرشد دون اسمك
            </Link>
          </div>
        )}
      </motion.div>
    );
  }

  const { text, sources, handoff } = parseReply(message.content);
  const waiting = !text;
  const done = !streaming || !!message.content.match(/<\/sources>/i);

  return (
    <motion.div
      className="flex max-w-[92%] flex-col gap-3 self-start"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: EASE_OUT }}
    >
      <div className="rounded-[24px] rounded-br-md bg-[#F3EBDB] px-5 py-4 text-[16px] leading-[1.95] text-[#1E3533]">
        {waiting ? (
          <span className="flex items-center gap-1.5 py-1" aria-label="المساعد يكتب">
            {[0, 1, 2].map((d) => (
              <motion.span
                key={d}
                className="h-2 w-2 rounded-full bg-teal-ink/50"
                animate={{ y: [0, -5, 0], opacity: [0.4, 1, 0.4] }}
                transition={{ duration: 0.9, repeat: Infinity, delay: d * 0.15 }}
              />
            ))}
          </span>
        ) : (
          <RichText text={text} />
        )}
      </div>

      {done && sources.length > 0 && (
        <motion.div className="flex flex-wrap gap-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <span className="py-1.5 text-[12.5px] text-gold-700">المصادر:</span>
          {sources.map((s) =>
            s.href ? (
              <Link
                key={s.id}
                href={s.href}
                className="rounded-full border border-gold-500/40 bg-paper px-3.5 py-1.5 text-[13px] text-teal-ink transition-colors hover:border-gold-500"
              >
                {s.title}
              </Link>
            ) : (
              <span key={s.id} className="rounded-full border border-sand bg-paper px-3.5 py-1.5 text-[13px] text-body">
                {s.title}
              </span>
            ),
          )}
        </motion.div>
      )}

      {done && handoff && (
        <motion.div
          className="flex flex-col gap-3 rounded-[22px] border border-sand bg-paper px-5 py-4"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <p className="text-[15px] leading-[1.85]">يبدو أن هذا السؤال يستحق حديثًا مع إنسان.</p>
          <div className="flex flex-wrap gap-2.5">
            <Link href="/book" className="rounded-full bg-teal-ink px-5 py-2.5 text-[14px] text-parchment transition-colors hover:bg-teal-deep">
              احجز جلسة خاصة
            </Link>
            <Link href="/ask" className="rounded-full border border-[#C9B999] px-5 py-2.5 text-[14px] text-teal-ink transition-colors hover:bg-parchment">
              اكتب لمرشد دون اسمك
            </Link>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}

/** Minimal formatting: paragraphs, "-" or "1." lists and **bold**. */
function RichText({ text }: { text: string }) {
  const blocks: { type: "p" | "list"; lines: string[] }[] = [];
  text.split("\n").forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed) {
      blocks.push({ type: "p", lines: [] });
      return;
    }
    const isItem = /^([-•*]|\d+[.)\-]|[٠-٩]+[.)\-])\s+/.test(trimmed);
    const last = blocks[blocks.length - 1];
    if (isItem) {
      const item = trimmed.replace(/^([-•*]|\d+[.)\-]|[٠-٩]+[.)\-])\s+/, "");
      if (last?.type === "list") last.lines.push(item);
      else blocks.push({ type: "list", lines: [item] });
    } else if (last?.type === "p" && last.lines.length) {
      last.lines.push(trimmed);
    } else {
      blocks.push({ type: "p", lines: [trimmed] });
    }
  });

  return (
    <div className="flex flex-col gap-3">
      {blocks
        .filter((b) => b.lines.length)
        .map((b, i) =>
          b.type === "list" ? (
            <ol key={i} className="flex flex-col gap-1.5">
              {b.lines.map((line, j) => (
                <li key={j} className="flex items-start gap-2.5">
                  <span className="mt-[0.35em] flex h-5 w-5 flex-none items-center justify-center rounded-full bg-paper text-[11px] text-gold-700">
                    {j + 1}
                  </span>
                  <span>
                    <Inline text={line} />
                  </span>
                </li>
              ))}
            </ol>
          ) : (
            <p key={i}>
              {b.lines.map((line, j) => (
                <Fragment key={j}>
                  {j > 0 && <br />}
                  <Inline text={line} />
                </Fragment>
              ))}
            </p>
          ),
        )}
    </div>
  );
}

function Inline({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith("**") && part.endsWith("**") ? (
          <strong key={i} className={cn("font-medium text-teal-ink")}>
            {part.slice(2, -2)}
          </strong>
        ) : (
          <Rich key={i} text={part} />
        ),
      )}
    </>
  );
}
