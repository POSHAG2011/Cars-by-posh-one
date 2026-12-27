import { ArrowLeft, ArrowRight, Check, ChevronLeft, ChevronRight, Cog, Maximize2, Plus, Wind } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CarGrid } from '../components/CarGrid';
import { CarImage } from '../components/CarImage';
import { EmptyState } from '../components/EmptyState';
import { HeadlightBlock } from '../components/HeadlightBlock';
import { ImageLightbox } from '../components/ImageLightbox';
import { ModelSwitcher } from '../components/ModelSwitcher';
import { SmartImage } from '../components/SmartImage';
import { SpecPanel, type SpecRow } from '../components/SpecPanel';
import { Reveal } from '../components/ui/Reveal';
import { SectionHeading } from '../components/ui/SectionHeading';
import { useCompare } from '../context/CompareContext';
import { useFilters } from '../context/FilterContext';
import { ALL_CARS, findCarBySlug, ICON_FAMILIES } from '../data';
import { getBrandMeta } from '../data/brands';
import { MAX_IMAGES_PER_CAR } from '../data/imageUrls';
import { VIEW_LABELS } from '../data/imageViews';
import { getCarsInSameSeries, getSeriesGroupForCarId } from '../data/seriesOrder';
import { getWindowFrameLabel } from '../data/windowFrames';
import { filterAndSortCars } from '../lib/filters';
import {
  getCarGalleryImages,
  getCarGalleryViews,
  getCarSlotImageSources,
  getImagePath,
} from '../lib/images';
import {
  formatBatterySummary,
  formatDisplacement,
  formatDriveLabel,
  formatElectricConsumption,
  formatFuelConsumption,
  formatHpPsKw,
  formatPriceCompact,
  formatRange,
  formatTopSpeed,
  formatTorque,
  formatWeight,
  formatZeroTo100,
} from '../lib/format';
import {
  EM_DASH,
  formatThinNumber, known,
  hpToPs,
  kmhToMph,
  nmToLbFt,
  zeroTo100ToZeroTo60Approx,
} from '../lib/units';

