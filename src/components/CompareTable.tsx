import { X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getBrandMeta } from '../data/brands';
import { getWindowFrameLabel } from '../data/windowFrames';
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
import { EM_DASH, formatThinNumber, known } from '../lib/units';
import type { Car } from '../types/car';
import { CarImage } from './CarImage';

interface CompareTableProps {
  cars: Car[];
  onRemoveCar: (id: string) => void;
  highlightBest: boolean;
  differencesOnly: boolean;
}

interface CompareRowDef {
  label: string;
  getValue: (car: Car) => string;
  getNumeric?: (car: Car) => number | null;
  prefer?: 'higher' | 'lower';
}

interface CompareSectionDef {
  title: string;
  rows: CompareRowDef[];
}

const SECTIONS: CompareSectionDef[] = [
  {
    title: 'Overview & Pricing',
    rows: [
      { label: 'Brand', getValue: (c) => getBrandMeta(c.brand).name },
      { label: 'Launch Year', getValue: (c) => String(c.launchYear), getNumeric: (c) => c.launchYear, prefer: 'higher' },
      { label: 'Production', getValue: (c) => c.productionYears },
      {
        label: 'Launch Price (USD)',
        getValue: (c) =>
          known(c.price.launchUSD)
            ? `${formatPriceCompact(c.price.launchUSD, c.price.isEstimate)} — ${c.price.note}`
            : c.price.note,
        getNumeric: (c) => known(c.price.launchUSD),
        prefer: 'lower',
      },
    ],
  },
  {
    title: 'Headlight Design',
    rows: [
      { label: 'Signature Shape', getValue: (c) => c.headlights.signature },
      { label: 'Lighting Technology', getValue: (c) => c.headlights.technology.join(' · ') },
      { label: 'Housing Geometry', getValue: (c) => c.headlights.housingGeometry },
      { label: 'DRL Signature', getValue: (c) => c.headlights.drlSignature },
    ],
  },
  {
    title: 'Powertrain',
    rows: [
      { label: 'Fuel Type', getValue: (c) => c.powertrain.fuelType },
      { label: 'Engine Architecture', getValue: (c) => c.powertrain.engineType ?? 'Pure Electric' },
      {
        label: 'Engine Capacity',
        getValue: (c) => formatDisplacement(c.powertrain.displacementCc),
        getNumeric: (c) => c.powertrain.displacementCc,
        prefer: 'higher',
      },
      {
        label: 'Aspiration',
        getValue: (c) => c.powertrain.aspiration ?? EM_DASH,
      },
      {
        label: 'Electric Motors',
        getValue: (c) => c.powertrain.electric?.motors ?? EM_DASH,
      },
      {
        label: 'Battery Capacity (kWh · Wh · mAh)',
        getValue: (c) => formatBatterySummary(c),
        getNumeric: (c) => c.powertrain.electric?.battery.usableKWh ?? null,
        prefer: 'higher',
      },
      {
        label: 'Battery Chemistry & Voltage',
        getValue: (c) =>
          c.powertrain.electric
            ? `${c.powertrain.electric.battery.chemistry} · ${c.powertrain.electric.battery.architecture}`
            : EM_DASH,
      },
    ],
  },
  {
    title: 'Output & Performance',
    rows: [
      { label: 'Power (hp · PS · kW)', getValue: (c) => formatHpPsKw(c.output.hp), getNumeric: (c) => known(c.output.hp), prefer: 'higher' },
      { label: 'Torque (Nm · lb-ft)', getValue: (c) => formatTorque(c.output.torqueNm), getNumeric: (c) => known(c.output.torqueNm), prefer: 'higher' },
      { label: 'Redline', getValue: (c) => (c.output.redlineRpm ? `${formatThinNumber(c.output.redlineRpm)} rpm` : EM_DASH), getNumeric: (c) => c.output.redlineRpm ?? null, prefer: 'higher' },
      { label: '0–100 km/h (0–60 mph)', getValue: (c) => formatZeroTo100(c.performance.zeroTo100KmhSec), getNumeric: (c) => c.performance.zeroTo100KmhSec, prefer: 'lower' },
      { label: 'Top Speed', getValue: (c) => formatTopSpeed(c.performance.topSpeedKmh), getNumeric: (c) => c.performance.topSpeedKmh, prefer: 'higher' },
      { label: 'Curb Weight', getValue: (c) => formatWeight(c.performance.curbWeightKg), getNumeric: (c) => c.performance.curbWeightKg, prefer: 'lower' },
    ],
  },
  {
    title: 'Drivetrain & Transmission',
    rows: [
      { label: 'Driven Wheels', getValue: (c) => formatDriveLabel(c.drivetrain.drive) },
      { label: 'Transmission Mode', getValue: (c) => c.transmission.mode },
      { label: 'Gearbox', getValue: (c) => c.transmission.label },
      {
        label: 'Limited-Slip Differential',
        getValue: (c) =>
          c.lsd.hasLSD
            ? `Yes — ${c.lsd.type ?? 'LSD'}${c.lsd.location ? ` (${c.lsd.location})` : ''}`
            : c.lsd.unpublished
            ? 'Not published'
            : 'No (Open differential)',
      },
    ],
  },
  {
    title: 'Range & Efficiency',
    rows: [
      {
        label: 'Range (km · mi)',
        getValue: (c) => formatRange(c.rangeEfficiency.rangeKm, c.rangeEfficiency.basis),
        getNumeric: (c) => known(c.rangeEfficiency.rangeKm),
        prefer: 'higher',
      },
      {
        label: 'Fuel Consumption',
        getValue: (c) => formatFuelConsumption(c.rangeEfficiency.lPer100km),
        getNumeric: (c) => c.rangeEfficiency.lPer100km ?? null,
        prefer: 'lower',
      },
      {
        label: 'Electric Consumption',
        getValue: (c) => formatElectricConsumption(c.rangeEfficiency.whPerKm),
        getNumeric: (c) => c.rangeEfficiency.whPerKm ?? null,
        prefer: 'lower',
      },
    ],
  },
  {
    title: 'Body & Cabin',
    rows: [
      { label: 'Body Style', getValue: (c) => c.bodyStyle },
      { label: 'Seats', getValue: (c) => c.seats },
      { label: 'Door Windows', getValue: (c) => getWindowFrameLabel(c.id) },
      { label: 'Sunroof', getValue: (c) => `${c.sunroof.status} (${c.sunroof.roofType})` },
    ],
  },
  {
    title: 'Aerodynamics & Tires',
    rows: [
      { label: 'Drag Coefficient (Cd)', getValue: (c) => (c.aero.cd !== null ? c.aero.cd.toFixed(2) : EM_DASH), getNumeric: (c) => c.aero.cd, prefer: 'lower' },
      { label: 'Downforce', getValue: (c) => c.aero.downforce },
      { label: 'Active Aero', getValue: (c) => (c.aero.activeAero.length > 0 ? c.aero.activeAero.join(', ') : EM_DASH) },
      { label: 'Front / Rear Tires', getValue: (c) => `F: ${c.tires.front} · R: ${c.tires.rear}` },
      { label: 'OEM Tire', getValue: (c) => `${c.tires.oemModel} (${c.tires.compound})` },
      { label: 'Skidpad Grip', getValue: (c) => (c.tires.skidpadG !== null ? `${c.tires.skidpadG.toFixed(2)} g` : EM_DASH), getNumeric: (c) => c.tires.skidpadG, prefer: 'higher' },
    ],
  },
];

