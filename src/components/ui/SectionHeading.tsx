import type { ReactNode } from 'react';

interface SectionHeadingProps {
  kicker: string;
  lead: string;
  accentWord?: string;
  accentColor?: 'green' | 'orange';
  action?: ReactNode;
  as?: 'h1' | 'h2';
}

export function SectionHeading({
  kicker,
  lead,
  accentWord,
  accentColor = 'green',
  action,
  as = 'h2',
}: SectionHeadingProps) {
  const Tag = as;
  const accentClass = accentColor === 'orange' ? 'text-[#FF4A0A]' : 'text-[#5CFF3A]';

  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="font-mono-num text-[11px] uppercase tracking-[0.26em] text-[#5CFF3A]">
          {kicker}
        </p>
        <Tag className="mt-2 font-display text-5xl uppercase leading-[0.88] tracking-[0.02em] text-[#F4F4F0] sm:text-6xl lg:text-7xl">
          {lead}
          {accentWord ? (
            <>
              {' '}
              <span className={accentClass}>{accentWord}</span>
            </>
          ) : null}
        </Tag>
      </div>
      {action ? <div className="max-w-full sm:shrink-0">{action}</div> : null}
    </div>
  );
}
