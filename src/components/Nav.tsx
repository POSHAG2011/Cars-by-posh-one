import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCompare } from '../context/CompareContext';
import { SITE } from '../lib/site';
import { BrandSwitcher } from './BrandSwitcher';

function PoshLogoMark() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <polygon points="9,3 14,3 7,21 2,21" fill="#5CFF3A" />
      <polygon points="16,3 22,3 15,21 9,21" fill="#5CFF3A" fillOpacity="0.45" />
    </svg>
  );
}

export function Nav() {
  const { selectedCars } = useCompare();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  return (
    <>
      <header
        className={`sticky top-0 z-40 border-b transition-colors duration-200 backdrop-blur-xl ${
          scrolled
            ? 'border-white/[0.12] bg-[#08090B]/92'
            : 'border-white/[0.08] bg-[#08090B]/70'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Left: Slanted green mark + POSH GARAGE */}
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="inline-flex items-center gap-2.5 font-display text-2xl uppercase tracking-[0.04em] text-[#F4F4F0] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5CFF3A]"
          >
            <PoshLogoMark />
          <span>
            {SITE.nameLead} <span className="text-[#5CFF3A]">{SITE.nameAccent}</span>
          </span>
        </Link>

        {/* Right: Compare button (desktop & mobile) + Brand Switcher (desktop) + mobile toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            to="/compare"
            onClick={() => setMobileOpen(false)}
            className="btn-secondary inline-flex items-center gap-2 rounded-[2px] !border-[#5CFF3A]/60 px-3.5 py-2 text-[11px] whitespace-nowrap"
          >
            <span>Compare</span>
            {selectedCars.length > 0 && (
              <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-[1px] bg-[#5CFF3A] px-1 font-mono-num text-[10px] font-bold text-[#08090B]">
                {selectedCars.length}
              </span>
            )}
          </Link>

          <div className="hidden md:block">
            <BrandSwitcher />
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-white/15 bg-[#0D0E11] text-[#F4F4F0] transition-colors hover:border-[#5CFF3A] md:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
        </div>
      </header>

      {/* Mobile Drawer: BrandSwitcher only */}
      {mobileOpen && (
        <div className="fixed inset-x-0 top-16 bottom-0 z-50 overflow-y-auto border-t border-white/[0.08] bg-[#08090B] px-6 py-8 md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-5">
            <BrandSwitcher onAfterSelect={() => setMobileOpen(false)} />
          </nav>
        </div>
      )}
    </>
  );
}
