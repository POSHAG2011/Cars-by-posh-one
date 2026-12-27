import { ArrowDownWideNarrow, ArrowUpNarrowWide } from 'lucide-react';
import type { SortDirection, SortField } from '../lib/filters';

interface SortSelectProps {
  sortField: SortField;
  sortDir: SortDirection;
  onChangeField: (field: SortField) => void;
  onToggleDir: () => void;
}

const SORT_OPTIONS: { value: SortField; label: string }[] = [
  { value: 'series', label: 'Series (default)' },
  { value: 'launchYear', label: 'Launch Year' },
  { value: 'hp', label: 'Horsepower' },
  { value: 'torqueNm', label: 'Torque' },
  { value: 'launchUSD', label: 'Launch Price' },
  { value: 'rangeKm', label: 'Range' },
];

export function SortSelect({
  sortField,
  sortDir,
  onChangeField,
  onToggleDir,
}: SortSelectProps) {
  return (
    <div className="flex items-center gap-2 shrink-0">
      <label
        htmlFor="lineup-sort"
        className="hidden font-mono-num text-[10px] uppercase tracking-[0.2em] text-[#5CFF3A] sm:inline"
      >
        Sort
      </label>
      <select
        id="lineup-sort"
        value={sortField}
        onChange={(e) => onChangeField(e.target.value as SortField)}
        className="h-10 rounded-[2px] border border-white/[0.14] bg-[#0D0E11] px-3 font-mono-num text-xs text-[#F4F4F0] transition-colors focus:border-[#5CFF3A] focus:outline-none cursor-pointer"
      >
        {SORT_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      <button
        type="button"
        onClick={onToggleDir}
        aria-label={`Sort direction: ${sortDir === 'asc' ? 'ascending' : 'descending'}. Click to toggle.`}
        title={sortDir === 'asc' ? 'Ascending' : 'Descending'}
        className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-white/[0.14] bg-[#0D0E11] text-[#F4F4F0] transition-colors hover:border-[#5CFF3A] hover:text-[#5CFF3A] cursor-pointer"
      >
        {sortDir === 'asc' ? (
          <ArrowUpNarrowWide className="h-4 w-4" />
        ) : (
          <ArrowDownWideNarrow className="h-4 w-4" />
        )}
      </button>
    </div>
  );
}