export function CarDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { isSelected, toggleCar, maxReached } = useCompare();
  const { filters, setGlobalBrand } = useFilters();
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const suppressClickRef = useRef(false);

  const car = slug ? findCarBySlug(slug) : undefined;

  useEffect(() => {
    setActiveImageIndex(0);
    setLightboxOpen(false);
  }, [car?.id]);

  const galleryImages = useMemo(
    () => (car ? getCarGalleryImages(car).slice(0, MAX_IMAGES_PER_CAR) : []),
    [car]
  );
  const galleryLabels = useMemo(
    () =>
      car
        ? getCarGalleryViews(car)
            .slice(0, MAX_IMAGES_PER_CAR)
            .map((v) => (v ? VIEW_LABELS[v] : null))
        : [],
    [car]
  );
  const hasMultipleImages = galleryImages.length > 1;
  const safeImageIndex =
    activeImageIndex >= 0 && activeImageIndex < galleryImages.length ? activeImageIndex : 0;
  const activeViewLabel = galleryLabels[safeImageIndex] ?? null;

  useEffect(() => {
    if (!hasMultipleImages || lightboxOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setActiveImageIndex((prev) => (prev - 1 + galleryImages.length) % galleryImages.length);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setActiveImageIndex((prev) => (prev + 1) % galleryImages.length);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [hasMultipleImages, lightboxOpen, galleryImages.length]);

  const filteredList = useMemo(() => {
    const res = filterAndSortCars(ALL_CARS, filters);
    if (car && res.some((c) => c.id === car.id)) return res;
    return ALL_CARS;
  }, [filters, car]);

  if (!car) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 sm:px-6 lg:px-8">
        <EmptyState
          title="Vehicle not found"
          description="The requested vehicle slug does not exist in Posh Garage."
          resetLabel="Back to lineup"
          onReset={() => {
            window.location.hash = '#/lineup';
          }}
        />
      </div>
    );
  }

  const brandMeta = getBrandMeta(car.brand);
  const selected = isSelected(car.id);
  const disabledAdd = !selected && maxReached;

  const currentIndex = filteredList.findIndex((c) => c.id === car.id);
  const prevCar = currentIndex > 0 ? filteredList[currentIndex - 1] : null;
  const nextCar =
    currentIndex >= 0 && currentIndex < filteredList.length - 1
      ? filteredList[currentIndex + 1]
      : null;

  const modelLineFamilyId =
    ICON_FAMILIES.find(
      (f) => f.familyId.includes('-line-') && f.cars.some((c) => c.id === car.id)
    )?.familyId ??
    (car.familyId && ICON_FAMILIES.some((f) => f.familyId === car.familyId)
      ? car.familyId
      : undefined);

  const seriesName = getSeriesGroupForCarId(car.id);
  const carById = new Map(ALL_CARS.map((c) => [c.id, c]));
  const sameSeriesCars = getCarsInSameSeries(car.id)
    .filter((id) => id !== car.id)
    .map((id) => carById.get(id))
    .filter((c): c is NonNullable<typeof c> => Boolean(c))
    .sort((a, b) => a.launchYear - b.launchYear);

  const sameFamilyCars =
    sameSeriesCars.length > 0
      ? sameSeriesCars
      : car.familyId
      ? ALL_CARS.filter((c) => c.familyId === car.familyId && c.id !== car.id).sort(
          (a, b) => a.launchYear - b.launchYear
        )
      : [];

  const sameFamilyIdSet = new Set(sameFamilyCars.map((c) => c.id));
  const moreBrandCars = ALL_CARS.filter(
    (c) => c.brand === car.brand && c.id !== car.id && !sameFamilyIdSet.has(c.id)
  )
    .sort((a, b) => b.output.hp - a.output.hp)
    .slice(0, 3);

  // Split display model name so last token gets neon green accent
  const modelWords = car.model.trim().split(/\s+/);
  const modelLead = modelWords.length > 1 ? modelWords.slice(0, -1).join(' ') : '';
  const modelAccent = modelWords[modelWords.length - 1];

  // Build In Brief lead sentence strictly from existing structured fields
  const powertrainBrief = car.powertrain.engineType
    ? car.powertrain.electric
      ? `${car.powertrain.engineType} paired with ${car.powertrain.electric.motors} (${car.powertrain.electric.battery.usableKWh.toFixed(1)} kWh)`
      : car.powertrain.engineType
    : car.powertrain.electric
    ? `${car.powertrain.electric.motors} (${car.powertrain.electric.battery.usableKWh.toFixed(1)} kWh ${car.powertrain.electric.battery.architecture})`
    : car.powertrain.fuelType;

  // Build Spec Panels
  const powertrainRows: SpecRow[] = [
    { label: 'Fuel Type', value: car.powertrain.fuelType },
    { label: 'Engine Architecture', value: car.powertrain.engineType ?? 'Pure Electric (Zero-ICE)' },
    {
      label: 'Engine Capacity',
      value: formatDisplacement(car.powertrain.displacementCc),
    },
    {
      label: 'Cylinders / Aspiration',
      value:
        car.powertrain.cylinders !== null
          ? `${car.powertrain.cylinders}-cyl · ${car.powertrain.aspiration ?? EM_DASH}`
          : car.powertrain.aspiration ?? EM_DASH,
    },
  ];
  if (car.powertrain.electric) {
    const bat = car.powertrain.electric.battery;
    powertrainRows.push(
      { label: 'Electric Motor(s)', value: car.powertrain.electric.motors },
      { label: 'Battery Chemistry', value: bat.chemistry },
      { label: 'Pack Architecture', value: bat.architecture },
      { label: 'Usable Capacity', value: formatBatterySummary(car) }
    );
    if (bat.grossKWh) {
      powertrainRows.push({
        label: 'Gross Capacity',
        value: `${bat.grossKWh.toFixed(1)} kWh (${formatThinNumber(bat.grossKWh * 1000)} Wh)`,
      });
    }
  }

  const outputRows: SpecRow[] = [
    { label: 'Peak Output', value: formatHpPsKw(car.output.hp) },
    { label: 'Peak Torque', value: formatTorque(car.output.torqueNm) },
    {
      label: 'Power / Torque RPM',
      value:
        car.output.powerRpm || car.output.torqueRpm
          ? `${car.output.powerRpm ? `${formatThinNumber(car.output.powerRpm)} rpm` : EM_DASH} · ${
              car.output.torqueRpm ?? EM_DASH
            }`
          : EM_DASH,
    },
    {
      label: 'Redline',
      value: car.output.redlineRpm ? `${formatThinNumber(car.output.redlineRpm)} rpm` : EM_DASH,
    },
    { label: '0–100 km/h', value: formatZeroTo100(car.performance.zeroTo100KmhSec) },
    { label: 'Top Speed', value: formatTopSpeed(car.performance.topSpeedKmh) },
    { label: 'Curb Weight', value: formatWeight(car.performance.curbWeightKg) },
  ];
  if (car.output.systemNote) {
    outputRows.push({ label: 'Powertrain Note', value: car.output.systemNote });
  }

  const drivetrainRows: SpecRow[] = [
    { label: 'Driven Wheels', value: formatDriveLabel(car.drivetrain.drive) },
    { label: 'Transmission Mode', value: car.transmission.mode },
    { label: 'Gearbox Type', value: car.transmission.label },
    {
      label: 'Limited-Slip Differential',
      value: car.lsd.hasLSD
        ? `Yes — ${car.lsd.type ?? 'LSD'}${car.lsd.location ? ` (${car.lsd.location})` : ''}`
        : car.lsd.unpublished
        ? 'Not published'
        : 'No — Open differential / torque vectoring only',
      callout: true,
      calloutTone: car.lsd.hasLSD ? 'accent' : 'neutral',
    },
  ];
  if (car.transmission.manualOffered !== undefined) {
    drivetrainRows.push({
      label: 'Manual Offered',
      value: car.transmission.manualOffered ? 'Yes' : 'No',
    });
  }
  if (car.drivetrain.note) {
    drivetrainRows.push({ label: 'Drivetrain Note', value: car.drivetrain.note });
  }
  if (car.lsd.note) {
    drivetrainRows.push({ label: 'Differential Note', value: car.lsd.note });
  }

  const rangeRows: SpecRow[] = [
    {
      label: 'Official / Est. Range',
      value: formatRange(car.rangeEfficiency.rangeKm, car.rangeEfficiency.basis),
    },
  ];
  if (car.rangeEfficiency.electricRangeKm !== undefined) {
    rangeRows.push({
      label: 'EV-Only Range',
      value: formatRange(car.rangeEfficiency.electricRangeKm, car.rangeEfficiency.basis),
    });
  }
  if (car.rangeEfficiency.lPer100km !== undefined) {
    rangeRows.push({
      label: 'Fuel Consumption',
      value: formatFuelConsumption(car.rangeEfficiency.lPer100km),
    });
  }
  if (car.rangeEfficiency.whPerKm !== undefined) {
    rangeRows.push({
      label: 'Energy Consumption',
      value: formatElectricConsumption(car.rangeEfficiency.whPerKm),
    });
  }

  const bodyRows: SpecRow[] = [
    { label: 'Body Style', value: car.bodyStyle },
    { label: 'Seat Layout', value: `${car.seats} (${car.seatCount} seats)` },
    { label: 'Door Windows', value: getWindowFrameLabel(car.id) },
    { label: 'Sunroof Status', value: car.sunroof.status },
    { label: 'Roof Construction', value: car.sunroof.roofType },
    { label: 'Sunroof Optional', value: car.sunroof.optional ? 'Optional' : 'Standard / Fixed' },
  ];

  const aeroRows: SpecRow[] = [
    {
      label: 'Drag Coefficient (Cd)',
      value: car.aero.cd !== null ? car.aero.cd.toFixed(2) : EM_DASH,
    },
    { label: 'Downforce', value: car.aero.downforce },
    {
      label: 'Active Aerodynamics',
      value: car.aero.activeAero.length > 0
          ? car.aero.activeAero.join(' · ')
          : car.aero.downforce === 'Not published'
          ? EM_DASH
          : 'Fixed aero',
    },
  ];
  if (car.aero.notes) {
    aeroRows.push({ label: 'Aero Note', value: car.aero.notes });
  }

  const tireRows: SpecRow[] = [
    { label: 'Front Tire Size', value: car.tires.front },
    { label: 'Rear Tire Size', value: car.tires.rear },
    { label: 'OEM Tire Model', value: car.tires.oemModel },
    { label: 'Compound', value: car.tires.compound },
    {
      label: 'Skidpad Lateral Grip',
      value:
        car.tires.skidpadG !== null
          ? `${car.tires.skidpadG.toFixed(2)} g${car.tires.skidpadNote ? ` (${car.tires.skidpadNote})` : ''}`
          : EM_DASH,
    },
  ];

  const pricingRows: SpecRow[] = [
    {
      label: 'Launch Price (USD)',
      value: formatPriceCompact(car.price.launchUSD, car.price.isEstimate),
    },
    { label: 'Pricing Basis', value: car.price.note },
    { label: 'Launch Year', value: String(car.launchYear) },
    { label: 'Production Run', value: car.productionYears },
  ];

  const ps = hpToPs(known(car.output.hp));
  const lbFt = nmToLbFt(known(car.output.torqueNm));
  const zeroToSixty = zeroTo100ToZeroTo60Approx(car.performance.zeroTo100KmhSec);
  const mph = kmhToMph(car.performance.topSpeedKmh);

  return (
    <div>
      {/* 1. Edge-to-edge ~70vh Detail Hero */}
      <section
        onPointerDown={(e) => {
          const target = e.target as HTMLElement | null;
          if (target?.closest('a, button[data-hero-control="true"]')) return;
          swipeStartRef.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={(e) => {
          if (!hasMultipleImages || !swipeStartRef.current) return;
          const dx = e.clientX - swipeStartRef.current.x;
          const dy = e.clientY - swipeStartRef.current.y;
          swipeStartRef.current = null;
          if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy)) {
            suppressClickRef.current = true;
            if (dx < 0) {
              setActiveImageIndex((prev) => (prev + 1) % galleryImages.length);
            } else {
              setActiveImageIndex(
                (prev) => (prev - 1 + galleryImages.length) % galleryImages.length
              );
            }
          }
        }}
        onPointerCancel={() => {
          swipeStartRef.current = null;
        }}
        className="relative flex min-h-[65vh] max-h-[820px] flex-col justify-between overflow-hidden border-b border-white/[0.08] bg-[#08090B]"
      >
        <div className="absolute inset-0">
          <CarImage
            car={car}
            variant="hero"
            srcs={getCarSlotImageSources(car, safeImageIndex)}
            loading={safeImageIndex === 0 ? 'eager' : 'lazy'}
            fetchPriority={safeImageIndex === 0 ? 'high' : undefined}
            viewNumber={safeImageIndex + 1}
            className="h-full w-full"
          />
        </div>

        <button
          type="button"
          onClick={() => {
            if (suppressClickRef.current) {
              suppressClickRef.current = false;
              return;
            }
            setLightboxOpen(true);
          }}
          aria-label={`Open full-size image lightbox for ${car.displayName}`}
          className="absolute inset-0 z-[5] cursor-zoom-in bg-transparent focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#5CFF3A]"
        />

        <div
          className="pointer-events-none absolute inset-x-0 top-0 z-[6] h-20 bg-gradient-to-b from-[#08090B]/75 to-transparent"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[6] h-56 sm:h-64 bg-gradient-to-t from-[#08090B] via-[#08090B]/80 to-transparent"
          aria-hidden="true"
        />

        {hasMultipleImages && (
          <div className="pointer-events-auto absolute top-16 right-4 z-20 flex items-center gap-1.5 sm:right-6 lg:right-8">
            <button
              type="button"
              data-hero-control="true"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex(
                  (prev) => (prev - 1 + galleryImages.length) % galleryImages.length
                );
              }}
              aria-label="Previous hero image"
              className="inline-flex h-8 w-8 items-center justify-center rounded-[2px] border border-white/20 bg-[#08090B]/90 text-[#F4F4F0] backdrop-blur-sm transition-colors hover:border-[#5CFF3A] hover:text-[#5CFF3A] cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <span className="pointer-events-none rounded-[2px] border border-white/15 bg-[#08090B]/90 px-2.5 py-1.5 font-mono-num text-[11px] leading-none text-[#F4F4F0] backdrop-blur-sm">
              {activeViewLabel ? (
                <>
                  <span className="text-[#5CFF3A]">{activeViewLabel}</span>
                  {' · '}
                </>
              ) : null}
              {safeImageIndex + 1} / {galleryImages.length}
            </span>

            <button
              type="button"
              data-hero-control="true"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev + 1) % galleryImages.length);
              }}
              aria-label="Next hero image"
              className="inline-flex h-8 w-8 items-center justify-center rounded-[2px] border border-white/20 bg-[#08090B]/90 text-[#F4F4F0] backdrop-blur-sm transition-colors hover:border-[#5CFF3A] hover:text-[#5CFF3A] cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}

        <button
          type="button"
          data-hero-control="true"
          onClick={(e) => {
            e.stopPropagation();
            setLightboxOpen(true);
          }}
          className="pointer-events-auto absolute top-28 right-4 sm:top-auto sm:bottom-4 sm:right-6 lg:right-8 z-20 inline-flex items-center gap-2 rounded-[2px] border border-white/20 bg-[#08090B]/90 px-3 py-2 font-mono-num text-[11px] uppercase tracking-[0.18em] text-[#F4F4F0] hover:border-[#5CFF3A] hover:text-[#5CFF3A] cursor-pointer"
        >
          <Maximize2 className="h-3.5 w-3.5" />
          <span>Zoom picture</span>
        </button>

        {/* Top bar: Full Lineup link + Breadcrumb */}
        <div className="pointer-events-none relative z-10 mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-4 px-4 pt-6 sm:px-6 lg:px-8">
          <Link
            to="/lineup"
            className="pointer-events-auto inline-flex items-center gap-2 font-mono-num text-[11px] uppercase tracking-[0.22em] text-[#F4F4F0] transition-colors hover:text-[#5CFF3A]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Full Lineup</span>
          </Link>

          <nav
            aria-label="Breadcrumb"
            className="pointer-events-auto flex items-center gap-2 font-mono-num text-[11px] text-[#F4F4F0]"
          >
            <Link to="/lineup" className="hover:text-[#5CFF3A] transition-colors">
              Lineup
            </Link>
            <span className="text-[#5CFF3A]">/</span>
            <Link
              to="/lineup"
              onClick={() => setGlobalBrand(car.brand)}
              className="hover:text-[#5CFF3A] transition-colors"
            >
              {brandMeta.shortName}
            </Link>
            <span className="text-[#5CFF3A]">/</span>
            <span className="text-[#F4F4F0] truncate max-w-[200px] sm:max-w-none">{car.model}</span>
          </nav>
        </div>

        {/* Bottom-left monumental title & actions */}
        <div className="pointer-events-none relative z-10 mx-auto w-full max-w-7xl px-4 pb-10 pt-20 sm:px-6 sm:pb-14 lg:px-8">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/lineup"
              onClick={() => setGlobalBrand(car.brand)}
              className="pointer-events-auto relative z-20 rounded-[2px] border border-white/20 bg-[#08090B]/85 px-2.5 py-1 font-mono-num text-[10px] font-semibold uppercase tracking-[0.16em] text-[#F4F4F0] transition-colors hover:border-[#5CFF3A] hover:text-[#5CFF3A]"
            >
              {brandMeta.name}
            </Link>
            {modelLineFamilyId ? (
              <Link
                to={`/icons/${modelLineFamilyId}`}
                className="pointer-events-auto relative z-20 rounded-[2px] border border-[#5CFF3A]/45 bg-[#08090B]/85 px-2.5 py-1 font-mono-num text-[10px] font-bold uppercase tracking-[0.16em] text-[#5CFF3A] transition-colors hover:border-[#5CFF3A] hover:bg-[#5CFF3A]/10"
              >
                {car.subBrand}
              </Link>
            ) : (
              <span
                onClick={(e) => e.stopPropagation()}
                className="pointer-events-auto relative z-20 rounded-[2px] border border-[#5CFF3A]/45 bg-[#08090B]/85 px-2.5 py-1 font-mono-num text-[10px] font-bold uppercase tracking-[0.16em] text-[#5CFF3A]"
              >
                {car.subBrand}
              </span>
            )}
            <span
              onClick={(e) => e.stopPropagation()}
              className="pointer-events-auto relative z-20 rounded-[2px] border border-white/15 bg-[#08090B]/80 px-2.5 py-1 font-mono-num text-[10px] uppercase tracking-[0.16em] text-[#F4F4F0]"
            >
              {car.generation}
            </span>
          </div>

          <p className="mt-4 inline-block rounded-[2px] bg-[#08090B]/70 px-2 py-0.5 font-mono-num text-[11px] uppercase tracking-[0.24em] text-[#5CFF3A]">
            {car.subBrand} · {car.tagline}
          </p>

          <h1 className="mt-2 font-display text-[clamp(3.2rem,8.5vw,7rem)] uppercase leading-[0.88] tracking-[0.02em] text-[#F4F4F0] [text-shadow:0_2px_18px_rgba(8,9,11,0.9)]">
            {modelLead && <>{modelLead} </>}
            <span className="text-[#5CFF3A]">{modelAccent}</span>
          </h1>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <p className="font-mono-num text-xs sm:text-sm text-[#F4F4F0]">
              {car.launchYear}
              <span className="mx-2.5 text-[#5CFF3A]">·</span>
              {car.bodyStyle}
              <span className="mx-2.5 text-[#5CFF3A]">·</span>
              {car.seats} seats
              <span className="mx-2.5 text-[#5CFF3A]">·</span>
              <strong className="text-[#F4F4F0]">
                {formatPriceCompact(car.price.launchUSD, car.price.isEstimate)}
              </strong>{' '}
              <span className="text-[#5CFF3A]">launch</span>
            </p>

            <div className="pointer-events-auto flex flex-wrap items-center gap-3">
              <button
                type="button"
                data-hero-control="true"
                onClick={() => toggleCar(car.id)}
                disabled={disabledAdd}
                className={`inline-flex items-center gap-2 rounded-[2px] px-5 py-2.5 font-mono-num text-[11px] uppercase tracking-[0.16em] transition-colors cursor-pointer ${
                  selected
                    ? 'bg-[#5CFF3A] text-[#08090B] font-semibold'
                    : disabledAdd
                    ? 'border border-[#FF4A0A]/40 bg-[#0D0E11] text-[#F4F4F0] line-through decoration-[#FF4A0A] cursor-not-allowed'
                    : 'btn-secondary'
                }`}
              >
                {selected ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                <span>{selected ? 'In compare' : 'Add to compare'}</span>
              </button>

              <Link
                to="/lineup"
                className="btn-secondary inline-flex items-center gap-2 rounded-[2px] px-4 py-2.5 text-[11px]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to lineup</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <ModelSwitcher carId={car.id} />

      {/* 2. Headline 4-col Stat Strip */}
      <section
        aria-label="Headline performance metrics"
        className="border-b border-white/[0.08] bg-[#0D0E11]"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-y divide-white/[0.08] sm:grid-cols-4 sm:divide-y-0">
          <div className="px-5 py-7 sm:px-6 lg:px-8">
            <p className="font-mono-num text-[10px] uppercase tracking-[0.22em] text-[#5CFF3A]">
              Horsepower
            </p>
            <p className="mt-2 font-display text-4xl leading-none text-[#F4F4F0] sm:text-5xl">
              {formatThinNumber(known(car.output.hp))}
              <span className="ml-1.5 font-mono-num text-xs font-normal text-[#F4F4F0]">hp</span>
            </p>
            <p className="mt-1.5 font-mono-num text-[11px] text-[#F4F4F0]">
              {formatThinNumber(ps)} PS
            </p>
          </div>

          <div className="px-5 py-7 sm:px-6 lg:px-8">
            <p className="font-mono-num text-[10px] uppercase tracking-[0.22em] text-[#5CFF3A]">
              Torque
            </p>
            <p className="mt-2 font-display text-4xl leading-none text-[#F4F4F0] sm:text-5xl">
              {formatThinNumber(known(car.output.torqueNm))}
              <span className="ml-1.5 font-mono-num text-xs font-normal text-[#F4F4F0]">Nm</span>
            </p>
            <p className="mt-1.5 font-mono-num text-[11px] text-[#F4F4F0]">
              {formatThinNumber(lbFt)} lb-ft
            </p>
          </div>

          <div className="px-5 py-7 sm:px-6 lg:px-8">
            <p className="font-mono-num text-[10px] uppercase tracking-[0.22em] text-[#5CFF3A]">
              0–100 km/h
            </p>
            <p className="mt-2 font-display text-4xl leading-none text-[#F4F4F0] sm:text-5xl">
              {car.performance.zeroTo100KmhSec !== null
                ? car.performance.zeroTo100KmhSec.toFixed(1)
                : EM_DASH}
              {car.performance.zeroTo100KmhSec !== null && (
                <span className="ml-1 font-mono-num text-xs font-normal text-[#F4F4F0]">s</span>
              )}
            </p>
            <p className="mt-1.5 font-mono-num text-[11px] text-[#F4F4F0]">
              {zeroToSixty !== null ? `≈${zeroToSixty.toFixed(1)} s 0–60 mph` : EM_DASH}
            </p>
          </div>

          <div className="px-5 py-7 sm:px-6 lg:px-8">
            <p className="font-mono-num text-[10px] uppercase tracking-[0.22em] text-[#5CFF3A]">
              Top speed
            </p>
            <p className="mt-2 font-display text-4xl leading-none text-[#F4F4F0] sm:text-5xl">
              {car.performance.topSpeedKmh !== null
                ? formatThinNumber(car.performance.topSpeedKmh)
                : EM_DASH}
              {car.performance.topSpeedKmh !== null && (
                <span className="ml-1.5 font-mono-num text-xs font-normal text-[#F4F4F0]">
                  km/h
                </span>
              )}
            </p>
            <p className="mt-1.5 font-mono-num text-[11px] text-[#F4F4F0]">
              {mph !== null ? `${formatThinNumber(mph)} mph` : EM_DASH}
            </p>
          </div>
        </div>
      </section>

      {/* Gallery thumbnail strip (shown only when >1 image exists) */}
      {hasMultipleImages && (
        <section
          aria-label="Vehicle photo gallery"
          className="border-b border-white/[0.08] bg-[#08090B]"
        >
          <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
            <div
              className={`flex gap-3 overflow-x-auto pb-1 sm:grid sm:overflow-visible sm:pb-0 ${
                galleryImages.length > 4 ? 'sm:grid-cols-5' : 'sm:grid-cols-4'
              }`}
            >
              {galleryImages.map((url, idx) => {
                const isActive = idx === safeImageIndex;
                const localPath = getImagePath(car);
                const thumbSrcs = url === localPath ? [localPath] : [url, localPath];
                const viewLabel = galleryLabels[idx] ?? null;
                return (
                  <button
                    key={`${url}-${idx}`}
                    type="button"
                    onClick={() => setActiveImageIndex(idx)}
                    aria-label={
                      viewLabel
                        ? `View ${viewLabel} (${idx + 1} of ${galleryImages.length}) for ${car.displayName}`
                        : `View image ${idx + 1} of ${galleryImages.length} for ${car.displayName}`
                    }
                    aria-pressed={isActive}
                    className={`group flex w-36 shrink-0 flex-col overflow-hidden rounded-[2px] bg-[#0C0D10] text-left cursor-pointer transition-colors sm:w-full ${
                      isActive
                        ? 'outline-2 outline-[#5CFF3A] border border-[#5CFF3A]'
                        : 'border border-white/15 hover:border-white/45'
                    }`}
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden">
                      <SmartImage
                        src={thumbSrcs}
                        loading="lazy"
                        brand={brandMeta.shortName}
                        model={car.model}
                        viewNumber={idx + 1}
                        alt={
                          viewLabel
                            ? `${car.displayName} — ${viewLabel}`
                            : `${car.displayName} — view ${idx + 1}`
                        }
                        className="h-full w-full"
                      />
                    </div>
                    {viewLabel && (
                      <span className="block w-full truncate border-t border-white/[0.08] bg-[#0D0E11] px-2 py-1 font-mono-num text-[10px] uppercase tracking-[0.14em] text-[#5CFF3A]">
                        {viewLabel}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 3. IN BRIEF + Callouts + SPEC SHEET over subtle square grid */}
      <div className="relative bg-[#08090B]">
        <div
          className="pointer-events-none absolute inset-0 apex-grid-bg opacity-65"
          aria-hidden="true"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          {/* IN BRIEF */}
          <Reveal>
            <SectionHeading
              kicker={`${brandMeta.shortName} · ${car.productionYears}`}
              lead="In"
              accentWord="Brief"
              accentColor="green"
            />
            <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#F4F4F0]">
              {car.tagline}. Launched in {car.launchYear} ({car.bodyStyle}, {car.seats} seats) with{' '}
              {powertrainBrief}
              {car.drivetrain.drive === 'Not published'
                ? '. Technical figures were not published.'
                : `, sending power to ${formatDriveLabel(car.drivetrain.drive)} via ${car.transmission.label}.`}
            </p>
          </Reveal>

          {/* HEADLIGHT DESIGN — prominent full-width highlight block */}
          <Reveal delay={60} className="mt-10">
            <HeadlightBlock car={car} />
          </Reveal>

          {/* AERODYNAMICS (green left border) & LSD (orange left border) callout blocks */}
          <Reveal delay={100}>
            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
              <section
                aria-label="Aerodynamics overview"
                className="rounded-[2px] border border-white/[0.1] border-l-4 border-l-[#5CFF3A] bg-[#0D0E11] p-6 sm:p-7"
              >
                <div className="flex items-center gap-2.5">
                  <Wind className="h-5 w-5 text-[#5CFF3A]" aria-hidden="true" />
                  <h2 className="font-display text-2xl uppercase tracking-[0.04em] text-[#F4F4F0] sm:text-3xl">
                    Aerodynamics
                  </h2>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#F4F4F0]">
                  {car.aero.downforce}
                  {car.aero.cd !== null ? ` · Drag coefficient ${car.aero.cd.toFixed(2)} Cd.` : '.'}
                </p>
                {car.aero.activeAero.length > 0 && (
                  <p className="mt-2 font-mono-num text-xs text-[#F4F4F0]">
                    {car.aero.activeAero.join(' · ')}
                  </p>
                )}
                {car.aero.notes && (
                  <p className="mt-2 text-xs leading-relaxed text-[#F4F4F0]">{car.aero.notes}</p>
                )}
              </section>

              <section
                aria-label="Limited-slip differential overview"
                className="rounded-[2px] border border-white/[0.1] border-l-4 border-l-[#FF4A0A] bg-[#0D0E11] p-6 sm:p-7"
              >
                <div className="flex items-center gap-2.5">
                  <Cog className="h-5 w-5 text-[#FF4A0A]" aria-hidden="true" />
                  <h2 className="font-display text-2xl uppercase tracking-[0.04em] text-[#F4F4F0] sm:text-3xl">
                    Limited-Slip Differential
                  </h2>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#F4F4F0]">
                  {car.lsd.hasLSD
                    ? `${car.lsd.type ?? 'Limited-slip differential'}${
                        car.lsd.location ? ` (${car.lsd.location})` : ''
                      }`
                    : car.lsd.unpublished
                    ? 'Not published'
                    : 'Open differential / electronic torque vectoring'}
                </p>
                {car.lsd.note && (
                  <p className="mt-2 text-xs leading-relaxed text-[#F4F4F0]">{car.lsd.note}</p>
                )}
              </section>
            </div>
          </Reveal>

          {/* SPEC SHEET grid (all 8 panels preserved with complete rows) */}
          <div className="mt-16">
            <Reveal>
              <SectionHeading
                kicker="Complete Technical Data"
                lead="Spec"
                accentWord="Sheet"
                accentColor="green"
              />
            </Reveal>

            <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
              <SpecPanel title="Powertrain" rows={powertrainRows} />
              <SpecPanel title="Output & Performance" rows={outputRows} />
              <SpecPanel title="Drivetrain & Transmission" rows={drivetrainRows} />
              <SpecPanel title="Range & Efficiency" rows={rangeRows} />
              <SpecPanel title="Body & Cabin" rows={bodyRows} />
              <SpecPanel title="Aerodynamics" rows={aeroRows} />
              <SpecPanel title="Tires & Grip" rows={tireRows} />
              <SpecPanel
                title="Pricing"
                rows={pricingRows}
                footnote={car.price.note}
              />
            </div>
          </div>

          {/* Same-family strip */}
          {sameFamilyCars.length > 0 && (
            <section className="mt-20 border-t border-white/[0.08] pt-12">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="font-mono-num text-[10px] uppercase tracking-[0.24em] text-[#5CFF3A]">
                    Model line
                  </p>
                  <h2 className="mt-1.5 font-display text-3xl uppercase tracking-[0.02em] text-[#F4F4F0] sm:text-4xl">
                    More from{' '}
                    <span className="text-[#5CFF3A]">
                      {seriesName ?? car.familyLabel ?? car.model}
                    </span>
                  </h2>
                </div>
                {modelLineFamilyId && (
                  <Link
                    to={`/icons/${modelLineFamilyId}`}
                    className="font-mono-num text-[11px] uppercase tracking-[0.18em] text-[#5CFF3A] hover:text-[#F4F4F0] transition-colors"
                  >
                    View family →
                  </Link>
                )}
              </div>

              <div className="mt-7">
                <CarGrid cars={sameFamilyCars} />
              </div>
            </section>
          )}

          {/* More from Brand */}
          {moreBrandCars.length > 0 && (
            <section className="mt-16 border-t border-white/[0.08] pt-12">
              <h2 className="font-display text-3xl uppercase tracking-[0.02em] text-[#F4F4F0] sm:text-4xl">
                More from <span className="text-[#5CFF3A]">{brandMeta.shortName}</span>
              </h2>
              <div className="mt-7">
                <CarGrid cars={moreBrandCars} />
              </div>
            </section>
          )}
        </div>
      </div>

      {/* 4. Full-width Prev / NEXT CAR navigation bar */}
      {(prevCar || nextCar) && (
        <nav
          aria-label="Adjacent cars navigation"
          className="border-t border-white/[0.08] bg-[#0D0E11]"
        >
          <div className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-white/[0.08] sm:grid-cols-2 sm:divide-x sm:divide-y-0">
            {prevCar ? (
              <Link
                to={`/lineup/${prevCar.id}`}
                className="group flex items-center gap-4 px-5 py-8 transition-colors hover:bg-white/[0.02] sm:px-6 lg:px-8"
              >
                <ArrowLeft className="h-5 w-5 shrink-0 text-[#F4F4F0] transition-transform duration-200 group-hover:-translate-x-1 group-hover:text-[#5CFF3A]" />
                <div className="min-w-0">
                  <p className="font-mono-num text-[10px] uppercase tracking-[0.22em] text-[#5CFF3A]">
                    Previous car
                  </p>
                  <p className="mt-1 truncate font-display text-2xl uppercase tracking-[0.02em] text-[#F4F4F0] transition-colors group-hover:text-[#5CFF3A] sm:text-3xl">
                    {prevCar.displayName}
                  </p>
                </div>
              </Link>
            ) : (
              <div className="hidden sm:block" />
            )}

            {nextCar ? (
              <Link
                to={`/lineup/${nextCar.id}`}
                className="group flex items-center justify-end gap-4 px-5 py-8 text-right transition-colors hover:bg-white/[0.02] sm:px-6 lg:px-8"
              >
                <div className="min-w-0">
                  <p className="font-mono-num text-[10px] uppercase tracking-[0.22em] text-[#5CFF3A]">
                    Next car
                  </p>
                  <p className="mt-1 truncate font-display text-2xl uppercase tracking-[0.02em] text-[#F4F4F0] transition-colors group-hover:text-[#5CFF3A] sm:text-3xl">
                    {nextCar.displayName}
                  </p>
                </div>
                <ArrowRight className="h-5 w-5 shrink-0 text-[#F4F4F0] transition-transform duration-200 group-hover:translate-x-1 group-hover:text-[#5CFF3A]" />
              </Link>
            ) : (
              <div className="hidden sm:block" />
            )}
          </div>
        </nav>
      )}

      <ImageLightbox
        car={car}
        images={galleryImages}
        labels={galleryLabels}
        activeIndex={safeImageIndex}
        isOpen={lightboxOpen}
        onChangeIndex={setActiveImageIndex}
        onClose={() => setLightboxOpen(false)}
      />
    </div>
  );
}