function getWinningIds(cars: Car[], row: CompareRowDef): Set<string> {
  const winners = new Set<string>();
  if (!row.getNumeric || !row.prefer || cars.length < 2) return winners;

  const valid = cars
    .map((car) => ({ id: car.id, val: row.getNumeric!(car) }))
    .filter((item): item is { id: string; val: number } => item.val !== null && !Number.isNaN(item.val));

  if (valid.length < 2) return winners;

  const allEqual = valid.every((v) => v.val === valid[0].val);
  if (allEqual) return winners;

  const target =
    row.prefer === 'higher'
      ? Math.max(...valid.map((v) => v.val))
      : Math.min(...valid.map((v) => v.val));

  for (const item of valid) {
    if (item.val === target) winners.add(item.id);
  }
  return winners;
}

export function CompareTable({
  cars,
  onRemoveCar,
  highlightBest,
  differencesOnly,
}: CompareTableProps) {
  return (
    <div className="overflow-x-auto rounded-[2px] border border-white/[0.08] bg-[#0C0D10]">
      <table className="w-full min-w-[680px] border-collapse text-left">
        <thead>
          <tr className="border-b border-white/[0.08] bg-[#0D0E11]">
            <th className="sticky left-0 z-20 w-52 min-w-[180px] border-r border-white/[0.08] bg-[#0D0E11] p-5 align-bottom">
              <span className="font-mono-num text-[10px] uppercase tracking-[0.22em] text-[#5CFF3A]">
                Specification
              </span>
            </th>
            {cars.map((car) => (
              <th
                key={car.id}
                className="min-w-[230px] border-r border-white/[0.08] last:border-r-0 p-5 align-top"
              >
                <div className="mb-3 flex items-start justify-between gap-2">
                  <span className="rounded-[2px] border border-[#5CFF3A]/40 bg-[#5CFF3A]/10 px-2 py-0.5 font-mono-num text-[10px] font-semibold uppercase tracking-[0.14em] text-[#5CFF3A]">
                    {car.subBrand}
                  </span>
                  <button
                    type="button"
                    onClick={() => onRemoveCar(car.id)}
                    aria-label={`Remove ${car.displayName} from comparison`}
                    className="rounded-[2px] border border-white/15 p-1 text-[#F4F4F0] transition-colors hover:border-[#FF4A0A] hover:text-white cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                <Link to={`/lineup/${car.id}`} className="group block">
                  <div className="aspect-[16/10] w-full overflow-hidden rounded-[2px] border border-white/[0.08]">
                    <CarImage car={car} variant="card" className="h-full w-full" />
                  </div>
                  <p className="mt-3 font-mono-num text-[10px] uppercase tracking-[0.18em] text-[#5CFF3A]">
                    {getBrandMeta(car.brand).shortName} · {car.launchYear}
                  </p>
                  <p className="mt-1 font-display text-2xl uppercase leading-[0.94] tracking-[0.02em] text-[#F4F4F0] transition-colors group-hover:text-[#5CFF3A]">
                    {car.displayName}
                  </p>
                </Link>
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {SECTIONS.map((section) => {
            const visibleRows = differencesOnly
              ? section.rows.filter((row) => {
                  const vals = cars.map((c) => row.getValue(c));
                  return new Set(vals).size > 1;
                })
              : section.rows;

            if (visibleRows.length === 0) return null;

            return (
              <FragmentRows
                key={section.title}
                sectionTitle={section.title}
                rows={visibleRows}
                cars={cars}
                highlightBest={highlightBest}
              />
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function FragmentRows({
  sectionTitle,
  rows,
  cars,
  highlightBest,
}: {
  sectionTitle: string;
  rows: CompareRowDef[];
  cars: Car[];
  highlightBest: boolean;
}) {
  return (
    <>
      <tr className="border-y border-white/[0.08] bg-[#08090B]">
        <th
          colSpan={cars.length + 1}
          className="px-5 py-3 font-display text-xl uppercase tracking-[0.04em] text-[#5CFF3A]"
        >
          {sectionTitle}
        </th>
      </tr>
      {rows.map((row) => {
        const winners = highlightBest ? getWinningIds(cars, row) : new Set<string>();
        return (
          <tr key={row.label} className="border-b border-white/[0.06] hover:bg-white/[0.02]">
            <th
              scope="row"
              className="sticky left-0 z-10 border-r border-white/[0.08] bg-[#0C0D10] px-5 py-3.5 font-mono-num text-xs font-medium text-[#5CFF3A] align-top"
            >
              {row.label}
            </th>
            {cars.map((car) => {
              const isWinner = winners.has(car.id);
              return (
                <td
                  key={car.id}
                  className={`border-r border-white/[0.06] last:border-r-0 px-5 py-3.5 font-mono-num text-xs leading-relaxed align-top ${
                    isWinner
                      ? 'bg-[#5CFF3A]/10 font-semibold text-[#5CFF3A] ring-1 ring-inset ring-[#5CFF3A]/40'
                      : 'text-[#F4F4F0]'
                  }`}
                >
                  {row.getValue(car)}
                </td>
              );
            })}
          </tr>
        );
      })}
    </>
  );
}
