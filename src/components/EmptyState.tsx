import { RotateCcw } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  onReset?: () => void;
  resetLabel?: string;
}

export function EmptyState({
  title,
  description,
  onReset,
  resetLabel = 'Clear all filters',
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[2px] border border-white/[0.08] bg-[#0C0D10] px-6 py-16 text-center">
      <p className="font-mono-num text-[11px] uppercase tracking-[0.24em] text-[#FF4A0A]">
        No Matching Vehicles
      </p>
      <h3 className="mt-2 font-display text-3xl uppercase tracking-[0.02em] text-[#F4F4F0]">
        {title}
      </h3>
      <p className="mt-2 max-w-md text-sm text-[#F4F4F0]">{description}</p>
      {onReset && (
        <button
          type="button"
          onClick={onReset}
          className="btn-secondary mt-6 inline-flex items-center gap-2 rounded-[2px] px-4 py-2.5 text-xs cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {resetLabel}
        </button>
      )}
    </div>
  );
}
