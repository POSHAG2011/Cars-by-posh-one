import { Lightbulb } from 'lucide-react';
import type { Car } from '../types/car';

interface HeadlightBlockProps {
  car: Car;
}

export function HeadlightBlock({ car }: HeadlightBlockProps) {
  const { headlights } = car;

  return (
    <section
      aria-labelledby="headlight-design-heading"
      className="rounded-[2px] border border-white/[0.12] border-l-4 border-l-[#5CFF3A] bg-[#0D0E11] p-6 sm:p-8 lg:p-10"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
        <div>
          <p className="font-mono-num text-[10px] uppercase tracking-[0.24em] text-[#5CFF3A]">
            Lighting Signature · Primary Identity Spec
          </p>
          <h2
            id="headlight-design-heading"
            className="mt-2 inline-flex items-center gap-3 font-display text-3xl uppercase tracking-[0.03em] text-[#F4F4F0] sm:text-4xl"
          >
            <Lightbulb className="h-6 w-6 shrink-0 text-[#5CFF3A]" aria-hidden="true" />
            <span>Headlight Design</span>
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          {headlights.technology.map((tech) => (
            <span
              key={tech}
              className="rounded-[2px] border border-[#5CFF3A]/45 bg-[#5CFF3A]/10 px-3 py-1 font-mono-num text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5CFF3A]"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>

      {/* Large pull-quote signature */}
      <blockquote className="mt-6 font-display text-2xl uppercase tracking-[0.02em] text-[#F4F4F0] sm:text-4xl leading-[0.98]">
        “{headlights.signature}”
      </blockquote>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-6">
          <div className="border-t border-white/[0.08] pt-4">
            <dt className="font-mono-num text-[10px] uppercase tracking-[0.2em] text-[#5CFF3A]">
              Housing Geometry
            </dt>
            <dd className="mt-1.5 text-sm leading-relaxed text-[#F4F4F0]">
              {headlights.housingGeometry}
            </dd>
          </div>

          <div className="border-t border-white/[0.08] pt-4">
            <dt className="font-mono-num text-[10px] uppercase tracking-[0.2em] text-[#5CFF3A]">
              DRL Signature
            </dt>
            <dd className="mt-1.5 text-sm leading-relaxed text-[#F4F4F0]">
              {headlights.drlSignature}
            </dd>
          </div>

          <div className="border-t border-white/[0.08] pt-4">
            <dt className="font-mono-num text-[10px] uppercase tracking-[0.2em] text-[#5CFF3A]">
              Design Note
            </dt>
            <dd className="mt-1.5 text-sm leading-relaxed text-[#F4F4F0]">
              {headlights.designNote}
            </dd>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="h-full rounded-[2px] border border-white/[0.08] bg-[#08090B]/70 p-5 sm:p-6">
            <h3 className="font-mono-num text-[10px] uppercase tracking-[0.2em] text-[#5CFF3A]">
              Key Optical &amp; Structural Highlights
            </h3>
            <ul className="mt-4 space-y-3">
              {headlights.highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-sm leading-relaxed text-[#F4F4F0]"
                >
                  <span
                    className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#5CFF3A]"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
