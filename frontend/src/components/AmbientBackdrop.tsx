import React, { useEffect, useState } from 'react';
import { SHOWCASE_SLIDES } from './ShowcaseRotator';

export const AmbientBackdrop: React.FC = () => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % SHOWCASE_SLIDES.length);
    }, 6000);
    return () => window.clearInterval(id);
  }, []);

  const current = SHOWCASE_SLIDES[index];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Subtle rotating commercial photo washed & blurred into page background */}
      <img
        key={current.image}
        src={current.image}
        alt=""
        className="w-full h-full object-cover scale-110 blur-3xl opacity-[0.08] dark:opacity-[0.11] ambient-fade"
      />

      {/* Smooth edge fade into theme background */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 35%, transparent 15%, var(--bg-primary) 85%)',
        }}
      />

      {/* Soft blurred ambient accent orbs */}
      <div className="absolute -top-28 -right-24 w-[28rem] h-[28rem] rounded-full bg-[var(--accent)]/10 blur-3xl" />
      <div className="absolute -bottom-32 -left-24 w-[26rem] h-[26rem] rounded-full bg-[var(--accent-soft)]/40 dark:bg-[var(--accent)]/10 blur-3xl" />
    </div>
  );
};
