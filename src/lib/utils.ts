import type { CSSProperties } from "react";

export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

/** Long, soft deceleration used for most entrances. */
export const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];
/** Symmetric ease for curtains and line drawing. */
export const EASE_IN_OUT: [number, number, number, number] = [0.76, 0, 0.24, 1];

/** Sets the --d custom property that CSS entrances (rise-in, data-reveal) use as their delay. */
export function delay(seconds: number) {
  return { "--d": `${seconds}s` } as CSSProperties;
}

/**
 * A verse between ornate brackets. The spaces inside are non-breaking, so a closing
 * bracket or a verse number never wraps onto a line of its own.
 */
export function ornate(text: string) {
  return `﴿ ${text} ﴾`;
}
