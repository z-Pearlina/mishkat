export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

/** Long, soft deceleration used for most entrances. */
export const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];
/** Symmetric ease for curtains and line drawing. */
export const EASE_IN_OUT: [number, number, number, number] = [0.76, 0, 0.24, 1];
