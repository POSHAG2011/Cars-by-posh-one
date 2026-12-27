import { useCountUp } from '../hooks/useCountUp';
import { useInView } from '../hooks/useInView';
import type { SiteStats } from '../lib/stats';

interface StatStripProps {
  stats: SiteStats;
}

export function StatStrip({ stats }: StatStripProps) {
  const { ref, inView } = useInView<HTMLElement>({ threshold: 0.2 });

  const brandCount = useCountUp(stats.brandCount, inView);
  const modelCount = useCountUp(stats.modelCount, inView);

  return (
    <section
      ref={ref}
      aria-label="Site key statistics"
      className="border-b border-white/[0.08] bg-[#0D0E11]"
    >
      <div className="mx-auto grid max-w-3xl grid-cols-2 divide-x divide-white/[0.08]">
        <div className="px-5 py-8 text-center sm:px-6 lg:px-8">
          <p className="font-display text-5xl leading-none tracking-[0.02em] text-[#F4F4F0] sm:text-6xl lg:text-7xl">
            {brandCount}
          </p>
          <p className="mt-2.5 font-mono-num text-[10px] uppercase tracking-[0.22em] text-[#5CFF3A]">
            Brands
          </p>
        </div>

        <div className="px-5 py-8 text-center sm:px-6 lg:px-8">
          <p className="font-display text-5xl leading-none tracking-[0.02em] text-[#F4F4F0] sm:text-6xl lg:text-7xl">
            {modelCount}
          </p>
          <p className="mt-2.5 font-mono-num text-[10px] uppercase tracking-[0.22em] text-[#5CFF3A]">
            Models
          </p>
        </div>
      </div>
    </section>
  );
}
