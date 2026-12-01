import { Fragment } from "react";

/**
 * Running text that may quote a few words of the Qur'an between ﴿ ﴾. Those
 * words are set in the Qur'anic typeface, which carries every Uthmani mark;
 * the reading font does not.
 */
export function Rich({ text }: { text: string }) {
  const parts = text.split(/(﴿[^﴾]*﴾)/g);
  if (parts.length === 1) return text;
  return parts.map((part, i) =>
    part.startsWith("﴿") ? (
      <span key={i} className="font-quran text-[1.14em] leading-none">
        {part}
      </span>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}
