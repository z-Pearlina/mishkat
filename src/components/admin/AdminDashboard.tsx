"use client";

import type { Session } from "@supabase/supabase-js";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { backendReady, getSupabase, MENTOR_KINDS, STATUS_LABELS, TOPICS } from "@/lib/backend";
import { cn } from "@/lib/utils";
import { ReplayIcon } from "../ui/Icons";

type Question = {
  id: string;
  code: string;
  body: string;
  topic: string | null;
  status: string;
  answer: string | null;
  answered_at: string | null;
  created_at: string;
};

type Booking = {
  id: string;
  code: string;
  mentor_kind: string;
  mentor_gender: string;
  language: string;
  times: string | null;
  topic: string | null;
  contact: string | null;
  status: string;
  admin_note: string | null;
  created_at: string;
};

const GENDER_LABEL: Record<string, string> = { any: "لا يهم", female: "مرشدة", male: "مرشد" };
const LANGUAGE_LABEL: Record<string, string> = { ar: "العربية", fr: "Français", en: "English" };

function formatDate(iso: string) {
  try {
    return new Intl.DateTimeFormat("ar", { dateStyle: "medium", timeStyle: "short" }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function AdminDashboard() {
  const supabase = getSupabase();
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => sub.subscription.unsubscribe();
  }, [supabase]);

  useEffect(() => {
    if (!supabase || !session) return;
    supabase.rpc("am_i_admin").then(({ data }) => setIsAdmin(data === true));
  }, [supabase, session]);

  if (!backendReady || !supabase) {
    return <Panel>لوحة المشرفين تعمل بعد ربط قاعدة البيانات.</Panel>;
  }
  if (!ready) return <Panel>جارٍ التحميل…</Panel>;
  if (!session) return <SignIn />;
  if (isAdmin === null) return <Panel>جارٍ التحقق من الصلاحيات…</Panel>;
  if (!isAdmin) {
    return (
      <Panel>
        <p>هذا الحساب ({session.user.email}) ليس ضمن قائمة المشرفين.</p>
        <button type="button" onClick={() => supabase.auth.signOut()} className="mt-4 text-gold-700 underline underline-offset-4">
          تسجيل الخروج
        </button>
      </Panel>
    );
  }
  return <Dashboard email={session.user.email ?? ""} />;
}

function Panel({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-[520px] rounded-[26px] border border-sand bg-paper px-6 py-8 text-center text-[15.5px] leading-[1.9] text-body">
      {children}
    </div>
  );
}

function SignIn() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const supabase = getSupabase();
    if (!supabase) return;
    setBusy(true);
    setError(null);
    const { error: authError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (authError) setError("البريد أو كلمة المرور غير صحيحة.");
  };

  return (
    <form onSubmit={submit} className="mx-auto flex max-w-[420px] flex-col gap-4 rounded-[28px] border border-sand bg-paper p-7">
      <h2 className="font-display text-[24px] font-bold text-teal-ink">دخول المشرفين</h2>
      <label className="flex flex-col gap-1.5 text-[14px] text-body">
        البريد الإلكتروني
        <input
          type="email"
          dir="ltr"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="rounded-[14px] border border-sand bg-parchment px-4 py-3 text-[15px] text-teal-ink outline-none focus:border-gold-500"
        />
      </label>
      <label className="flex flex-col gap-1.5 text-[14px] text-body">
        كلمة المرور
        <input
          type="password"
          dir="ltr"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="rounded-[14px] border border-sand bg-parchment px-4 py-3 text-[15px] text-teal-ink outline-none focus:border-gold-500"
        />
      </label>
      {error && (
        <p role="alert" className="text-[14px] text-[#A3402D]">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={busy}
        className="mt-2 rounded-full bg-teal-ink py-3.5 text-[15px] text-parchment transition-colors enabled:hover:bg-teal-deep disabled:opacity-60"
      >
        {busy ? "جارٍ الدخول…" : "دخول"}
      </button>
    </form>
  );
}

function Dashboard({ email }: { email: string }) {
  const supabase = getSupabase()!;
  const [tab, setTab] = useState<"questions" | "bookings">("questions");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const [q, b] = await Promise.all([
      supabase.from("questions").select("*").order("created_at", { ascending: false }).limit(200),
      supabase.from("booking_requests").select("*").order("created_at", { ascending: false }).limit(200),
    ]);
    setQuestions((q.data as Question[]) ?? []);
    setBookings((b.data as Booking[]) ?? []);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    const t = window.setTimeout(load, 0);
    return () => window.clearTimeout(t);
  }, [load]);

  const newQuestions = questions.filter((q) => q.status === "new").length;
  const newBookings = bookings.filter((b) => b.status === "new").length;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2 rounded-full border border-sand bg-paper p-1.5">
          {(
            [
              ["questions", `الأسئلة${newQuestions ? ` (${newQuestions} جديد)` : ""}`],
              ["bookings", `طلبات الجلسات${newBookings ? ` (${newBookings} جديد)` : ""}`],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={cn(
                "rounded-full px-5 py-2.5 text-[14px] transition-colors",
                tab === id ? "bg-teal-ink text-parchment" : "text-body hover:bg-parchment",
              )}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3 text-[13px] text-muted">
          <button type="button" onClick={load} className="flex items-center gap-1.5 rounded-full px-3 py-2 hover:bg-paper">
            <ReplayIcon className="h-4 w-4" />
            تحديث
          </button>
          <span dir="ltr">{email}</span>
          <button type="button" onClick={() => supabase.auth.signOut()} className="text-gold-700 underline underline-offset-4">
            خروج
          </button>
        </div>
      </div>

      {loading ? (
        <Panel>جارٍ التحميل…</Panel>
      ) : tab === "questions" ? (
        questions.length ? (
          <ul className="flex flex-col gap-4">
            {questions.map((q) => (
              <QuestionCard key={q.id} question={q} onSaved={load} />
            ))}
          </ul>
        ) : (
          <Panel>لا توجد أسئلة بعد.</Panel>
        )
      ) : bookings.length ? (
        <ul className="flex flex-col gap-4">
          {bookings.map((b) => (
            <BookingCard key={b.id} booking={b} onSaved={load} />
          ))}
        </ul>
      ) : (
        <Panel>لا توجد طلبات بعد.</Panel>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "rounded-full px-3 py-1 text-[12.5px]",
        status === "new" ? "bg-gold-400/30 text-gold-700" : "bg-sand text-body",
      )}
    >
      {STATUS_LABELS[status] ?? status}
    </span>
  );
}

function QuestionCard({ question, onSaved }: { question: Question; onSaved: () => void }) {
  const supabase = getSupabase()!;
  const [answer, setAnswer] = useState(question.answer ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update = async (patch: Partial<Question>) => {
    setBusy(true);
    setError(null);
    const { error: updateError } = await supabase.from("questions").update(patch).eq("id", question.id);
    setBusy(false);
    if (updateError) setError("لم يُحفظ التعديل.");
    else onSaved();
  };

  return (
    <li className="flex flex-col gap-4 rounded-[24px] border border-sand bg-paper p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] text-muted">
        <span className="flex flex-wrap items-center gap-2">
          <StatusBadge status={question.status} />
          <span>{TOPICS.find((t) => t.id === question.topic)?.label ?? "—"}</span>
        </span>
        <span>
          <span dir="ltr" className="font-mono">
            {question.code}
          </span>{" "}
          · {formatDate(question.created_at)}
        </span>
      </div>
      <p className="whitespace-pre-wrap text-[16px] leading-[1.95] text-teal-ink">{question.body}</p>
      <label className="flex flex-col gap-1.5 text-[13.5px] text-body">
        جوابك (يظهر للسائل عبر رمز التذكرة)
        <textarea
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          rows={5}
          className="resize-y rounded-[16px] border border-sand bg-parchment px-4 py-3 text-[15.5px] leading-[1.9] text-teal-ink outline-none focus:border-gold-500"
        />
      </label>
      {error && <p className="text-[13.5px] text-[#A3402D]">{error}</p>}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={busy || !answer.trim()}
          onClick={() => update({ answer: answer.trim(), status: "answered", answered_at: new Date().toISOString() })}
          className="rounded-full bg-teal-ink px-5 py-2.5 text-[14px] text-parchment transition-colors enabled:hover:bg-teal-deep disabled:opacity-50"
        >
          {question.answer ? "حدّث الجواب" : "أرسل الجواب"}
        </button>
        {question.status !== "closed" && (
          <button
            type="button"
            disabled={busy}
            onClick={() => update({ status: "closed" })}
            className="rounded-full border border-sand px-5 py-2.5 text-[14px] text-body transition-colors hover:bg-parchment"
          >
            إغلاق
          </button>
        )}
      </div>
    </li>
  );
}

function BookingCard({ booking, onSaved }: { booking: Booking; onSaved: () => void }) {
  const supabase = getSupabase()!;
  const [status, setStatus] = useState(booking.status);
  const [note, setNote] = useState(booking.admin_note ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = async () => {
    setBusy(true);
    setError(null);
    const { error: updateError } = await supabase
      .from("booking_requests")
      .update({ status, admin_note: note.trim() || null })
      .eq("id", booking.id);
    setBusy(false);
    if (updateError) setError("لم يُحفظ التعديل.");
    else onSaved();
  };

  const rows: [string, string | null][] = [
    ["نوع المرشد", MENTOR_KINDS.find((k) => k.id === booking.mentor_kind)?.label ?? booking.mentor_kind],
    ["يفضّل", GENDER_LABEL[booking.mentor_gender] ?? booking.mentor_gender],
    ["اللغة", LANGUAGE_LABEL[booking.language] ?? booking.language],
    ["الأوقات", booking.times],
    ["الموضوع", booking.topic],
    ["وسيلة التواصل", booking.contact],
  ];

  return (
    <li className="flex flex-col gap-4 rounded-[24px] border border-sand bg-paper p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] text-muted">
        <StatusBadge status={booking.status} />
        <span>
          <span dir="ltr" className="font-mono">
            {booking.code}
          </span>{" "}
          · {formatDate(booking.created_at)}
        </span>
      </div>
      <dl className="grid grid-cols-1 gap-x-6 gap-y-2 text-[15px] sm:grid-cols-2">
        {rows.map(([label, value]) => (
          <div key={label} className="flex gap-2">
            <dt className="text-muted">{label}:</dt>
            <dd className="text-teal-ink" dir="auto">
              {value || "—"}
            </dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="flex flex-col gap-1.5 text-[13.5px] text-body">
          الحالة
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-[14px] border border-sand bg-parchment px-4 py-3 text-[15px] text-teal-ink outline-none focus:border-gold-500"
          >
            <option value="new">جديد</option>
            <option value="scheduled">تم تحديد موعد</option>
            <option value="closed">مغلق</option>
          </select>
        </label>
        <label className="flex flex-1 flex-col gap-1.5 text-[13.5px] text-body">
          رسالة للسائل (موعد، رابط الجلسة…) تظهر عبر رمز التذكرة
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            className="resize-y rounded-[14px] border border-sand bg-parchment px-4 py-3 text-[15px] leading-[1.9] text-teal-ink outline-none focus:border-gold-500"
          />
        </label>
      </div>
      {error && <p className="text-[13.5px] text-[#A3402D]">{error}</p>}
      <button
        type="button"
        disabled={busy}
        onClick={save}
        className="self-start rounded-full bg-teal-ink px-5 py-2.5 text-[14px] text-parchment transition-colors enabled:hover:bg-teal-deep disabled:opacity-50"
      >
        احفظ
      </button>
    </li>
  );
}
