import type { Car, DriveType } from '../types/car';
import {
  EM_DASH,
  ccToLitres,
  formatMahApprox,
  formatThinNumber,
  formatUsd,
  hpToKw,
  hpToPs,
  kmToMiles,
  known,
  kmhToMph,
  kWhToWh,
  lPer100kmToMpgUs,
  nmToLbFt,
  whPerKmToMpge,
  whPerKmToWhPerMi,
  zeroTo100ToZeroTo60Approx,
} from './units';

export function getDriveLayout(drive: DriveType): '2WD' | '4WD' | null {
  if (drive === 'Not published') return null;
  return drive === 'RWD' || drive === 'FWD' ? '2WD' : '4WD';
}

export function formatDriveLabel(drive: DriveType): string {
  const layout = getDriveLayout(drive);
  return layout ? `${layout} (${drive})` : drive;
}

export function formatDisplacement(cc: number | null): string {
  if (cc === null) return EM_DASH;
  const litres = ccToLitres(cc);
  return `${litres !== null ? litres.toFixed(1) : EM_DASH} L (${formatThinNumber(cc)} cc)`;
}

export function formatBatterySummary(car: Car): string {
  const bat = car.powertrain.electric?.battery;
  if (!bat) return EM_DASH;
  const wh = kWhToWh(bat.usableKWh);
  return `${bat.usableKWh.toFixed(1)} kWh (${formatThinNumber(wh)} Wh · ${formatMahApprox(bat.usableKWh, bat.nominalVoltageV)})`;
}

export function formatHpPsKw(hp: number): string {
  if (!known(hp)) return EM_DASH;
  const ps = hpToPs(hp);
  const kw = hpToKw(hp);
  return `${formatThinNumber(hp)} hp · ${formatThinNumber(ps)} PS · ${formatThinNumber(kw)} kW`;
}

export function formatTorque(nm: number): string {
  if (!known(nm)) return EM_DASH;
  const lbFt = nmToLbFt(nm);
  return `${formatThinNumber(nm)} Nm (${formatThinNumber(lbFt)} lb-ft)`;
}

export function formatZeroTo100(sec: number | null): string {
  if (sec === null) return EM_DASH;
  const sixty = zeroTo100ToZeroTo60Approx(sec);
  return `${sec.toFixed(1)} s (≈${sixty?.toFixed(1)} s 0–60 mph)`;
}

export function formatTopSpeed(kmh: number | null): string {
  if (kmh === null) return EM_DASH;
  const mph = kmhToMph(kmh);
  return `${formatThinNumber(kmh)} km/h (${formatThinNumber(mph)} mph)`;
}

export function formatRange(rangeKm: number, basis: string): string {
  if (!known(rangeKm)) return EM_DASH;
  const mi = kmToMiles(rangeKm);
  return `${formatThinNumber(rangeKm)} km (${formatThinNumber(mi)} mi) · ${basis}`;
}

export function formatFuelConsumption(lPer100km?: number): string {
  if (lPer100km === undefined || lPer100km === null) return EM_DASH;
  const mpg = lPer100kmToMpgUs(lPer100km);
  return `${lPer100km.toFixed(1)} L/100 km (${mpg ? mpg.toFixed(1) : EM_DASH} MPG US)`;
}

export function formatElectricConsumption(whPerKm?: number): string {
  if (whPerKm === undefined || whPerKm === null) return EM_DASH;
  const whMi = whPerKmToWhPerMi(whPerKm);
  const mpge = whPerKmToMpge(whPerKm);
  return `${formatThinNumber(whPerKm)} Wh/km (${formatThinNumber(whMi)} Wh/mi · ${mpge ? Math.round(mpge) : EM_DASH} MPGe)`;
}

export function formatWeight(kg: number | null): string {
  if (kg === null) return EM_DASH;
  const lbs = kg * 2.20462;
  return `${formatThinNumber(kg)} kg (${formatThinNumber(lbs)} lb)`;
}

export function formatPriceCompact(usd: number, isEstimate: boolean): string {
  if (!known(usd)) return EM_DASH;
  return `${isEstimate ? '≈' : ''}${formatUsd(usd)}`;
}
