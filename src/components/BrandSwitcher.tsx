import { Check, ChevronDown } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useFilters } from '../context/FilterContext';
import { ALL_CARS } from '../data';
import { BRANDS, getBrandMeta } from '../data/brands';
import { computeBrandSummaries } from '../lib/stats';
import type { BrandId } from '../types/car';

export function BrandSwitcher({ onAfterSelect }: { onAfterSelect?: () => void }) {
  const { globalBrand, setGlobalBrand } = useFilters();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();

  const summaries = computeBrandSummaries(ALL_CARS);
  const activeLabel = globalBrand === 'all' ? 'All Brands' : getBrandMeta(globalBrand).shortName;

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleSelect = (brand: BrandId | 'all') => {
    setGlobalBrand(brand);
    setOpen(false);
    if (location.pathname !== '/lineup') {
      navigate('/lineup');
    }
    onAfterSelect?.();
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label="Filter by brand"
        className="inline-flex items-center gap-2 rounded-[2px] border border-white/[0.14] bg-[#0D0E11] px-3 py-1.5 font-mono-num text-[11px] uppercase tracking-[0.14em] text-[#F4F4F0] transition-colors duration-150 hover:border-[#5CFF3A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5CFF3A] whitespace-nowrap shrink-0 cursor-pointer"
      >
        <span className="text-[#5CFF3A]">Brand:</span>
        <span className="font-semibold text-[#5CFF3A]">{activeLabel}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-[#F4F4F0] transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Select brand"
          className="absolute right-0 mt-2 w-64 rounded-[2px] border border-white/[0.16] bg-[#0D0E11] py-1.5 shadow-2xl z-50"
        >
          <button
            type="button"
            role="option"
            aria-selected={globalBrand === 'all'}
            onClick={() => handleSelect('all')}
            className={`flex w-full items-center justify-between px-3.5 py-2 text-left font-mono-num text-xs transition-colors cursor-pointer ${
              globalBrand === 'all'
                ? 'bg-[#5CFF3A]/10 text-[#5CFF3A] font-semibold'
                : 'text-[#F4F4F0] hover:bg-white/[0.04]'
            }`}
          >
            <span className="flex items-center gap-2">
              {globalBrand === 'all' && <Check className="h-3.5 w-3.5 text-[#5CFF3A]" />}
              <span>All Brands</span>
            </span>
            <span className="text-[11px] text-[#F4F4F0]">{ALL_CARS.length}</span>
          </button>

          <div className="my-1 border-t border-white/[0.08]" />

          {BRANDS.map((brand) => {
            const active = globalBrand === brand.id;
            const count = summaries[brand.id]?.count ?? 0;
            return (
              <button
                key={brand.id}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => handleSelect(brand.id)}
                className={`flex w-full items-center justify-between px-3.5 py-2 text-left font-mono-num text-xs transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#5CFF3A]/10 text-[#5CFF3A] font-semibold'
                    : 'text-[#F4F4F0] hover:bg-white/[0.04]'
                }`}
              >
                <span className="flex items-center gap-2">
                  {active && <Check className="h-3.5 w-3.5 text-[#5CFF3A]" />}
                  <span>{brand.name}</span>
                </span>
                <span className="text-[11px] text-[#F4F4F0]">{count}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
