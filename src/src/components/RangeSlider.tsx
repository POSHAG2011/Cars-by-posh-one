import { useId } from 'react';

interface RangeSliderProps {
  label: string;
  min: number;
  max: number;
  step?: number;
  value: [number, number];
  onChange: (next: [number, number]) => void;
  formatValue: (val: number) => string;
}

export function RangeSlider({
  label,
  min,
  max,
  step = 1,
  value,
  onChange,
  formatValue,
}: RangeSliderProps) {
  const id = useId();
  const [low, high] = value;
  const span = max - min || 1;
  const leftPct = ((low - min) / span) * 100;
  const rightPct = 100 - ((high - min) / span) * 100;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2 text-xs font-mono-num">
        <span className="text-[#F4F4F0]">{formatValue(low)}</span>
        <span className="text-[#5CFF3A]">—</span>
        <span className="text-[#F4F4F0]">{formatValue(high)}</span>
      </div>

      <div className="relative flex h-6 items-center">
        <div className="h-1 w-full bg-white/[0.14]" />
        <div
          className="absolute h-1 bg-[#5CFF3A]"
          style={{ left: `${leftPct}%`, right: `${rightPct}%` }}
        />

        <input
          id={`${id}-min`}
          type="range"
          min={min}
          max={max}
          step={step}
          value={low}
          aria-label={`${label} minimum`}
          onChange={(e) => {
            const nextLow = Math.min(Number(e.target.value), high);
            onChange([nextLow, high]);
          }}
          className="apex-range absolute inset-0 w-full h-6 z-10"
        />

        <input
          id={`${id}-max`}
          type="range"
          min={min}
          max={max}
          step={step}
          value={high}
          aria-label={`${label} maximum`}
          onChange={(e) => {
            const nextHigh = Math.max(Number(e.target.value), low);
            onChange([low, nextHigh]);
          }}
          className="apex-range absolute inset-0 w-full h-6 z-20"
        />
      </div>
    </div>
  );
}
