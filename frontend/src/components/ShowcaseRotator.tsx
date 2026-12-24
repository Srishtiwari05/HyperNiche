import React, { useEffect, useState } from 'react';
import { ChevronRight, Quote, Sparkles } from 'lucide-react';

export interface ShowcaseSlide {
  image: string;
  tag: string;
  quote: string;
  caption: string;
}

export const SHOWCASE_SLIDES: ShowcaseSlide[] = [
  {
    image: '/images/showcase/studio-shoot.jpg',
    tag: 'Studio Production',
    quote: 'Great brands are built when authentic creators step in front of the lens.',
    caption: 'Full-scale commercial shoots & talent casting',
  },
  {
    image: '/images/showcase/stay-loud.jpg',
    tag: 'Bold Campaigns',
    quote: 'Do not whisper in a crowded feed — partner with voices that command attention.',
    caption: 'High-impact outdoor & lifestyle storytelling',
  },
  {
    image: '/images/showcase/desk-floating.jpg',
    tag: 'Creator Operations',
    quote: 'Outsource the chaos of outreach, briefs, and revisions to one focused workspace.',
    caption: 'Seamless briefs, timelines & direct payouts',
  },
  {
    image: '/images/showcase/crosswalk-fashion.jpg',
    tag: 'Fashion & D2C',
    quote: 'Turn everyday culture into a runway for your products.',
    caption: 'Multi-creator drops & seasonal lookbooks',
  },
  {
    image: '/images/showcase/mobile-stream.jpg',
    tag: 'Short-Form Video',
    quote: 'Attention lives on mobile screens — meet your audience where they scroll.',
    caption: 'Reels, Shorts & interactive product demos',
  },
  {
    image: '/images/showcase/camera-lens.jpg',
    tag: 'Behind the Lens',
    quote: 'Real storytelling outperforms polished ads because audiences trust people.',
    caption: 'Raw creator POV & authentic product reviews',
  },
  {
    image: '/images/showcase/story-cards.jpg',
    tag: 'Community Trust',
    quote: 'One genuine recommendation from the right creator beats a thousand cold impressions.',
    caption: 'Peer-driven discovery across 15+ niches',
  },
  {
    image: '/images/showcase/vertical-reel.jpg',
    tag: 'Creator Economy',
    quote: 'Culture moves fast. Empower creators who already own the moment.',
    caption: 'Culture-first campaigns built for retention',
  },
  {
    image: '/images/showcase/creator-stage.jpg',
    tag: 'Live Events',
    quote: 'From digital launches to live stages — scale your brand presence everywhere.',
    caption: 'Creator summits, panels & brand activations',
  },
  {
    image: '/images/showcase/women-in-tech.jpg',
    tag: 'Tech & Leadership',
    quote: 'Niche authority drives real conversions, not vanity metrics.',
    caption: 'Vetted voices in Tech, SaaS & Education',
  },
  {
    image: '/images/showcase/creator-collage.jpg',
    tag: '15+ Verticals',
    quote: 'Every product has a niche — find the exact creators who speak to yours.',
    caption: 'Fashion, Beauty, Tech, Food, Fitness & more',
  },
];

interface ShowcaseRotatorProps {
  className?: string;
  aspectClass?: string;
  intervalMs?: number;
}

export const ShowcaseRotator: React.FC<ShowcaseRotatorProps> = ({
  className = '',
  aspectClass = 'aspect-[4/3] sm:aspect-[5/4]',
  intervalMs = 4500,
}) => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % SHOWCASE_SLIDES.length);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);

  const current = SHOWCASE_SLIDES[index];

  const handleNext = () => {
    setIndex((prev) => (prev + 1) % SHOWCASE_SLIDES.length);
  };

  return (
    <div
      className={`relative rounded-2xl overflow-hidden border border-[var(--border-primary)] bg-[var(--bg-card)] shadow-md card-motion ${aspectClass} ${className}`}
    >
      <img
        key={current.image}
        src={current.image}
        alt={current.tag}
        className="w-full h-full object-cover hero-photo-motion"
      />

      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/15 pointer-events-none" />

      {/* Top tag + manual next */}
      <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2 z-10">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/55 text-white text-[10px] font-bold uppercase tracking-wider border border-white/20">
          <Sparkles className="w-3 h-3 text-[var(--accent)]" />
          <span>{current.tag}</span>
        </span>

        <button
          type="button"
          onClick={handleNext}
          aria-label="Next showcase photo"
          className="w-7 h-7 rounded-full bg-black/55 text-white border border-white/20 flex items-center justify-center hover:bg-[var(--accent)] cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Bottom rotating quote + progress dots */}
      <div className="absolute bottom-3.5 left-3.5 right-3.5 z-10 space-y-2.5">
        <div key={`quote-${index}`} className="motion-fade-up">
          <div className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-white/75 mb-1">
            <Quote className="w-3 h-3 text-[var(--accent)]" />
            <span>{current.caption}</span>
          </div>
          <p className="text-xs sm:text-sm font-bold text-white leading-snug font-['Archivo']">
            &ldquo;{current.quote}&rdquo;
          </p>
        </div>

        <div className="flex items-center gap-1 pt-0.5">
          {SHOWCASE_SLIDES.map((slide, i) => (
            <button
              key={slide.image}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show ${slide.tag}`}
              className={`h-1 rounded-full cursor-pointer transition-all ${
                i === index ? 'w-5 bg-[var(--accent)]' : 'w-1.5 bg-white/40 hover:bg-white/70'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
