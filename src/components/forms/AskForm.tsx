"use client";

import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { backendReady, getSupabase, TOPICS } from "@/lib/backend";
import { useSavedTickets } from "@/lib/local-store";
import { cn, delay } from "@/lib/utils";
import { ArrowIcon } from "../ui/Icons";
import { BackendNotice, TicketIssued } from "./TicketIssued";

const MIN = 10;
const MAX = 2000;

export function AskForm() {
  const params = useSearchParams();
  const initialTopic = TOPICS.some((t) => t.id === params.get("topic")) ? params.get("topic")! : "other";
  const [topic, setTopic] = useState(initialTopic);
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [code, setCode] = useState<string | null>(null);
  const { add } = useSavedTickets();

  const length = body.trim().length;
  const valid = length >= MIN && length <= MAX;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!valid) {
      setError(`اكتب سؤالك في ${MIN} أحرف على الأقل.`);
      return;
    }
    const supabase = getSupabase();
    if (!supabase) {
      setError("الإرسال غير مفعّل بعد في هذه النسخة التجريبية.");
      return;
    }
    setSending(true);
    setError(null);
    const { data, error: rpcError } = await supabase.rpc("submit_question", { p_body: body.trim(), p_topic: topic });
    setSending(false);
    if (rpcError || typeof data !== "string") {
      setError(rpcError?.message.includes("busy") ? "الضغط كبير الآن، حاول بعد دقيقة." : "تعذّر الإرسال. تحقق من اتصالك وحاول مرة أخرى.");
      return;
    }
    add({ code: data, kind: "question", at: new Date().toISOString() });
    setCode(data);
  };

  if (code) {
    return (
      <TicketIssued
        code={code}
        title="وصل سؤالك"
        note="سيقرؤه مرشد مختص ويكتب لك جوابًا. عادةً خلال أيام قليلة. عُد برمز تذكرتك لترى الجواب."
      />
    );
  }

  return (
    <form onSubmit={submit} className="mx-auto flex max-w-[720px] flex-col gap-7" noValidate>
      {!backendReady && <BackendNotice />}

      <fieldset data-reveal className="flex flex-col gap-3">
        <legend className="mb-3 text-[15px] font-medium text-teal-ink">عن أي موضوع سؤالك؟</legend>
        <div className="flex flex-wrap gap-2.5">
          {TOPICS.map((t) => (
            <label
              key={t.id}
              className={cn(
                "cursor-pointer rounded-full border px-4 py-2.5 text-[14.5px] transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-gold-500",
                topic === t.id ? "border-teal-ink bg-teal-ink text-parchment" : "border-sand bg-paper text-body hover:border-gold-500/60",
              )}
            >
              <input
                type="radio"
                name="topic"
                value={t.id}
                checked={topic === t.id}
                onChange={() => setTopic(t.id)}
                className="sr-only"
              />
              {t.label}
            </label>
          ))}
        </div>
      </fieldset>

      <div data-reveal style={delay(0.08)} className="flex flex-col gap-2">
        <label htmlFor="ask-body" className="text-[15px] font-medium text-teal-ink">
          سؤالك
        </label>
        <textarea
          id="ask-body"
          value={body}
          onChange={(e) => {
            setBody(e.target.value.slice(0, MAX));
            if (error) setError(null);
          }}
          rows={8}
          placeholder="اكتب ما يشغلك بالطريقة التي تريحك. لا تحتاج إلى صياغة مثالية."
          aria-describedby="ask-help"
          className="w-full resize-y rounded-[22px] border border-sand bg-paper px-5 py-4 text-[16.5px] leading-[1.95] text-teal-ink placeholder:text-muted/80 outline-none transition-[border-color,box-shadow] duration-300 focus:border-gold-500 focus:shadow-[0_0_0_4px_rgba(201,164,94,0.14)]"
        />
        <div id="ask-help" className="flex justify-between gap-4 text-[13px] text-muted">
          <span>لا تكتب اسمك أو أي معلومة تدل عليك.</span>
          <span dir="ltr">
            {length}/{MAX}
          </span>
        </div>
      </div>

      {error && (
        <p role="alert" className="text-[14px] text-[#A3402D]">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={sending}
        data-reveal
        style={delay(0.16)}
        className="group inline-flex items-center justify-center gap-2.5 self-start rounded-full bg-teal-ink px-8 py-4 text-[16px] text-parchment transition-colors enabled:hover:bg-teal-deep disabled:opacity-60"
      >
        {sending ? "جارٍ الإرسال…" : "أرسل سؤالي دون اسم"}
        {!sending && <ArrowIcon className="h-[18px] w-[18px] transition-transform duration-300 group-hover:-translate-x-1" />}
      </button>
    </form>
  );
}
