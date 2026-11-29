type Star = { x: string; y: string; r: string; duration: string; delay: string };

/** Fixed-seed positions, so the sky is identical on the server and the client. */
const STARS: Star[] = (() => {
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  return Array.from({ length: 74 }, () => ({
    x: (rand() * 1440).toFixed(1),
    y: (rand() * 900).toFixed(1),
    r: (rand() * 1.15 + 0.35).toFixed(2),
    duration: (rand() * 5 + 3).toFixed(2),
    delay: (rand() * 5).toFixed(2),
  }));
})();

export function StarField({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
      <g fill="#F6E7C1">
        {STARS.map((s, i) => (
          <circle
            key={i}
            cx={s.x}
            cy={s.y}
            r={s.r}
            className="animate-twinkle"
            style={{ animationDuration: `${s.duration}s`, animationDelay: `${s.delay}s` }}
          />
        ))}
      </g>
    </svg>
  );
}
