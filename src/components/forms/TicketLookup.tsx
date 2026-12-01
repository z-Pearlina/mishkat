"use client";

import { AnimatePresence, motion } from "motion/react";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { backendReady, getSupabase, MENTOR_KINDS, STATUS_LABELS, type TicketStatus } from "@/lib/backend";
import { useSavedTickets } from "@/lib/local-store";
import { cn, EASE_OUT } from "@/lib/utils";
import { BackendNotice } from "./TicketIssued";

const CODE_PATTERN = /^MSH-[A-Z0-9]{4}-[A-Z0-9]{4}$/;

function normalize(raw: string) {
  const compact = raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
  const body = compact.startsWith("MSH") ? compact.slice(3) : compact;
  if (body.length !== 8) return raw.toUpperCase().trim();
  return `MSH-${body.slice(0, 4)}-${body.slice(4)}`;
}

function formatDate(iso: string) {
  try {
    return new Intl.DateTimeFormat("ar", { dateStyle: "long", timeStyle: "short" }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function TicketLookup() {
  const params = useSearchParams();
  const initial = params.get("code") ?? "";
  const [code, setCode] = useState(initial);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ticket, setTicket] = useState<TicketStatus | null>(null);
  const { tickets, remove } = useSavedTickets();

  const lookup = async (raw: string) => {
    const normalized = normalize(raw);
    setCode(normalized);
    if (!CODE_PATTERN.test(normalized)) {
      setError("الرمز يشبه هذا الشكل: MSH-AB12-CD34");
      setTicket(null);
      return;
    }
    const supabase = getSupabase();
    if (!supabase) {
      setError("المتابعة غير مفعّلة بعد في هذه النسخة التجريبية.");
      return;
    }
    setLoading(true);
    setError(null);
    const { data, error: rpcError } = await supabase.rpc("get_ticket", { p_code: normalized });
    setLoading(false);
    if (rpcError) {
      setError("تعذّر التحقق الآن. حاول بعد قليل.");
      return;
    }
    if (!data) {
      setTicket(null);
      setError("لم نجد تذكرة بهذا الرمز. تأكد من كتابته كما هو.");
      return;
    }
    setTicket(data as TicketStatus);
  };

  useEffect(() => {
    if (!initial) return;
    const t = window.setTimeout(() => lookup(initial), 0);
    return () => window.clearTimeout(t);
    // Run once for a code passed in the link.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    lookup(code);
  };

  return (
    <div className="mx-auto flex max-w-[720px] flex-col gap-8">
      {!backendReady && <BackendNotice />}

      <form data-reveal onSubmit={onSubmit} className="flex flex-col gap-3 sm:flex-row">
        <label htmlFor="ticket-code" className="sr-only">
          رمز التذكرة
        </label>
        <input
          id="ticket-code"
          dir="ltr"
          value={code}
          onChange={(e) => setCode(e.target.value.slice(0, 20))}
          placeholder="MSH-AB12-CD34"
          autoComplete="off"
          spellCheck={false}
          className="flex-1 rounded-full border border-sand bg-paper px-6 py-4 text-center font-mono text-[18px] tracking-[0.12em] text-teal-ink outline-none transition-[border-color,box-shadow] duration-300 placeholder:text-muted/60 focus:border-gold-500 focus:shadow-[0_0_0_4px_rgba(201,164,94,0.14)]"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-full bg-teal-ink px-8 py-4 text-[16px] text-parchment transition-colors enabled:hover:bg-teal-deep disabled:opacity-60"
        >
          {loading ? "جارٍ البحث…" : "اعرض حالة الطلب"}
        </button>
      </form>

      {error && (
        <p role="alert" className="text-center text-[14px] text-[#A3402D]">
          {error}
        </p>
      )}

      <AnimatePresence mode="wait">
        {ticket && (
          <motion.section
            key={code}
            className="flex flex-col gap-5 rounded-[30px] border border-sand bg-paper p-6 sm:p-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: EASE_OUT }}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="font-display text-[22px] font-bold text-teal-ink">
                {ticket.kind === "question" ? "سؤال لمرشد" : "طلب جلسة خاصة"}
              </span>
              <span
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-[13px]",
                  ticket.status === "new" ? "bg-sand text-body" : "bg-gold-400/30 text-gold-700",
                )}
              >
                {STATUS_LABELS[ticket.status] ?? ticket.status}
              </span>
            </div>
            <p className="text-[13px] text-muted">أُرسل في {formatDate(ticket.created_at)}</p>

            {ticket.kind === "question" && ticket.body && (
              <div className="rounded-[20px] bg-parchment px-5 py-4">
                <p className="text-[12.5px] text-gold-700">سؤالك</p>
                <p className="mt-1 whitespace-pre-wrap text-[15.5px] leading-[1.95] text-body">{ticket.body}</p>
              </div>
            )}
            {ticket.kind === "booking" && ticket.mentor_kind && (
              <p className="text-[15px] text-body">
                مع: {MENTOR_KINDS.find((k) => k.id === ticket.mentor_kind)?.label ?? ticket.mentor_kind}
              </p>
            )}

            {ticket.answer && (
              <div className="rounded-[22px] border border-gold-500/40 bg-[radial-gradient(ellipse_80%_100%_at_50%_0%,rgba(255,240,205,0.8),rgba(255,252,246,0.4)_70%)] px-5 py-5">
                <p className="text-[12.5px] text-gold-700">
                  جواب المرشد{ticket.answered_at ? ` · ${formatDate(ticket.answered_at)}` : ""}
                </p>
                <p className="mt-2 whitespace-pre-wrap text-[16.5px] leading-[2] text-teal-ink">{ticket.answer}</p>
              </div>
            )}
            {ticket.admin_note && (
              <div className="rounded-[22px] border border-gold-500/40 bg-paper px-5 py-5">
                <p className="text-[12.5px] text-gold-700">رسالة من فريق مِشكاة</p>
                <p className="mt-2 whitespace-pre-wrap text-[16px] leading-[2] text-teal-ink">{ticket.admin_note}</p>
              </div>
            )}
            {!ticket.answer && !ticket.admin_note && (
              <p className="text-[15px] leading-[1.9] text-body">لم يصل رد بعد. عُد لاحقًا بالرمز نفسه.</p>
            )}
          </motion.section>
        )}
      </AnimatePresence>

      {tickets.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-[13px] text-gold-700">تذاكرك المحفوظة على هذا الجهاز</h2>
          <ul className="flex flex-col gap-2">
            {tickets.map((t) => (
              <li key={t.code} className="flex items-center justify-between gap-3 rounded-[18px] border border-sand bg-paper px-4 py-3">
                <button type="button" onClick={() => lookup(t.code)} className="flex flex-col items-start text-start">
                  <span dir="ltr" className="font-mono text-[15px] tracking-[0.08em] text-teal-ink">
                    {t.code}
                  </span>
                  <span className="text-[12.5px] text-muted">{t.kind === "question" ? "سؤال" : "طلب جلسة"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => remove(t.code)}
                  className="text-[12.5px] text-muted underline decoration-muted/40 underline-offset-4"
                >
                  إزالة من الجهاز
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
