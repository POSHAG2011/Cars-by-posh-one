import { Search, X } from 'lucide-react';
import { useEffect, useState } from 'react';

interface SearchBarProps {
  value: string;
  onChange: (val: string) => void;
}

export function SearchBar({ value, onChange }: SearchBarProps) {
  const [local, setLocal] = useState(value);

  useEffect(() => {
    setLocal(value);
  }, [value]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (local !== value) {
        onChange(local);
      }
    }, 140);
    return () => window.clearTimeout(timer);
  }, [local, value, onChange]);

  return (
    <div className="relative flex-1 min-w-[200px]">
      <label htmlFor="lineup-search" className="sr-only">
        Search cars, engines, batteries, or headlight design
      </label>
      <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#F4F4F0]" />
      <input
        id="lineup-search"
        type="search"
        value={local}
        onChange={(e) => setLocal(e.target.value)}
        placeholder="Search model, engine, battery, or headlight signature..."
        className="h-10 w-full rounded-[2px] border border-white/[0.14] bg-[#0D0E11] pr-9 pl-10 font-mono-num text-xs text-[#F4F4F0] placeholder:text-[#F4F4F0] transition-colors focus:border-[#5CFF3A] focus:shadow-[0_0_0_1px_rgba(92,255,58,0.25)] focus:outline-none"
      />
      {local && (
        <button
          type="button"
          onClick={() => {
            setLocal('');
            onChange('');
          }}
          aria-label="Clear search"
          className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-[2px] p-1 text-[#F4F4F0] hover:text-[#5CFF3A] cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
