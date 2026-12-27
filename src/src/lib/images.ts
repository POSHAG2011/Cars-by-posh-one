import {
  CAR_IMAGE_URLS,
  HERO_IMAGE_URLS,
  MAX_IMAGES_PER_CAR,
  parseImageListText,
  RAW_IMAGE_URL_LINES,
  type ImageListReport,
} from '../data/imageUrls';
import type { ViewKey } from '../data/imageViews';
import type { Car } from '../types/car';

export const HERO_IMAGE_PATH = '/images/hero/hero.jpg';

export function getImagePath(car: Pick<Car, 'brand' | 'slug'>): string {
  return `/images/${car.brand}/${car.slug}.jpg`;
}

const DEFAULT_PARSED_STATE = parseImageListText(
  RAW_IMAGE_URL_LINES,
  CAR_IMAGE_URLS,
  HERO_IMAGE_URLS
);

export function getImageListReport(): ImageListReport {
  return DEFAULT_PARSED_STATE.report;
}

export function getHeroImageSources(): string[] {
  const { heroUrls } = DEFAULT_PARSED_STATE;
  const seen = new Set<string>(heroUrls);
  if (!seen.has(HERO_IMAGE_PATH)) {
    return [...heroUrls, HERO_IMAGE_PATH];
  }
  return heroUrls;
}

export function getCarConfiguredImageUrls(car: Pick<Car, 'id'>): string[] {
  const found = DEFAULT_PARSED_STATE.byCarId.get(car.id);
  if (!found || found.length === 0) return [];
  return found.slice(0, MAX_IMAGES_PER_CAR);
}

/**
 * Returns view labels aligned with getCarGalleryImages(car).
 * Returns [null] when a car uses the fallback local path.
 */
export function getCarGalleryViews(car: Pick<Car, 'id'>): (ViewKey | null)[] {
  const urls = DEFAULT_PARSED_STATE.byCarId.get(car.id);
  if (!urls || urls.length === 0) return [null];
  const views = DEFAULT_PARSED_STATE.viewsByCarId.get(car.id);
  const slicedUrls = urls.slice(0, MAX_IMAGES_PER_CAR);
  if (!views) return slicedUrls.map(() => null);
  return slicedUrls.map((_, i) => views[i] ?? null);
}

/**
 * Returns the gallery list for a car (1..MAX_IMAGES_PER_CAR).
 * Uses ONLY this car's exact configured image links when present;
 * otherwise falls back to this car's own local image path.
 */
export function getCarGalleryImages(car: Pick<Car, 'id' | 'brand' | 'slug'>): string[] {
  const configured = getCarConfiguredImageUrls(car);
  if (configured.length > 0) {
    return configured.slice(0, MAX_IMAGES_PER_CAR);
  }
  return [getImagePath(car)];
}

/**
 * Returns ordered candidate sources for a primary car image slot:
 * this car's own configured image URL(s) first (moving to the next URL of THIS SAME car on error),
 * then this car's own /images/{brand}/{slug}.jpg fallback.
 */
export function getCarPrimaryImageSources(
  car: Pick<Car, 'id' | 'brand' | 'slug'>,
  _limitToFirstSlot = false
): string[] {
  const configured = getCarConfiguredImageUrls(car);
  const localPath = getImagePath(car);
  if (configured.length === 0) {
    return [localPath];
  }
  return configured.includes(localPath) ? configured : [...configured, localPath];
}

/**
 * Returns candidate sources for a specific gallery index of THIS SAME car,
 * trying remaining URLs for this car before falling back to its localPath.
 */
export function getCarSlotImageSources(
  car: Pick<Car, 'id' | 'brand' | 'slug'>,
  slotIndex: number
): string[] {
  const configured = getCarConfiguredImageUrls(car);
  const localPath = getImagePath(car);
  if (configured.length === 0) {
    return [localPath];
  }
  const safeIdx = slotIndex >= 0 && slotIndex < configured.length ? slotIndex : 0;
  const rotated = [...configured.slice(safeIdx), ...configured.slice(0, safeIdx)];
  return rotated.includes(localPath) ? rotated : [...rotated, localPath];
}
