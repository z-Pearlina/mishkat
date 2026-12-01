"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import type { PathId } from "./paths";

/**
 * Everything personal stays on this device (localStorage). Nothing here is
 * ever sent to a server: quiz answers, reading progress, journal notes and
 * the ticket codes a visitor chose to keep.
 */

const PREFIX = "mishkat:";
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (!e.key || e.key.startsWith(PREFIX)) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(PREFIX + key);
  } catch {
    return null;
  }
}

function write(key: string, value: unknown) {
  try {
    if (value === undefined || value === null) window.localStorage.removeItem(PREFIX + key);
    else window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    /* storage can be unavailable (private mode, full quota) */
  }
  emit();
}

function useStored<T>(key: string, fallback: T): [T, (value: T | null) => void] {
  const raw = useSyncExternalStore(
    subscribe,
    () => read(key),
    () => null,
  );
  const value = useMemo(() => {
    if (!raw) return fallback;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  }, [raw, fallback]);
  const set = useCallback((next: T | null) => write(key, next), [key]);
  return [value, set];
}

/* ---------- Quiz result ---------- */

export type LearningMode = "read" | "chat" | "human";

export type QuizResult = {
  path: PathId;
  second: PathId | null;
  mode: LearningMode;
  support: boolean;
  at: string;
};

export function useQuizResult() {
  return useStored<QuizResult | null>("quiz", null);
}

/* ---------- Reading progress ---------- */

type Progress = Partial<Record<PathId, string[]>>;
const EMPTY_PROGRESS: Progress = {};

export function useProgress() {
  const [progress, setProgress] = useStored<Progress>("progress", EMPTY_PROGRESS);

  const isDone = useCallback(
    (path: PathId, slug: string) => (progress[path] ?? []).includes(slug),
    [progress],
  );

  const toggle = useCallback(
    (path: PathId, slug: string) => {
      const current = progress[path] ?? [];
      const next = current.includes(slug) ? current.filter((s) => s !== slug) : [...current, slug];
      setProgress({ ...progress, [path]: next });
    },
    [progress, setProgress],
  );

  const countDone = useCallback((path: PathId) => (progress[path] ?? []).length, [progress]);

  return { isDone, toggle, countDone };
}

/* ---------- Private journal (one note per station) ---------- */

type Journal = Record<string, string>;
const EMPTY_JOURNAL: Journal = {};

export function useJournal(entryKey: string) {
  const [journal, setJournal] = useStored<Journal>("journal", EMPTY_JOURNAL);
  const note = journal[entryKey] ?? "";
  const save = useCallback(
    (text: string) => {
      const next = { ...journal };
      if (text.trim()) next[entryKey] = text;
      else delete next[entryKey];
      setJournal(next);
    },
    [journal, entryKey, setJournal],
  );
  return [note, save] as const;
}

/* ---------- Ticket codes kept on this device ---------- */

export type SavedTicket = { code: string; kind: "question" | "booking"; at: string };
const EMPTY_TICKETS: SavedTicket[] = [];

export function useSavedTickets() {
  const [tickets, setTickets] = useStored<SavedTicket[]>("tickets", EMPTY_TICKETS);
  const add = useCallback(
    (ticket: SavedTicket) => {
      if (tickets.some((t) => t.code === ticket.code)) return;
      setTickets([ticket, ...tickets].slice(0, 20));
    },
    [tickets, setTickets],
  );
  const remove = useCallback(
    (code: string) => setTickets(tickets.filter((t) => t.code !== code)),
    [tickets, setTickets],
  );
  return { tickets, add, remove };
}

/* ---------- Library: where each book was left, and the reader's settings ---------- */

export type ReadingPlace = { chapter: number; chapters: number; ratio: number; at: number };
type Places = Record<string, ReadingPlace>;
const NO_PLACES: Places = {};

export function useReadingPlaces() {
  const [places] = useStored<Places>("reading", NO_PLACES);
  const save = useCallback((book: string, place: ReadingPlace) => {
    let current: Places = {};
    try {
      current = JSON.parse(read("reading") ?? "{}") as Places;
    } catch {
      /* a damaged entry is replaced */
    }
    write("reading", { ...current, [book]: place });
  }, []);
  return { places, save };
}

/** How far into a book a place is, from 0 to 1. */
export const bookShare = (p: ReadingPlace) => Math.min(1, (p.chapter - 1 + p.ratio) / Math.max(1, p.chapters));

export type ReaderPrefs = { size: number; font: "naskh" | "sans"; theme: "paper" | "night" };
export const DEFAULT_READER: ReaderPrefs = { size: 1, font: "naskh", theme: "paper" };

export function useReaderPrefs() {
  return useStored<ReaderPrefs>("reader", DEFAULT_READER);
}

/** Wipes everything Mishkat stored on this device. */
export function clearLocalData() {
  ["quiz", "progress", "journal", "tickets", "reading", "reader"].forEach((key) => write(key, null));
}
