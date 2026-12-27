import { Link } from 'react-router-dom';
import { ALL_CARS } from '../data';
import { BRANDS } from '../data/brands';
import { SITE } from '../lib/site';

export function Footer() {
  return (
    <footer className="border-t border-white/[0.08] bg-[#08090B] py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link
              to="/"
              className="inline-flex items-baseline gap-2 font-display text-2xl uppercase tracking-[0.04em] text-[#F4F4F0]"
            >
              <span>
                {SITE.nameLead} <span className="text-[#5CFF3A]">{SITE.nameAccent}</span>
              </span>
            </Link>
            <p className="mt-3 max-w-sm text-xs leading-relaxed text-[#F4F4F0]">
              Unofficial fan site by Posh. Specifications for {ALL_CARS.length} performance cars
              from {BRANDS.length} brands, for reference only.
            </p>
          </div>

          <div className="md:col-span-4 space-y-6">
            <div>
              <h2 className="font-mono-num text-[10px] uppercase tracking-[0.24em] text-[#5CFF3A]">
                Explore
              </h2>
              <ul className="mt-3 space-y-2 text-xs">
                <li>
                  <Link
                    to="/lineup"
                    className="text-[#F4F4F0] hover:text-[#5CFF3A] transition-colors"
                  >
                    Lineup
                  </Link>
                </li>
                <li>
                  <Link
                    to="/icons"
                    className="text-[#F4F4F0] hover:text-[#5CFF3A] transition-colors"
                  >
                    Icons / Generations
                  </Link>
                </li>
                <li>
                  <Link
                    to="/compare"
                    className="text-[#F4F4F0] hover:text-[#5CFF3A] transition-colors"
                  >
                    Compare
                  </Link>
                </li>
                <li>
                  <Link
                    to="/manifest"
                    className="text-[#F4F4F0] hover:text-[#5CFF3A] transition-colors"
                  >
                    Image checklist
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="font-mono-num text-[10px] uppercase tracking-[0.24em] text-[#5CFF3A]">
                Brands
              </h2>
              <p className="mt-2 font-mono-num text-[11px] leading-relaxed text-[#F4F4F0]">
                2001 — 2026 · {BRANDS.length} Brands
                <br />
                {BRANDS.map((b) => b.shortName).join(' · ')}
              </p>
            </div>
          </div>

          <div className="md:col-span-3 md:text-right">
            <p className="text-[11px] leading-relaxed text-[#F4F4F0]">
              Unofficial fan site. Not affiliated with {BRANDS.map((b) => b.name).join(', ')}.
              Specifications are approximate and for reference only.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
