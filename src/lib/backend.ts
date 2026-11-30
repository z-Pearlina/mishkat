"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Public Supabase settings. The publishable key is designed to be public: every
 * table is locked by row-level security, and visitors can only call the narrow
 * functions defined in supabase/migrations. Environment variables override the
 * defaults (for example to point a local copy at another project).
 */
const DEFAULT_SUPABASE_URL = "https://hcwfzhtadkurcapiixij.supabase.co";
const DEFAULT_PUBLISHABLE_KEY = "sb_publishable_Y8UxnDDCtW_7qMLZtlg18w_Fzac7sAp";

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || DEFAULT_SUPABASE_URL;
export const SUPABASE_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || DEFAULT_PUBLISHABLE_KEY;

export const backendReady = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
export const ASSISTANT_URL = backendReady ? `${SUPABASE_URL}/functions/v1/assistant` : "";

let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
  if (!backendReady) return null;
  client ??= createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: true, storageKey: "mishkat-admin-session" },
  });
  return client;
}

export type TicketKind = "question" | "booking";

export type TicketStatus = {
  kind: TicketKind;
  status: string;
  created_at: string;
  body?: string;
  answer?: string | null;
  answered_at?: string | null;
  mentor_kind?: string;
  admin_note?: string | null;
};

export const TOPICS = [
  { id: "reason", label: "العقل والوجود" },
  { id: "science", label: "العلم والإيمان" },
  { id: "values", label: "القيم والتشريع" },
  { id: "pain", label: "الألم والتجربة الشخصية" },
  { id: "other", label: "موضوع آخر" },
] as const;

export const MENTOR_KINDS = [
  { id: "scholar", label: "العقيدة وفلسفة الدين", desc: "لأسئلة الوجود والنصوص والأحكام." },
  { id: "science", label: "العلوم والإيمان", desc: "للتطور والكون وعلاقة العلم بالدين." },
  { id: "counselor", label: "الإرشاد النفسي والروحي", desc: "حين يكون الألم أو الضغط هو السؤال." },
] as const;

export const STATUS_LABELS: Record<string, string> = {
  new: "وصل، بانتظار المراجعة",
  answered: "تمت الإجابة",
  scheduled: "تم تحديد موعد",
  closed: "مغلق",
};
