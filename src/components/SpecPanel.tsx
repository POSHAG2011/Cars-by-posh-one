export interface SpecRow {
  label: string;
  value: string;
  callout?: boolean;
  calloutTone?: 'accent' | 'neutral';
}

interface SpecPanelProps {
  title: string;
  rows: SpecRow[];
  footnote?: string;
}

export function SpecPanel({ title, rows, footnote }: SpecPanelProps) {
  return (
    <section className="rounded-[2px] border border-white/[0.1] bg-[#0C0D10] p-6 sm:p-7">
      <h3 className="border-b border-white/[0.08] pb-3.5 font-display text-2xl uppercase tracking-[0.04em] text-[#F4F4F0]">
        {title}
      </h3>

      <dl className="divide-y divide-white/[0.08]">
        {rows.map((row) => (
          <div
            key={row.label}
            className={
              row.callout
                ? `my-2.5 flex flex-col gap-1 border border-white/[0.1] border-l-4 px-4 py-3 sm:flex-row sm:items-center sm:justify-between ${
                    row.calloutTone === 'accent'
                      ? 'border-l-[#FF4A0A] bg-[#0D0E11]'
                      : 'border-l-white/30 bg-[#0D0E11]'
                  }`
                : 'flex flex-col gap-1 py-3.5 transition-colors hover:bg-white/[0.02] sm:flex-row sm:items-baseline sm:justify-between sm:gap-6'
            }
          >
            <dt className="font-mono-num text-xs text-[#5CFF3A] shrink-0">{row.label}</dt>
            <dd
              className={`font-mono-num text-xs sm:text-[13px] sm:text-right break-words ${
                row.callout ? 'font-semibold text-[#F4F4F0]' : 'text-[#F4F4F0]'
              }`}
            >
              {row.value}
            </dd>
          </div>
        ))}
      </dl>

      {footnote ? (
        <p className="mt-4 border-t border-white/[0.08] pt-3 font-mono-num text-[11px] text-[#F4F4F0]">
          {footnote}
        </p>
      ) : null}
    </section>
  );
}
