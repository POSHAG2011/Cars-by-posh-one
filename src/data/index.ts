import { deriveIconFamilies } from '../lib/stats';
import type { Car, IconFamily } from '../types/car';
import { apolloCars } from './apollo';
import { audiCars } from './audi';
import { astonMartinCars } from './astonMartin';
import { bmwCars } from './bmw';
import { bugattiCars } from './bugatti';
import { bydCars } from './byd';
import { ferrariCars } from './ferrari';
import { koenigseggCars } from './koenigsegg';
import { lamborghiniCars } from './lamborghini';
import { landRoverCars } from './landRover';
import { mclarenCars } from './mclaren';
import { mercedesCars } from './mercedes';
import { porscheCars } from './porsche';
import { rollsRoyceCars } from './rollsRoyce';

export const ALL_CARS: Car[] = [
  ...porscheCars,
  ...mclarenCars,
  ...koenigseggCars,
  ...mercedesCars,
  ...bmwCars,
  ...ferrariCars,
  ...audiCars,
  ...bydCars,
  ...lamborghiniCars,
  ...bugattiCars,
  ...astonMartinCars,
  ...rollsRoyceCars,
  ...landRoverCars,
  ...apolloCars,
];

// Dev-time slug uniqueness & schema integrity assertion
if (import.meta.env?.DEV) {
  const seenIds = new Set<string>();
  const seenBrandSlugs = new Set<string>();
  for (const car of ALL_CARS) {
    if (seenIds.has(car.id)) {
      throw new Error(`Duplicate car id detected: ${car.id}`);
    }
    seenIds.add(car.id);

    const brandSlugKey = `${car.brand}/${car.slug}`;
    if (seenBrandSlugs.has(brandSlugKey)) {
      throw new Error(`Duplicate brand/slug detected: ${brandSlugKey}`);
    }
    seenBrandSlugs.add(brandSlugKey);

    if (car.id !== `${car.brand}-${car.slug}`) {
      throw new Error(`Car id "${car.id}" does not match "${car.brand}-${car.slug}"`);
    }
  }
}

export const ICON_FAMILIES: IconFamily[] = deriveIconFamilies(ALL_CARS);

export function findCarBySlug(slugOrId: string): Car | undefined {
  return ALL_CARS.find((c) => c.id === slugOrId || c.slug === slugOrId);
}
