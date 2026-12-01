import { cn } from "@/lib/utils";

type ConstellationProps = {
  /** One entry per station, in reading order: true once it has been read. */
  lit: boolean[];
  /** Index of the station to point out (the one being read, or the next one). */
  current?: number;
  className?: string;
  /** Night background (gold on dark) or day (gold on paper). */
  tone?: "night" | "day";
};

const STEP = 46;
const PAD = 14;

/**
 * A path drawn as a small constellation: one eight-pointed star per station,
 * joined by a thread. Stars light up as stations are read, starting from the
 * right, the way Arabic is read.
 */
export function Constellation({ lit, current, className, tone = "day" }: ConstellationProps) {
  const width = PAD * 2 + STEP * (lit.length - 1);
  const height = 44;
  const point = (i: number) => ({ x: width - PAD - i * STEP, y: i % 2 === 0 ? 27 : 15 });
  const dim = tone === "night" ? "rgba(226,196,135,0.28)" : "rgba(126,91,28,0.28)";

  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      className={cn("overflow-visible", className)}
    >
      {lit.slice(1).map((on, i) => {
        const a = point(i);
        const b = point(i + 1);
        return (
          <line
            key={`l${i}`}
            x1={a.x}
            y1={a.y}
            x2={b.x}
            y2={b.y}
            stroke={on && lit[i] ? "#C9A45E" : dim}
            strokeWidth={1}
            strokeDasharray={on && lit[i] ? undefined : "2 4"}
          />
        );
      })}
      {lit.map((on, i) => {
        const { x, y } = point(i);
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            {i === current && (
              <circle r={11} fill="none" stroke="#C9A45E" strokeOpacity={0.55} strokeWidth={1} />
            )}
            <path
              d="M-5.2 -5.2H5.2V5.2H-5.2Z M0 -7.4L7.4 0L0 7.4L-7.4 0Z"
              fill={on ? "#E2C487" : tone === "night" ? "#0A1A1F" : "#FFFCF6"}
              stroke={on ? "#C9A45E" : dim}
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
            />
          </g>
        );
      })}
    </svg>
  );
}
