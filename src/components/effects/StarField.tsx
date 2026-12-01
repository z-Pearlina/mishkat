type Star = { x: string; y: string; r: number; base: string };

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
    r: rand() * 1.15 + 0.35,
    base: (rand() * 0.45 + 0.2).toFixed(2),
  }));
})();

// The brighter stars twinkle, in two groups that breathe out of step. Each group
// fades as a whole layer, which the graphics card does on its own: animating
// stars one by one would repaint the whole sky on every frame.
const LAYER_A = STARS.filter((s, i) => s.r > 0.9 && i % 2 === 0);
const LAYER_B = STARS.filter((s, i) => s.r > 0.9 && i % 2 === 1);

function Sky({ stars, className, opacity }: { stars: Star[]; className?: string; opacity?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMid slice"
    >
      <g fill="#F6E7C1">
        {stars.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.r.toFixed(2)} opacity={opacity ? s.base : undefined} />
        ))}
      </g>
    </svg>
  );
}

export function StarField({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={className}>
      <Sky stars={STARS} opacity className="absolute inset-0 h-full w-full" />
      <Sky stars={LAYER_A} className="animate-twinkle-layer absolute inset-0 h-full w-full" />
      <Sky
        stars={LAYER_B}
        className="star-layer-b animate-twinkle-layer absolute inset-0 h-full w-full [animation-delay:-3.5s] [animation-duration:8.5s]"
      />
    </div>
  );
}
