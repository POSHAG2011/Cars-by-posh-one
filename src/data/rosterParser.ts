import type {
  BodyStyle,
  BrandId,
  Car,
  DriveType,
  FuelType,
  GearboxArchitecture,
  SeatLayout,
} from '../types/car';

// Roster line format: 23 fields separated by "|", sub-fields separated by ";", list items separated by "~".
// A "-" or empty value means "not available".

const FUEL: Record<string, FuelType> = {
  Petrol: 'Petrol',
  Diesel: 'Diesel',
  Hybrid: 'Hybrid',
  PHEV: 'Plug-in Hybrid',
  Electric: 'Electric',
};
const BODY: BodyStyle[] = ['Sedan', 'SUV', 'Hatchback', 'Convertible', 'Coupe', 'Wagon', 'Hypercar'];
const SEATS: Record<string, number> = { '2': 2, '2+2': 4, '4': 4, '5': 5, '7': 7 };
const DRIVES: DriveType[] = ['RWD', 'FWD', 'AWD', '4WD', 'Not published'];
const GEARBOXES: GearboxArchitecture[] = [
  'Manual',
  'DCT',
  'PDK',
  'Torque-Converter Automatic',
  'Single-Clutch Automated Manual',
  'Multi-Clutch',
  'EV Direct-Drive',
  'EV Two-Speed',
];
const BASES = ['WLTP', 'EPA', 'CLTC', 'NEDC', 'Estimated'] as const;

const blank = (s: string | undefined): boolean => s === undefined || s.trim() === '' || s.trim() === '-';
const text = (s: string | undefined, fallback = '—'): string => (blank(s) ? fallback : (s as string).trim());
const num = (s: string | undefined): number | null => {
  if (blank(s)) return null;
  const n = Number((s as string).trim());
  return Number.isFinite(n) ? n : null;
};
const list = (s: string | undefined): string[] =>
  blank(s) ? [] : (s as string).split('~').map((t) => t.trim()).filter(Boolean);
const parts = (s: string, n: number): string[] => {
  const p = s.split(';').map((t) => t.trim());
  while (p.length < n) p.push('');
  return p;
};
const thousands = (s: string): string => s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const rpmText = (s: string | undefined): string | undefined =>
  blank(s) ? undefined : `${(s as string).split('-').map((t) => thousands(t.trim())).join('–')} rpm`;
const need = <T,>(v: T | null, what: string, slug: string): T => {
  if (v === null || v === undefined) throw new Error(`Roster "${slug}": missing required value ${what}`);
  return v;
};
const oneOf = <T extends string>(v: string, allowed: readonly T[], what: string, slug: string): T => {
  if (!(allowed as readonly string[]).includes(v)) {
    throw new Error(`Roster "${slug}": invalid ${what} "${v}" (allowed: ${allowed.join(', ')})`);
  }
  return v as T;
};

