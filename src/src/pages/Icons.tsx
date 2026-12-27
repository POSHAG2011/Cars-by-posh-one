import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CarImage } from '../components/CarImage';
import { Reveal } from '../components/ui/Reveal';
import { SectionHeading } from '../components/ui/SectionHeading';
import { ICON_FAMILIES } from '../data';
import { BRANDS, getBrandMeta } from '../data/brands';
import { formatThinNumber, known } from '../lib/units';

export function Icons() {
  const familiesByBrand = BRANDS.map((brand) => ({
    brand,
    families: ICON_FAMILIES.filter((f) => f.brand === brand.id),
  })).filter((group) => group.families.length > 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-white/[0.08] pb-8">
        <SectionHeading
          as="h1"
          kicker="Evolution Lineages · 2001 — 2026"
          lead="Icons /"
          accentWord="Generations"
          accentColor="green"
        />
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#F4F4F0]">
          Every multi-generation model family in the collection, tracking horsepower escalation,
          gearbox shifts, and lighting evolution from launch to latest iteration.
        </p>
      </div>

      <div className="mt-12 space-y-14">
        {familiesByBrand.map(({ brand, families }) => (
          <section key={brand.id}>
            <h2 className="font-mono-num text-[11px] uppercase tracking-[0.24em] text-[#5CFF3A]">
              {brand.name}
            </h2>

            <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2">
              {families.map((family, idx) => {
                const newest = family.cars[family.cars.length - 1];
                const oldest = family.cars[0];
                const peakHp = Math.max(...family.cars.map((c) => c.output.hp));
                const brandMeta = getBrandMeta(family.brand);

                return (
                  <Reveal key={family.familyId} delay={idx * 50}>
                    <Link
                      to={`/icons/${family.familyId}`}
                      className="group flex h-full flex-col overflow-hidden rounded-[2px] border border-white/[0.08] bg-[#0C0D10] transition-all duration-300 hover:border-[#5CFF3A]/70 hover:shadow-[0_0_28px_rgba(92,255,58,0.08)]"
                    >
                      <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#0D0E11]">
                        <CarImage
                          car={newest}
                          variant="card"
                          className="h-full w-full"
                        />
                        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-28 bg-gradient-to-t from-[#0C0D10] via-[#0C0D10]/85 to-transparent" />
                        <span className="absolute top-3 left-3 z-10 rounded-[2px] border border-[#5CFF3A]/40 bg-[#08090B]/88 px-2.5 py-0.5 font-mono-num text-[10px] font-semibold uppercase tracking-[0.16em] text-[#5CFF3A]">
                          {family.cars.length} Generations
                        </span>
                        <div className="absolute inset-x-5 bottom-4 z-10 flex items-end justify-between gap-4">
                          <div>
                            <p className="font-mono-num text-[10px] uppercase tracking-[0.2em] text-[#5CFF3A]">
                              {brandMeta.shortName} · {oldest.launchYear} — {newest.launchYear}
                            </p>
                            <h3 className="mt-1 font-display text-3xl uppercase leading-[0.94] tracking-[0.02em] text-[#F4F4F0] transition-colors group-hover:text-[#5CFF3A]">
                              {family.familyLabel}
                            </h3>
                          </div>
                          <ArrowRight className="h-5 w-5 shrink-0 text-[#F4F4F0] transition-all duration-200 group-hover:translate-x-1 group-hover:text-[#5CFF3A]" />
                        </div>
                      </div>

                      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] px-5 py-4 font-mono-num text-xs">
                        <span className="text-[#F4F4F0]">
                          {family.cars.map((c) => c.generationCode ?? c.generation).join(' → ')}
                        </span>
                        <span className="font-semibold text-[#F4F4F0]">
                          Peak {formatThinNumber(known(peakHp))} hp
                        </span>
                      </div>
                    </Link>
                  </Reveal>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
