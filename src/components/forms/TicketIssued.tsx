"use client";

import { useLenis } from "lenis/react";
import { motion } from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { EASE_OUT } from "@/lib/utils";
import { CheckIcon } from "../ui/Icons";

/** Shown after a successful anonymous submission: the code is the only key. */
export function TicketIssued({ code, title, note }: { code: string; title: string; note: string }) {
  const [copied, setCopied] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const scrolled = useRef(false);
  const lenis = useLenis();

  // The form above was taller than this card: bring the code into view once.
  useEffect(() => {
    const el = cardRef.current;
    if (!el || scrolled.current) return;
    scrolled.current = true;
    const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 120);
    if (lenis) lenis.scrollTo(top, { duration: 1 });
    else window.scrollTo({ top, behavior: "smooth" });
  }, [lenis]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard can be blocked; the code stays visible */
    }
  };

  return (
    <motion.div
      ref={cardRef}
      className="mx-auto flex max-w-[620px] flex-col items-center gap-6 rounded-[32px] border border-gold-500/40 bg-paper px-6 py-12 text-center sm:px-12"
      initial={{ opacity: 0, y: 24, filter: "blur(10px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{ duration: 0.8, ease: EASE_OUT }}
    >
      <motion.span
        className="flex h-16 w-16 items-center justify-center rounded-full bg-gold-400 text-night-900 shadow-[0_0_50px_-6px_rgba(226,196,135,0.9)]"
        initial={{ scale: 0, rotate: -60 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.2 }}
      >
        <CheckIcon className="h-7 w-7" strokeWidth={2} />
      </motion.span>
      <h2 className="font-display text-[clamp(1.8rem,4vw,2.4rem)] font-bold text-teal-ink">{title}</h2>
      <p className="text-[16px] leading-[2] text-body">{note}</p>

      <div className="flex w-full flex-col items-center gap-3 rounded-[24px] bg-teal-ink px-6 py-6 text-parchment">
        <span className="text-[13px] text-gold-300">رمز تذكرتك</span>
        <span dir="ltr" className="font-mono text-[clamp(1.5rem,5vw,2.1rem)] tracking-[0.12em] text-gold-200">
          {code}
        </span>
        <button
          type="button"
          onClick={copy}
          className="rounded-full border border-gold-400/50 px-5 py-2 text-[13.5px] text-gold-200 transition-colors hover:bg-gold-400/10"
        >
          {copied ? "نُسخ الرمز" : "انسخ الرمز"}
        </button>
      </div>

      <p className="text-[13.5px] leading-[1.9] text-muted">
        هذا الرمز هو الطريقة الوحيدة لمتابعة طلبك؛ فنحن لا نعرف من أنت. حفظناه لك على هذا الجهاز أيضًا.
      </p>
      <Link
        href={`/ticket?code=${encodeURIComponent(code)}`}
        className="rounded-full bg-teal-ink px-6 py-3 text-[15px] text-parchment transition-colors hover:bg-teal-deep"
      >
        تابع تذكرتك
      </Link>
    </motion.div>
  );
}

export function BackendNotice() {
  return (
    <p className="rounded-[18px] border border-dashed border-gold-700/40 bg-paper/70 px-5 py-4 text-center text-[14px] leading-[1.9] text-muted">
      هذه الخدمة لم تُفعَّل بعد في النسخة التجريبية. يمكنك تجربة النموذج، وسيعمل الإرسال فور ربط قاعدة البيانات.
    </p>
  );
}
