import type { BrandId, BrandMeta } from '../types/car';

export const BRANDS: BrandMeta[] = [
  {
    id: 'porsche',
    name: 'Porsche',
    shortName: 'Porsche',
    country: 'Germany',
    tagline: 'Stuttgart flat-six purists, track-homologated GT machines, and 800V performance.',
    kicker: 'PORSCHE · 2001 — PRESENT',
    folder: 'porsche',
  },
  {
    id: 'mclaren',
    name: 'McLaren',
    shortName: 'McLaren',
    country: 'United Kingdom',
    tagline: 'Carbon-tubbed Woking mid-engine weapons engineered around aero and steering feel.',
    kicker: 'MCLAREN · 2011 — PRESENT',
    folder: 'mclaren',
  },
  {
    id: 'koenigsegg',
    name: 'Koenigsegg',
    shortName: 'Koenigsegg',
    country: 'Sweden',
    tagline: 'Ängelholm megacars pushing combustion, direct-drive, and light-speed transmissions.',
    kicker: 'KOENIGSEGG · 2003 — PRESENT',
    folder: 'koenigsegg',
  },
  {
    id: 'mercedes',
    name: 'Mercedes-Benz',
    shortName: 'Mercedes-AMG',
    country: 'Germany',
    tagline: 'Affalterbach V8s, Formula 1 hybrid powertrains, gullwing icons, and flagship EVs.',
    kicker: 'MERCEDES-AMG · 2004 — PRESENT',
    folder: 'mercedes',
  },
  {
    id: 'bmw',
    name: 'BMW',
    shortName: 'BMW M',
    country: 'Germany',
    tagline: 'Munich high-revving M lineages, carbon-CFRP hybrids, and electric flagships.',
    kicker: 'BMW M · 2001 — PRESENT',
    folder: 'bmw',
  },
  {
    id: 'ferrari',
    name: 'Ferrari',
    shortName: 'Ferrari',
    country: 'Italy',
    tagline: 'Maranello naturally aspirated V12s, screaming V8s, and twin-turbo V6 hybrids.',
    kicker: 'FERRARI · 2003 — PRESENT',
    folder: 'ferrari',
  },
  {
    id: 'audi',
    name: 'Audi',
    shortName: 'Audi Sport',
    country: 'Germany',
    tagline: 'Ingolstadt and Neckarsulm Quattro traction, five-cylinder legends, and V10 R8s.',
    kicker: 'AUDI SPORT · 2007 — PRESENT',
    folder: 'audi',
  },
  {
    id: 'byd',
    name: 'BYD',
    shortName: 'BYD / Yangwang',
    country: 'China',
    tagline: 'Shenzhen LFP Blade pioneers, early PHEVs, and quad-motor DiSus-X supercars.',
    kicker: 'BYD & YANGWANG · 2013 — PRESENT',
    folder: 'byd',
  },
  {
    id: 'lamborghini',
    name: 'Lamborghini',
    shortName: 'Lamborghini',
    country: 'Italy',
    tagline: "Sant'Agata Bolognese naturally aspirated V10s, V12 flagships, and V12 PHEVs.",
    kicker: 'LAMBORGHINI · 2010 — PRESENT',
    folder: 'lamborghini',
  },
  {
    id: 'bugatti',
    name: 'Bugatti',
    shortName: 'Bugatti',
    country: 'France',
    tagline: 'Molsheim quad-turbo W16 hypercars and naturally aspirated V16 hybrid tourbillons.',
    kicker: 'BUGATTI · 2010 — PRESENT',
    folder: 'bugatti',
  },
  {
    id: 'aston-martin',
    name: 'Aston Martin',
    shortName: 'Aston Martin',
    country: 'United Kingdom',
    tagline: 'Gaydon V12 grand tourers, twin-turbo Vantage lineups, and Formula 1-derived Valkyries.',
    kicker: 'ASTON MARTIN · 2010 — PRESENT',
    folder: 'aston-martin',
  },
  {
    id: 'rolls-royce',
    name: 'Rolls-Royce',
    shortName: 'Rolls-Royce',
    country: 'United Kingdom',
    tagline: 'Goodwood V12 limousines, coachbuilt masterpieces, and whisper-quiet electric coupes.',
    kicker: 'ROLLS-ROYCE · 2010 — PRESENT',
    folder: 'rolls-royce',
  },
  {
    id: 'land-rover',
    name: 'Land Rover',
    shortName: 'Land Rover',
    country: 'United Kingdom',
    tagline: 'Solihull supercharged Range Rovers, SV performance flagships, and twin-turbo Defenders.',
    kicker: 'LAND ROVER · 2010 — PRESENT',
    folder: 'land-rover',
  },
  {
    id: 'apollo',
    name: 'Apollo',
    shortName: 'Apollo',
    country: 'Germany',
    tagline: 'Gumpert-born twin-turbo V8 road racers, naturally aspirated V12 hypercars, and an electric prototype.',
    kicker: 'APOLLO · 2005 — PRESENT',
    folder: 'apollo',
  },
];

export const BRAND_MAP: Record<BrandId, BrandMeta> = BRANDS.reduce(
  (acc, b) => {
    acc[b.id] = b;
    return acc;
  },
  {} as Record<BrandId, BrandMeta>
);

export function getBrandMeta(id: BrandId): BrandMeta {
  return BRAND_MAP[id];
}
