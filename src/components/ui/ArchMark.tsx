/** The Mishkat mark: a pointed niche holding a single light. */
export function ArchMark({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 30 38" className={className}>
      <path
        d="M2 37V18C2 10.5 8 5 15 1.5C22 5 28 10.5 28 18V37"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <circle cx="15" cy="21" r="4.5" fill="currentColor" />
    </svg>
  );
}
