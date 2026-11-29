import type { ReactNode } from "react";

type Star8Props = {
  size?: number;
  className?: string;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  children?: ReactNode;
};

/**
 * The eight-pointed star (khatam): two overlapping squares, one turned 45°.
 * Drawn on a 48×48 grid so a number can sit in the middle.
 */
export function Star8({
  size = 48,
  className,
  fill = "none",
  stroke = "currentColor",
  strokeWidth = 1,
  children,
}: Star8Props) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 48 48"
      className={className}
    >
      <path
        d="M11 11H37V37H11Z M24 5.6L42.4 24L24 42.4L5.6 24Z"
        fill={fill}
        stroke={stroke}
        strokeWidth={strokeWidth}
        vectorEffect="non-scaling-stroke"
      />
      {children}
    </svg>
  );
}