export function parseRosterLine(brand: BrandId, line: string): Car {
  const f = line.split('|');
  if (f.length !== 23) throw new Error(`Roster line has ${f.length} fields, expected 23: ${line.slice(0, 60)}...`);
  const slug = f[0].trim();

  const [displayName, model, generation, trim] = parts(f[1], 4);
  const seats = oneOf(f[7].trim(), Object.keys(SEATS) as SeatLayout[], 'seats', slug);
  const fuel = FUEL[f[8].trim()];
  if (!fuel) throw new Error(`Roster "${slug}": invalid fuel "${f[8]}"`);

  const [engType, cyl, asp, cc] = blank(f[9]) ? ['', '', '', ''] : parts(f[9], 4);
  const [motors, chem, arch, usable, gross, nomV] = blank(f[10]) ? ['', '', '', '', '', ''] : parts(f[10], 6);
  const [hp, nm, powerRpm, torqueRpm, redline, sysNote] = parts(f[11], 6);
  const [zero, top, kg] = parts(f[12], 3);
  const [drive, driveNote] = parts(f[13], 2);
  const [gMode, gArch, gears, gLabel, gManual] = parts(f[14], 5);
  const [lsdYN, lsdType, lsdLoc, lsdNote] = parts(f[15], 4);
  const [rangeKm, basis, lPer100, whPerKm, elecKm] = parts(f[16], 5);
  const [roofCode, roofType, roofOpt] = parts(f[17], 3);
  const [cd, downforce, activeAero, aeroNotes] = parts(f[18], 4);
  const [tFront, tRear, tModel, tCompound, skid, skidNote] = parts(f[19], 6);
  const [hlSig, hlHousing, hlTech, hlDrl, hlHi, hlNote] = parts(f[20], 6);
  const [usd, priceNote, priceFlag] = parts(f[21], 3);
  const [familyId, familyLabel, familyCode] = blank(f[22]) ? ['', '', ''] : parts(f[22], 3);

  const car: Car = {
    id: `${brand}-${slug}`,
    slug,
    brand,
    subBrand: text(f[5]),
    model: text(model),
    displayName: text(displayName),
    generation: text(generation),
    trim: text(trim),
    ...(familyCode ? { generationCode: familyCode } : {}),
    ...(familyId ? { familyId, familyLabel } : {}),
    launchYear: need(num(f[2]), 'launchYear', slug),
    productionYears: text(f[3]),
    tagline: text(f[4]),
    bodyStyle: oneOf(f[6].trim() as BodyStyle, BODY, 'body style', slug),
    seats,
    seatCount: SEATS[seats],
    price: {
      launchUSD: need(num(usd), 'price', slug),
      note: text(priceNote),
      isEstimate: priceFlag.trim() !== 'V',
    },
    powertrain: {
      fuelType: fuel,
      engineType: blank(engType) ? null : engType,
      cylinders: num(cyl),
      aspiration: blank(asp) ? null : asp,
      displacementCc: num(cc),
      ...(blank(f[10])
        ? {}
        : {
            electric: {
              motors: text(motors),
              battery: {
                chemistry: text(chem),
                architecture: text(arch, 'Lithium-ion pack'),
                usableKWh: need(num(usable), 'usable kWh', slug),
                ...(num(gross) !== null ? { grossKWh: num(gross) as number } : {}),
                nominalVoltageV: need(num(nomV), 'nominal voltage', slug),
              },
            },
          }),
    },
    output: {
      hp: need(num(hp), 'hp', slug),
      torqueNm: need(num(nm), 'torque', slug),
      ...(num(powerRpm) !== null ? { powerRpm: num(powerRpm) as number } : {}),
      ...(rpmText(torqueRpm) ? { torqueRpm: rpmText(torqueRpm) } : {}),
      ...(num(redline) !== null ? { redlineRpm: num(redline) as number } : {}),
      ...(blank(sysNote) ? {} : { systemNote: sysNote }),
    },
    performance: {
      zeroTo100KmhSec: num(zero),
      topSpeedKmh: num(top),
      curbWeightKg: num(kg),
    },
    drivetrain: {
      drive: oneOf(drive as DriveType, DRIVES, 'drive', slug),
      ...(blank(driveNote) ? {} : { note: driveNote }),
    },
    transmission: {
      mode: gMode === 'M' ? 'Manual' : 'Automatic',
      architecture: oneOf(gArch as GearboxArchitecture, GEARBOXES, 'gearbox', slug),
      gears: num(gears),
      label: text(gLabel),
      manualOffered: gManual === 'Y',
    },
    lsd: {
      hasLSD: lsdYN === 'Y',
      ...(lsdYN === '?' ? { unpublished: true } : {}),
      type: lsdYN === 'Y' && !blank(lsdType) ? lsdType : null,
      ...(blank(lsdLoc) ? {} : { location: lsdLoc }),
      ...(blank(lsdNote) ? {} : { note: lsdNote }),
    },
    rangeEfficiency: {
      rangeKm: need(num(rangeKm), 'rangeKm', slug),
      basis: oneOf(basis as (typeof BASES)[number], BASES, 'range basis', slug),
      ...(num(lPer100) !== null ? { lPer100km: num(lPer100) as number } : {}),
      ...(num(whPerKm) !== null ? { whPerKm: num(whPerKm) as number } : {}),
      ...(num(elecKm) !== null ? { electricRangeKm: num(elecKm) as number } : {}),
    },
    sunroof: {
      status: roofCode === 'P' ? 'Panoramic Sunroof' : roofCode === 'S' ? 'With Sunroof' : 'Without Sunroof',
      roofType: text(roofType),
      optional: roofOpt === 'Y',
    },
    aero: {
      cd: num(cd),
      downforce: text(downforce, 'Not published'),
      activeAero: list(activeAero),
      ...(blank(aeroNotes) ? {} : { notes: aeroNotes }),
    },
    tires: {
      front: text(tFront, 'Not published'),
      rear: text(tRear, 'Not published'),
      oemModel: text(tModel),
      compound: text(tCompound),
      skidpadG: num(skid),
      ...(blank(skidNote) ? {} : { skidpadNote: skidNote }),
    },
    headlights: {
      signature: text(hlSig),
      housingGeometry: text(hlHousing),
      technology: list(hlTech),
      drlSignature: text(hlDrl),
      highlights: list(hlHi),
      designNote: text(hlNote),
    },
  };
  return car;
}

export function parseRoster(brand: BrandId, rosterText: string): Car[] {
  return rosterText
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'))
    .map((l) => parseRosterLine(brand, l));
}

/** Keeps every car already in `existing` untouched and appends roster cars whose id is not already present. */
export function mergeRoster(brand: BrandId, existing: Car[], rosterText: string): Car[] {
  const have = new Set(existing.map((c) => c.id));
  const merged = [...existing];
  for (const car of parseRoster(brand, rosterText)) {
    if (!have.has(car.id)) {
      merged.push(car);
      have.add(car.id);
    }
  }
  return merged;
}
