const PARTICLES = [
  { top: '12%', left: '8%', size: 4, delay: '0s', duration: '6.5s' },
  { top: '24%', left: '88%', size: 6, delay: '1.1s', duration: '7.5s' },
  { top: '42%', left: '16%', size: 3, delay: '2.2s', duration: '5.8s' },
  { top: '64%', left: '92%', size: 5, delay: '0.6s', duration: '7.2s' },
  { top: '78%', left: '11%', size: 4, delay: '1.8s', duration: '6.2s' },
  { top: '18%', left: '52%', size: 3, delay: '2.9s', duration: '8s' },
  { top: '86%', left: '74%', size: 5, delay: '0.9s', duration: '6.8s' },
  { top: '52%', left: '64%', size: 3, delay: '1.6s', duration: '7.4s' },
];

export function ParticleField() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {PARTICLES.map((p, idx) => (
        <span
          key={idx}
          className="animate-particle absolute rounded-full bg-cyan-400/50 dark:bg-cyan-300/60"
          style={{
            top: p.top,
            left: p.left,
            width: `${p.size}px`,
            height: `${p.size}px`,
            animationDelay: p.delay,
            animationDuration: p.duration,
            boxShadow: '0 0 12px rgba(34, 211, 238, 0.7)',
          }}
        />
      ))}
    </div>
  );
}
