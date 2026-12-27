import { AlertTriangle, Check, Copy, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ImageLightbox } from '../components/ImageLightbox';
import { SmartImage } from '../components/SmartImage';
import { SectionHeading } from '../components/ui/SectionHeading';
import { ALL_CARS } from '../data';
import { getBrandMeta } from '../data/brands';
import {
  buildBlankCarListText,
  buildTodoListText,
  formatImageReportAsText,
  getCanonicalNameForId,
  isFiveViewCarName,
  MAX_IMAGES_PER_CAR,
} from '../data/imageUrls';
import { REQUIRED_VIEW_KEYS, VIEW_LABELS, VIEW_SHORT } from '../data/imageViews';
import {
  getCarConfiguredImageUrls,
  getHeroImageSources,
  getImageListReport,
  getImagePath,
  HERO_IMAGE_PATH,
} from '../lib/images';
import type { Car } from '../types/car';

type ProbeStatus = 'checking' | 'found' | 'missing';

interface ManifestItem {
  id: string;
  label: string;
  brand: string;
  path: string;
  filledSlots: number;
  maxSlots: number;
  detailHref?: string;
}

export function Manifest() {
  const report = getImageListReport();
  const heroConfiguredCount = Math.min(
    getHeroImageSources().filter((url) => url !== HERO_IMAGE_PATH).length,
    1
  );

  const items: ManifestItem[] = [
    {
      id: '__hero__',
      label: 'Homepage Hero Backdrop',
      brand: 'Global',
      path: HERO_IMAGE_PATH,
      filledSlots: heroConfiguredCount,
      maxSlots: 1,
    },
    ...ALL_CARS.map((car) => ({
      id: car.id,
      label: car.displayName,
      brand: getBrandMeta(car.brand).shortName,
      path: getImagePath(car),
      filledSlots: getCarConfiguredImageUrls(car).length,
      maxSlots: MAX_IMAGES_PER_CAR,
      detailHref: `/lineup/${car.id}`,
    })),
  ];

  const [statuses, setStatuses] = useState<Record<string, ProbeStatus>>(() => {
    const initial: Record<string, ProbeStatus> = {};
    for (const item of items) {
      initial[item.id] = 'checking';
    }
    return initial;
  });

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedAllMissing, setCopiedAllMissing] = useState(false);
  const [copiedReport, setCopiedReport] = useState(false);
  const [copiedBlankList, setCopiedBlankList] = useState(false);
  const [copiedTodoList, setCopiedTodoList] = useState(false);
  const [coverageFilter, setCoverageFilter] = useState<'all' | 'missing' | 'complete'>('all');
  const [reviewQuery, setReviewQuery] = useState('');
  const [reviewLightbox, setReviewLightbox] = useState<{
    car: Car;
    images: string[];
    index: number;
  } | null>(null);

  useEffect(() => {
    let active = true;

    async function checkItem(item: ManifestItem) {
      try {
        const res = await fetch(item.path, { method: 'HEAD' });
        const contentType = res.headers.get('content-type') ?? '';
        if (!res.ok || contentType.includes('text/html')) {
          if (active) {
            setStatuses((prev) => ({ ...prev, [item.id]: 'missing' }));
          }
          return;
        }
        if (contentType.startsWith('image/')) {
          if (active) {
            setStatuses((prev) => ({ ...prev, [item.id]: 'found' }));
          }
          return;
        }
      } catch {
        // Fall back to Image probe below
      }

      const img = new Image();
      img.onload = () => {
        if (!active) return;
        setStatuses((prev) => ({
          ...prev,
          [item.id]: img.naturalWidth > 0 ? 'found' : 'missing',
        }));
      };
      img.onerror = () => {
        if (!active) return;
        setStatuses((prev) => ({
          ...prev,
          [item.id]: 'missing',
        }));
      };
      img.src = item.path;
    }

    for (const item of items) {
      void checkItem(item);
    }

    return () => {
      active = false;
    };
  }, []);

  const foundCount = Object.values(statuses).filter((s) => s === 'found').length;
  const missingItems = items.filter((item) => statuses[item.id] === 'missing');

  const handleCopyPath = async (id: string, path: string) => {
    try {
      await navigator.clipboard.writeText(path);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleCopyMissing = async () => {
    const text = missingItems.map((i) => i.path).join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopiedAllMissing(true);
      window.setTimeout(() => setCopiedAllMissing(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleCopyReport = async () => {
    try {
      await navigator.clipboard.writeText(formatImageReportAsText(report));
      setCopiedReport(true);
      window.setTimeout(() => setCopiedReport(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleCopyBlankList = async () => {
    try {
      await navigator.clipboard.writeText(buildBlankCarListText());
      setCopiedBlankList(true);
      window.setTimeout(() => setCopiedBlankList(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleCopyTodoList = async () => {
    try {
      await navigator.clipboard.writeText(buildTodoListText(report));
      setCopiedTodoList(true);
      window.setTimeout(() => setCopiedTodoList(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const filteredCoverageRows = useMemo(() => {
    const rows = report.viewCoverage.perCar;
    if (coverageFilter === 'missing') return rows.filter((r) => r.status !== 'complete');
    if (coverageFilter === 'complete') return rows.filter((r) => r.status === 'complete');
    return rows;
  }, [report, coverageFilter]);

  const reviewCars = useMemo(() => {
    const q = reviewQuery.trim().toLowerCase();
    return ALL_CARS.filter((car) => {
      if (isFiveViewCarName(getCanonicalNameForId(car.id))) return false;
      const urls = getCarConfiguredImageUrls(car);
      if (urls.length === 0) return false;
      if (q && !car.displayName.toLowerCase().includes(q) && !getCanonicalNameForId(car.id).toLowerCase().includes(q)) return false;
      return true;
    }).map((car) => ({
      car,
      urls: getCarConfiguredImageUrls(car),
    }));
  }, [reviewQuery]);

  const totalWarnings =
    report.warnings.httpLinks.length +
    report.warnings.thumbnailOrSizedLinks.length +
    report.warnings.nonImagePathLinks.length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-white/[0.08] pb-8">
        <SectionHeading
          as="h1"
          kicker="Asset Manifest · 1280×800 Target JPEG"
          lead="Image"
          accentWord="Checklist"
          accentColor="green"
          action={
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleCopyBlankList}
                className="btn-secondary inline-flex items-center gap-2 rounded-[2px] px-4 py-2.5 text-[11px] cursor-pointer"
              >
                {copiedBlankList ? (
                  <Check className="h-3.5 w-3.5 text-[#5CFF3A]" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>{copiedBlankList ? 'Copied blank list' : 'Copy blank list'}</span>
              </button>
              <button
                type="button"
                onClick={handleCopyMissing}
                disabled={missingItems.length === 0}
                className={
                  missingItems.length === 0
                    ? 'inline-flex items-center gap-2 rounded-[2px] border border-[#FF4A0A]/40 bg-[#0D0E11] px-4 py-2.5 font-mono-num text-[11px] uppercase tracking-[0.14em] text-[#F4F4F0] line-through decoration-[#FF4A0A] cursor-not-allowed'
                    : 'btn-primary inline-flex items-center gap-2 rounded-[2px] px-4 py-2.5 text-[11px] cursor-pointer'
                }
              >
                {copiedAllMissing ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>
                  {copiedAllMissing
                    ? 'Copied missing paths'
                    : `Copy all missing paths (${missingItems.length})`}
                </span>
              </button>
            </div>
          }
        />
        <p className="mt-4 font-mono-num text-xs text-[#F4F4F0]">
          Place files inside <code className="text-[#F4F4F0]">public/images/&lt;brand&gt;/&lt;slug&gt;.jpg</code> ·{' '}
          <strong className="text-[#5CFF3A]">{foundCount}</strong> found ·{' '}
          <strong className="text-[#FF4A0A]">{missingItems.length}</strong> missing
        </p>
      </div>

      {/* Image problems diagnostic panel (grouped by the 8 report sections) */}
      <section
        aria-label="Image problems"
        className="mt-8 rounded-[2px] border border-white/[0.08] bg-[#0C0D10] p-6 sm:p-7"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="h-5 w-5 text-[#FF4A0A]" aria-hidden="true" />
            <div>
              <p className="font-mono-num text-[10px] uppercase tracking-[0.22em] text-[#5CFF3A]">
                Strict Exact-Name Image List Checker
              </p>
              <h2 className="font-display text-3xl uppercase leading-[0.95] tracking-[0.02em] text-[#F4F4F0]">
                Image <span className="text-[#FF4A0A]">problems</span>
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleCopyTodoList}
              className="btn-secondary inline-flex items-center gap-2 rounded-[2px] px-4 py-2.5 text-[11px] cursor-pointer"
            >
              {copiedTodoList ? (
                <Check className="h-3.5 w-3.5 text-[#5CFF3A]" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copiedTodoList ? 'Copied to-do list' : 'Copy to-do list'}</span>
            </button>
            <button
              type="button"
              onClick={handleCopyReport}
              className="btn-secondary inline-flex items-center gap-2 rounded-[2px] px-4 py-2.5 text-[11px] cursor-pointer"
            >
              {copiedReport ? (
                <Check className="h-3.5 w-3.5 text-[#5CFF3A]" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copiedReport ? 'Copied report' : 'Copy report'}</span>
            </button>
          </div>
        </div>

        {/* 1. Totals */}
        <div className="mt-6">
          <h3 className="font-mono-num text-[11px] uppercase tracking-[0.2em] text-[#5CFF3A]">
            1. Totals
          </h3>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-[2px] border border-white/[0.08] bg-[#0D0E11] px-4 py-3">
              <p className="font-mono-num text-[10px] uppercase tracking-[0.18em] text-[#5CFF3A]">
                Cars named in list
              </p>
              <p className="mt-1 font-display text-3xl text-[#F4F4F0]">
                {report.totals.carsNamedInList}
              </p>
            </div>
            <div className="rounded-[2px] border border-white/[0.08] bg-[#0D0E11] px-4 py-3">
              <p className="font-mono-num text-[10px] uppercase tracking-[0.18em] text-[#5CFF3A]">
                Cars matched
              </p>
              <p className="mt-1 font-display text-3xl text-[#5CFF3A]">
                {report.totals.carsMatched}
              </p>
            </div>
            <div className="rounded-[2px] border border-white/[0.08] bg-[#0D0E11] px-4 py-3">
              <p className="font-mono-num text-[10px] uppercase tracking-[0.18em] text-[#5CFF3A]">
                URLs accepted
              </p>
              <p className="mt-1 font-display text-3xl text-[#F4F4F0]">
                {report.totals.urlsAccepted}
              </p>
            </div>
          </div>
        </div>

        {/* 2. Image counts per car */}
        <div className="mt-6 border-t border-white/[0.06] pt-6">
          <h3 className="font-mono-num text-[11px] uppercase tracking-[0.2em] text-[#5CFF3A]">
            2. Image counts per car
          </h3>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
            {report.counts
              .map((names, n) => ({
                names,
                n,
                label: `${n} ${n === 1 ? 'image' : 'images'}`,
                colorClass: n === 0 ? 'text-[#FF4A0A]' : n < 3 ? 'text-[#F4F4F0]' : 'text-[#5CFF3A]',
              }))
              .filter(({ names, n }) => n <= 15 || names.length > 0)
              .reverse()
              .map(({ label, names, colorClass }) => (
              <details
                key={label}
                className="rounded-[2px] border border-white/[0.08] bg-[#0D0E11] px-3.5 py-3"
              >
                <summary className="cursor-pointer list-none">
                  <span className="block font-mono-num text-[10px] uppercase tracking-[0.16em] text-[#5CFF3A]">
                    {label}
                  </span>
                  <span className={`mt-1 block font-display text-2xl ${colorClass}`}>
                    {names.length}
                  </span>
                </summary>
                <div className="mt-2 max-h-40 overflow-y-auto border-t border-white/[0.06] pt-2 font-mono-num text-[11px] text-[#F4F4F0]">
                  {names.length === 0 ? 'None' : names.map((n) => <div key={n}>{n}</div>)}
                </div>
              </details>
            ))}
          </div>
        </div>

        {/* 3..7 Structured Issue Lists */}
        <div className="mt-6 grid grid-cols-1 gap-5 border-t border-white/[0.06] pt-6 lg:grid-cols-2">
          {/* 3. Unmatched car names */}
          <div className="rounded-[2px] border border-white/[0.08] bg-[#0D0E11] p-4">
            <h3 className="font-mono-num text-[11px] uppercase tracking-[0.18em] text-[#FF4A0A]">
              3. Unmatched or ambiguous car names ({report.unmatchedCarNames.length})
            </h3>
            {report.unmatchedCarNames.length === 0 ? (
              <p className="mt-2 font-mono-num text-xs text-[#F4F4F0]">None</p>
            ) : (
              <ul className="mt-2.5 max-h-48 space-y-1 overflow-y-auto font-mono-num text-xs text-[#F4F4F0]">
                {report.unmatchedCarNames.map((name, idx) => (
                  <li key={`${name}-${idx}`} className="break-all">
                    · {name}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* 4. Duplicate URLs within same car */}
          <div className="rounded-[2px] border border-white/[0.08] bg-[#0D0E11] p-4">
            <h3 className="font-mono-num text-[11px] uppercase tracking-[0.18em] text-[#FF4A0A]">
              4. Duplicate URLs within same car ({report.duplicateUrlsWithinCar.length})
            </h3>
            {report.duplicateUrlsWithinCar.length === 0 ? (
              <p className="mt-2 font-mono-num text-xs text-[#F4F4F0]">None</p>
            ) : (
              <ul className="mt-2.5 max-h-48 space-y-1.5 overflow-y-auto font-mono-num text-xs text-[#F4F4F0]">
                {report.duplicateUrlsWithinCar.map((item, idx) => (
                  <li key={`${item.carName}-${idx}`} className="break-all">
                    <span className="text-[#5CFF3A]">{item.carName}:</span> {item.url}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* 5. Same URL used by >1 car */}
          <div className="rounded-[2px] border border-white/[0.08] bg-[#0D0E11] p-4">
            <h3 className="font-mono-num text-[11px] uppercase tracking-[0.18em] text-[#FF4A0A]">
              5. Same URL used by more than one car ({report.sharedUrlsAcrossCars.length})
            </h3>
            {report.sharedUrlsAcrossCars.length === 0 ? (
              <p className="mt-2 font-mono-num text-xs text-[#F4F4F0]">None</p>
            ) : (
              <ul className="mt-2.5 max-h-48 space-y-2 overflow-y-auto font-mono-num text-xs text-[#F4F4F0]">
                {report.sharedUrlsAcrossCars.map((item, idx) => (
                  <li key={`${item.url}-${idx}`} className="break-all">
                    <div className="text-[#5CFF3A]">{item.carNames.join(' · ')}</div>
                    <div className="text-[#F4F4F0]">{item.url}</div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* 6. Invalid & over-limit URLs */}
          <div className="rounded-[2px] border border-white/[0.08] bg-[#0D0E11] p-4">
            <h3 className="font-mono-num text-[11px] uppercase tracking-[0.18em] text-[#FF4A0A]">
              6. Invalid &gt;{MAX_IMAGES_PER_CAR} skipped URLs (
              {report.invalidUrls.length + report.overLimitUrls.length})
            </h3>
            {report.invalidUrls.length === 0 && report.overLimitUrls.length === 0 ? (
              <p className="mt-2 font-mono-num text-xs text-[#F4F4F0]">None</p>
            ) : (
              <ul className="mt-2.5 max-h-48 space-y-2 overflow-y-auto font-mono-num text-xs text-[#F4F4F0]">
                {report.invalidUrls.map((item, idx) => (
                  <li key={`inv-${item.carName}-${idx}`} className="break-all">
                    <span className="text-[#FF4A0A]">[Invalid]</span>{' '}
                    <span className="text-[#5CFF3A]">{item.carName}:</span> {item.value}{' '}
                    <span className="text-[#F4F4F0]">({item.reason})</span>
                  </li>
                ))}
                {report.overLimitUrls.map((item, idx) => (
                  <li key={`over-${item.carName}-${idx}`} className="break-all">
                    <span className="text-[#FF4A0A]">[&gt;{MAX_IMAGES_PER_CAR} skipped]</span>{' '}
                    <span className="text-[#5CFF3A]">{item.carName}:</span> {item.url}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* 7. Duplicate car blocks */}
          <div className="rounded-[2px] border border-white/[0.08] bg-[#0D0E11] p-4 lg:col-span-2">
            <h3 className="font-mono-num text-[11px] uppercase tracking-[0.18em] text-[#FF4A0A]">
              7. Duplicate car blocks ({report.duplicateCarBlocks.length})
            </h3>
            {report.duplicateCarBlocks.length === 0 ? (
              <p className="mt-2 font-mono-num text-xs text-[#F4F4F0]">None</p>
            ) : (
              <ul className="mt-2.5 flex flex-wrap gap-2 font-mono-num text-xs text-[#F4F4F0]">
                {report.duplicateCarBlocks.map((name, idx) => (
                  <li
                    key={`${name}-${idx}`}
                    className="rounded-[2px] border border-white/10 bg-[#08090B] px-2.5 py-1"
                  >
                    {name}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* 8. Warnings only (links kept unchanged) */}
        <div className="mt-6 border-t border-white/[0.06] pt-6">
          <h3 className="font-mono-num text-[11px] uppercase tracking-[0.2em] text-[#5CFF3A]">
            8. Warnings only — links unchanged ({totalWarnings})
          </h3>
          <div className="mt-3 grid grid-cols-1 gap-4 lg:grid-cols-3">
            <details className="rounded-[2px] border border-white/[0.08] bg-[#0D0E11] p-4">
              <summary className="cursor-pointer font-mono-num text-xs text-[#F4F4F0]">
                <span className="text-[#FF4A0A]">{report.warnings.httpLinks.length}</span>{' '}
                http:// links
              </summary>
              <ul className="mt-3 max-h-48 space-y-1.5 overflow-y-auto border-t border-white/[0.06] pt-2 font-mono-num text-[11px] text-[#F4F4F0]">
                {report.warnings.httpLinks.length === 0 ? (
                  <li>None</li>
                ) : (
                  report.warnings.httpLinks.map((item, idx) => (
                    <li key={`http-${idx}`} className="break-all">
                      <span className="text-[#F4F4F0]">{item.carName}:</span> {item.url}
                    </li>
                  ))
                )}
              </ul>
            </details>

            <details className="rounded-[2px] border border-white/[0.08] bg-[#0D0E11] p-4">
              <summary className="cursor-pointer font-mono-num text-xs text-[#F4F4F0]">
                <span className="text-[#FF4A0A]">
                  {report.warnings.thumbnailOrSizedLinks.length}
                </span>{' '}
                Google thumbnail / sized URLs
              </summary>
              <ul className="mt-3 max-h-48 space-y-1.5 overflow-y-auto border-t border-white/[0.06] pt-2 font-mono-num text-[11px] text-[#F4F4F0]">
                {report.warnings.thumbnailOrSizedLinks.length === 0 ? (
                  <li>None</li>
                ) : (
                  report.warnings.thumbnailOrSizedLinks.map((item, idx) => (
                    <li key={`thumb-${idx}`} className="break-all">
                      <span className="text-[#F4F4F0]">{item.carName}</span>{' '}
                      <span className="text-[#5CFF3A]">[{item.markers.join(', ')}]</span>: {item.url}
                    </li>
                  ))
                )}
              </ul>
            </details>

            <details className="rounded-[2px] border border-white/[0.08] bg-[#0D0E11] p-4">
              <summary className="cursor-pointer font-mono-num text-xs text-[#F4F4F0]">
                <span className="text-[#FF4A0A]">{report.warnings.nonImagePathLinks.length}</span>{' '}
                non-image-extension / unclear links
              </summary>
              <ul className="mt-3 max-h-48 space-y-1.5 overflow-y-auto border-t border-white/[0.06] pt-2 font-mono-num text-[11px] text-[#F4F4F0]">
                {report.warnings.nonImagePathLinks.length === 0 ? (
                  <li>None</li>
                ) : (
                  report.warnings.nonImagePathLinks.map((item, idx) => (
                    <li key={`nonimg-${idx}`} className="break-all">
                      <span className="text-[#F4F4F0]">{item.carName}:</span> {item.url}
                    </li>
                  ))
                )}
              </ul>
            </details>
          </div>
        </div>
      </section>

      {/* View coverage panel */}
      <section
        aria-label="View coverage"
        className="mt-8 rounded-[2px] border border-white/[0.08] bg-[#0C0D10] p-6 sm:p-7"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
          <div>
            <p className="font-mono-num text-[10px] uppercase tracking-[0.22em] text-[#5CFF3A]">
              5-View Completeness Check
            </p>
            <h2 className="font-display text-3xl uppercase leading-[0.95] tracking-[0.02em] text-[#F4F4F0]">
              View <span className="text-[#5CFF3A]">coverage</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                ['all', 'All cars'],
                ['missing', 'Missing views'],
                ['complete', 'Complete'],
              ] as const
            ).map(([key, label]) => {
              const active = coverageFilter === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setCoverageFilter(key)}
                  aria-pressed={active}
                  className={`rounded-[2px] px-3 py-2 font-mono-num text-[11px] uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#5CFF3A] text-[#08090B] font-semibold'
                      : 'border border-white/20 bg-[#0D0E11] text-[#F4F4F0] hover:border-[#5CFF3A] hover:text-[#5CFF3A]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-[2px] border border-white/[0.08] bg-[#0D0E11] px-4 py-3">
            <p className="font-mono-num text-[10px] uppercase tracking-[0.18em] text-[#5CFF3A]">
              Complete (5 of 5)
            </p>
            <p className="mt-1 font-display text-3xl text-[#5CFF3A]">
              {report.viewCoverage.totals.carsComplete}
            </p>
          </div>
          <div className="rounded-[2px] border border-white/[0.08] bg-[#0D0E11] px-4 py-3">
            <p className="font-mono-num text-[10px] uppercase tracking-[0.18em] text-[#FF4A0A]">
              Partial (1–4 of 5)
            </p>
            <p className="mt-1 font-display text-3xl text-[#FF4A0A]">
              {report.viewCoverage.totals.carsPartial}
            </p>
          </div>
          <div className="rounded-[2px] border border-white/[0.08] bg-[#0D0E11] px-4 py-3">
            <p className="font-mono-num text-[10px] uppercase tracking-[0.18em] text-[#F4F4F0]">
              No views yet
            </p>
            <p className="mt-1 font-display text-3xl text-[#F4F4F0]">
              {report.viewCoverage.totals.carsNoViews}
            </p>
          </div>
        </div>

        {report.viewCoverage.tagProblems.length > 0 && (
          <div className="mt-5 rounded-[2px] border border-[#FF4A0A]/40 bg-[#0D0E11] p-4">
            <h3 className="font-mono-num text-[11px] uppercase tracking-[0.18em] text-[#FF4A0A]">
              Tag problems ({report.viewCoverage.tagProblems.length})
            </h3>
            <ul className="mt-2 max-h-40 space-y-1 overflow-y-auto font-mono-num text-xs text-[#F4F4F0]">
              {report.viewCoverage.tagProblems.map((tp, idx) => (
                <li key={`${tp.carName}-${tp.tag}-${idx}`} className="break-all">
                  <span className="text-[#5CFF3A]">{tp.carName}</span>{' '}
                  <span className="text-[#FF4A0A]">{tp.tag}</span>: {tp.reason}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-5 max-h-[420px] overflow-y-auto rounded-[2px] border border-white/[0.08] bg-[#0D0E11]">
          <ul className="divide-y divide-white/[0.06]">
            {filteredCoverageRows.map((row) => (
              <li
                key={row.carId}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5"
              >
                <Link
                  to={`/lineup/${row.carId}`}
                  className="min-w-0 text-sm text-[#F4F4F0] hover:text-[#5CFF3A] transition-colors"
                >
                  {row.carName}
                </Link>

                <div className="flex flex-wrap items-center gap-1.5">
                  {REQUIRED_VIEW_KEYS.map((vk) => {
                    const hasView = row.presentViews.includes(vk);
                    const chipClass = hasView
                      ? 'bg-[#5CFF3A] text-[#08090B] font-semibold'
                      : row.isFiveViewCar
                      ? 'border border-[#FF4A0A] text-[#F4F4F0]'
                      : 'border border-white/30 text-[#F4F4F0]';
                    return (
                      <span
                        key={vk}
                        title={VIEW_LABELS[vk]}
                        className={`inline-flex min-w-[26px] items-center justify-center rounded-[2px] px-1.5 py-0.5 font-mono-num text-[10px] uppercase tracking-[0.06em] ${chipClass}`}
                      >
                        {VIEW_SHORT[vk]}
                      </span>
                    );
                  })}
                  <span className="ml-1.5 font-mono-num text-[10px] uppercase tracking-[0.1em] text-[#F4F4F0]">
                    extra {row.extraCount}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Picture review panel (non-listed cars with >= 1 picture) */}
      <section
        aria-label="Picture review"
        className="mt-8 rounded-[2px] border border-white/[0.08] bg-[#0C0D10] p-6 sm:p-7"
      >
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.08] pb-5">
          <div>
            <p className="font-mono-num text-[10px] uppercase tracking-[0.22em] text-[#5CFF3A]">
              Unlabelled Cars · Click Any Photo To Inspect
            </p>
            <h2 className="font-display text-3xl uppercase leading-[0.95] tracking-[0.02em] text-[#F4F4F0]">
              Picture <span className="text-[#5CFF3A]">review</span> ({reviewCars.length})
            </h2>
          </div>

          <label className="relative flex items-center">
            <Search
              className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#5CFF3A]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={reviewQuery}
              onChange={(e) => setReviewQuery(e.target.value)}
              placeholder="Filter cars…"
              aria-label="Filter picture review cars by name"
              className="w-56 rounded-[2px] border border-white/20 bg-[#0D0E11] py-2 pl-9 pr-3 font-mono-num text-xs text-[#F4F4F0] placeholder:text-[#F4F4F0]/60 focus:border-[#5CFF3A] focus:outline-none"
            />
          </label>
        </div>

        <div className="mt-5 max-h-[600px] space-y-4 overflow-y-auto pr-1">
          {reviewCars.length === 0 ? (
            <p className="font-mono-num text-xs text-[#F4F4F0]">No matching cars.</p>
          ) : (
            reviewCars.map(({ car, urls }) => (
              <div
                key={car.id}
                className="rounded-[2px] border border-white/[0.08] bg-[#0D0E11] p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <Link
                    to={`/lineup/${car.id}`}
                    className="text-sm font-medium text-[#F4F4F0] hover:text-[#5CFF3A] transition-colors"
                  >
                    {car.displayName}
                  </Link>
                  <span className="font-mono-num text-[10px] uppercase tracking-[0.14em] text-[#5CFF3A]">
                    {urls.length} {urls.length === 1 ? 'pic' : 'pics'}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2.5">
                  {urls.map((url, idx) => (
                    <button
                      key={`${car.id}-${idx}`}
                      type="button"
                      onClick={() => setReviewLightbox({ car, images: urls, index: idx })}
                      aria-label={`Inspect ${car.displayName} photo ${idx + 1} of ${urls.length}`}
                      className="relative h-[90px] w-[120px] shrink-0 overflow-hidden rounded-[2px] border border-white/15 bg-[#08090B] cursor-pointer hover:border-[#5CFF3A] transition-colors"
                    >
                      <SmartImage
                        src={url}
                        mode="contain"
                        loading="lazy"
                        brand={car.brand}
                        model={car.model}
                        viewNumber={idx + 1}
                        alt={`${car.displayName} photo ${idx + 1}`}
                        className="h-full w-full"
                      />
                      <span className="pointer-events-none absolute top-1 left-1 z-10 rounded-[2px] bg-[#08090B]/90 px-1.5 py-0.5 font-mono-num text-[10px] leading-none text-[#F4F4F0]">
                        {idx + 1}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Existing checklist table */}
      <div className="mt-8 overflow-x-auto rounded-[2px] border border-white/[0.08] bg-[#0C0D10]">
        <table className="w-full min-w-[680px] border-collapse text-left">
          <thead>
            <tr className="border-b border-white/[0.08] bg-[#0D0E11] font-mono-num text-[10px] uppercase tracking-[0.2em] text-[#5CFF3A]">
              <th className="px-5 py-3.5">Brand</th>
              <th className="px-5 py-3.5">Model</th>
              <th className="px-5 py-3.5">Expected Path</th>
              <th className="px-5 py-3.5">Slots</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06]">
            {items.map((item) => {
              const st = statuses[item.id] ?? 'checking';
              return (
                <tr key={item.id} className="hover:bg-white/[0.02]">
                  <td className="px-5 py-3.5 font-mono-num text-xs text-[#5CFF3A]">{item.brand}</td>
                  <td className="px-5 py-3.5 text-sm font-medium text-[#F4F4F0]">
                    {item.detailHref ? (
                      <Link to={item.detailHref} className="hover:text-[#5CFF3A] transition-colors">
                        {item.label}
                      </Link>
                    ) : (
                      item.label
                    )}
                  </td>
                  <td className="px-5 py-3.5 font-mono-num text-xs text-[#F4F4F0]">{item.path}</td>
                  <td className="px-5 py-3.5 font-mono-num text-xs">
                    <span
                      className={
                        item.filledSlots > 0 ? 'text-[#5CFF3A] font-semibold' : 'text-[#F4F4F0]'
                      }
                    >
                      {item.filledSlots} / {item.maxSlots}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 font-mono-num text-xs">
                    {st === 'found' && (
                      <span className="inline-flex rounded-[2px] border border-[#5CFF3A]/40 bg-[#5CFF3A]/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#5CFF3A]">
                        Found
                      </span>
                    )}
                    {st === 'missing' && (
                      <span className="inline-flex rounded-[2px] border border-[#FF4A0A]/40 bg-[#FF4A0A]/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#FF4A0A]">
                        Missing
                      </span>
                    )}
                    {st === 'checking' && (
                      <span className="text-[10px] uppercase tracking-[0.14em] text-[#F4F4F0]">
                        Checking…
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => handleCopyPath(item.id, item.path)}
                      className="inline-flex items-center gap-1.5 rounded-[2px] border border-white/[0.14] bg-[#0D0E11] px-2.5 py-1 font-mono-num text-[11px] text-[#F4F4F0] transition-colors hover:border-[#5CFF3A] hover:text-[#5CFF3A] cursor-pointer"
                    >
                      {copiedId === item.id ? (
                        <>
                          <Check className="h-3 w-3 text-[#5CFF3A]" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          <span>Copy path</span>
                        </>
                      )}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {reviewLightbox && (
        <ImageLightbox
          car={reviewLightbox.car}
          images={reviewLightbox.images}
          activeIndex={reviewLightbox.index}
          isOpen={true}
          onChangeIndex={(index) =>
            setReviewLightbox((prev) => (prev ? { ...prev, index } : null))
          }
          onClose={() => setReviewLightbox(null)}
        />
      )}
    </div>
  );
}
