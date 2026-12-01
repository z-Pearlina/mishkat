"use client";

import { useSearchParams } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import { backendReady, getSupabase, MENTOR_KINDS } from "@/lib/backend";
import { useSavedTickets } from "@/lib/local-store";
import { cn, delay } from "@/lib/utils";
import { ArrowIcon } from "../ui/Icons";
import { Star8 } from "../ui/Star8";
import { BackendNotice, TicketIssued } from "./TicketIssued";

const GENDERS = [
  { id: "any", label: "لا يهم" },
  { id: "female", label: "مرشدة" },
  { id: "male", label: "مرشد" },
] as const;

const LANGUAGES = [
  { id: "ar", label: "العربية" },
  { id: "fr", label: "Français" },
  { id: "en", label: "English" },
] as const;

function Chips<T extends string>({
  name,
  options,
  value,
  onChange,
}: {
  name: string;
  options: readonly { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2.5">
      {options.map((o) => (
        <label
          key={o.id}
          className={cn(
            "cursor-pointer rounded-full border px-4 py-2.5 text-[14.5px] transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-gold-500",
            value === o.id ? "border-teal-ink bg-teal-ink text-parchment" : "border-sand bg-paper text-body hover:border-gold-500/60",
          )}
        >
          <input type="radio" name={name} value={o.id} checked={value === o.id} onChange={() => onChange(o.id)} className="sr-only" />
          {o.label}
        </label>
      ))}
    </div>
  );
}

function Field({ label, hint, htmlFor, children }: { label: string; hint?: string; htmlFor?: string; children: ReactNode }) {
  return (
    <div data-reveal className="flex flex-col gap-2">
      <label htmlFor={htmlFor} className="text-[15px] font-medium text-teal-ink">
        {label}
      </label>
      {children}
      {hint && <p className="text-[13px] leading-[1.8] text-muted">{hint}</p>}
    </div>
  );
}

type Kind = (typeof MENTOR_KINDS)[number]["id"];
type Gender = (typeof GENDERS)[number]["id"];
type Language = (typeof LANGUAGES)[number]["id"];

export function BookForm() {
  const params = useSearchParams();
  const kindParam = params.get("kind");
  const genderParam = params.get("gender");
  const [kind, setKind] = useState<Kind>(MENTOR_KINDS.some((k) => k.id === kindParam) ? (kindParam as Kind) : "scholar");
  const [gender, setGender] = useState<Gender>(GENDERS.some((g) => g.id === genderParam) ? (genderParam as Gender) : "any");
  const [language, setLanguage] = useState<Language>("ar");
  const [times, setTimes] = useState("");
  const [topic, setTopic] = useState("");
  const [contact, setContact] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [code, setCode] = useState<string | null>(null);
  const { add } = useSavedTickets();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!times.trim()) {
      setError("اكتب الأوقات التي تناسبك، ولو بشكل تقريبي.");
      return;
    }
    const supabase = getSupabase();
    if (!supabase) {
      setError("الحجز غير مفعّل بعد في هذه النسخة التجريبية.");
      return;
    }
    setSending(true);
    setError(null);
    const { data, error: rpcError } = await supabase.rpc("submit_booking", {
      p_kind: kind,
      p_gender: gender,
      p_language: language,
      p_times: times.trim(),
      p_topic: topic.trim() || null,
      p_contact: contact.trim() || null,
    });
    setSending(false);
    if (rpcError || typeof data !== "string") {
      setError(rpcError?.message.includes("busy") ? "الضغط كبير الآن، حاول بعد دقيقة." : "تعذّر الإرسال. تحقق من اتصالك وحاول مرة أخرى.");
      return;
    }
    add({ code: data, kind: "booking", at: new Date().toISOString() });
    setCode(data);
  };

  if (code) {
    return (
      <TicketIssued
        code={code}
        title="وصل طلبك"
        note="سيتواصل معك فريق مِشكاة لتحديد موعد. إن لم تترك وسيلة تواصل، تابع التفاصيل برمز تذكرتك."
      />
    );
  }

  return (
    <form onSubmit={submit} className="mx-auto flex max-w-[760px] flex-col gap-8" noValidate>
      {!backendReady && <BackendNotice />}

      <fieldset data-reveal className="flex flex-col gap-3">
        <legend className="mb-3 text-[15px] font-medium text-teal-ink">مع من تودّ أن تتحدث؟</legend>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {MENTOR_KINDS.map((k) => (
            <label
              key={k.id}
              className={cn(
                "group flex cursor-pointer flex-col gap-2 rounded-[22px] border p-5 transition-[background-color,border-color,color,box-shadow] duration-500 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-gold-500",
                kind === k.id
                  ? "border-teal-ink bg-teal-ink text-parchment shadow-[0_24px_50px_-30px_rgba(18,48,47,0.9)]"
                  : "border-sand bg-paper text-teal-ink hover:border-gold-500/60",
              )}
            >
              <input type="radio" name="kind" value={k.id} checked={kind === k.id} onChange={() => setKind(k.id)} className="sr-only" />
              <Star8
                size={26}
                className={cn(
                  "transition-transform duration-700",
                  kind === k.id ? "rotate-45 text-gold-300" : "text-gold-700 group-hover:rotate-45",
                )}
              />
              <span className="font-display text-[19px] font-bold">{k.label}</span>
              <span className={cn("text-[13.5px] leading-[1.8]", kind === k.id ? "text-parchment/80" : "text-muted")}>{k.desc}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div data-reveal style={delay(0.06)} className="grid grid-cols-1 gap-8 sm:grid-cols-2">
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-3 text-[15px] font-medium text-teal-ink">تفضّل الحديث مع</legend>
          <Chips name="gender" options={GENDERS} value={gender} onChange={setGender} />
        </fieldset>
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-3 text-[15px] font-medium text-teal-ink">لغة الجلسة</legend>
          <Chips name="language" options={LANGUAGES} value={language} onChange={setLanguage} />
        </fieldset>
      </div>

      <Field label="أوقات تناسبك" htmlFor="book-times" hint="مثلًا: مساء الثلاثاء أو الخميس بعد الثامنة.">
        <input
          id="book-times"
          value={times}
          onChange={(e) => {
            setTimes(e.target.value.slice(0, 200));
            if (error) setError(null);
          }}
          className="rounded-[18px] border border-sand bg-paper px-5 py-3.5 text-[16px] text-teal-ink outline-none transition-[border-color,box-shadow] duration-300 focus:border-gold-500 focus:shadow-[0_0_0_4px_rgba(201,164,94,0.14)]"
        />
      </Field>

      <Field label="عمّا تودّ الحديث؟ (اختياري)" htmlFor="book-topic" hint="سطر أو سطران يكفيان ليستعد المرشد. لا تذكر اسمك.">
        <textarea
          id="book-topic"
          value={topic}
          onChange={(e) => setTopic(e.target.value.slice(0, 1000))}
          rows={4}
          className="resize-y rounded-[18px] border border-sand bg-paper px-5 py-3.5 text-[16px] leading-[1.9] text-teal-ink outline-none transition-[border-color,box-shadow] duration-300 focus:border-gold-500 focus:shadow-[0_0_0_4px_rgba(201,164,94,0.14)]"
        />
      </Field>

      <Field
        label="كيف نخبرك بالموعد؟ (اختياري)"
        htmlFor="book-contact"
        hint="بريد إلكتروني أو حساب تيليغرام. اتركه فارغًا لتبقى مجهولًا تمامًا، وتابع الموعد برمز التذكرة."
      >
        <input
          id="book-contact"
          dir="auto"
          value={contact}
          onChange={(e) => setContact(e.target.value.slice(0, 200))}
          className="rounded-[18px] border border-sand bg-paper px-5 py-3.5 text-[16px] text-teal-ink outline-none transition-[border-color,box-shadow] duration-300 focus:border-gold-500 focus:shadow-[0_0_0_4px_rgba(201,164,94,0.14)]"
        />
      </Field>

      {error && (
        <p role="alert" className="text-[14px] text-[#A3402D]">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={sending}
        data-reveal
        className="group inline-flex items-center justify-center gap-2.5 self-start rounded-full bg-teal-ink px-8 py-4 text-[16px] text-parchment transition-colors enabled:hover:bg-teal-deep disabled:opacity-60"
      >
        {sending ? "جارٍ الإرسال…" : "أرسل طلب الجلسة"}
        {!sending && <ArrowIcon className="h-[18px] w-[18px] transition-transform duration-300 group-hover:-translate-x-1" />}
      </button>
    </form>
  );
}
