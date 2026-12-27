import { X } from 'lucide-react';
import { useEffect } from 'react';
import { FilterControls } from './FilterSidebar';

interface FilterDrawerProps {
  open: boolean;
  onClose: () => void;
  resultCount: number;
}

export function FilterDrawer({ open, onClose, resultCount }: FilterDrawerProps) {
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && open) onClose();
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex lg:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Lineup filters drawer"
    >
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 flex h-full w-full max-w-sm flex-col border-r border-white/[0.14] bg-[#08090B]">
        <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
          <span className="font-mono-num text-[11px] uppercase tracking-[0.22em] text-[#F4F4F0]">
            Filter Lineup ({resultCount})
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close filters"
            className="inline-flex h-9 w-9 items-center justify-center rounded-[2px] border border-white/[0.14] bg-[#0D0E11] text-[#F4F4F0] hover:border-[#5CFF3A] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          <FilterControls />
        </div>

        <div className="border-t border-white/[0.08] bg-[#0C0D10] p-4">
          <button
            type="button"
            onClick={onClose}
            className="btn-primary w-full rounded-[2px] py-3 text-xs cursor-pointer"
          >
            Show {resultCount} {resultCount === 1 ? 'car' : 'cars'}
          </button>
        </div>
      </div>
    </div>
  );
}
