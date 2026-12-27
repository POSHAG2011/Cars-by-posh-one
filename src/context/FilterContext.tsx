import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { BodyStyle, BrandId, FuelType, SeatLayout } from '../types/car';
import {
  DEFAULT_FILTERS,
  type DrivetrainFilter,
  type FilterState,
  type LsdFilter,
  MAX_PRICE_USD,
  MAX_YEAR,
  MIN_PRICE_USD,
  MIN_YEAR,
  type SortDirection,
  type SortField,
  type SunroofFilter,
  type TransmissionBucket,
} from '../lib/filters';
import { type ExtraArrayKey, type ExtraFlagKey, type ExtraRangeKey, RANGE_BOUNDS } from '../lib/filterExtras';

interface FilterContextValue {
  filters: FilterState;
  globalBrand: BrandId | 'all';
  setGlobalBrand: (brand: BrandId | 'all') => void;
  toggleBrand: (brand: BrandId) => void;
  toggleBodyStyle: (style: BodyStyle) => void;
  toggleFuelType: (fuel: FuelType) => void;
  toggleDrivetrain: (drive: DrivetrainFilter) => void;
  toggleTransmission: (tx: TransmissionBucket) => void;
  setManualOnly: (val: boolean) => void;
  setLsd: (val: LsdFilter | null) => void;
  setSunroof: (val: SunroofFilter | null) => void;
  toggleSeat: (seat: SeatLayout) => void;
  setYearRange: (range: [number, number]) => void;
  setPriceRange: (range: [number, number]) => void;
  toggleExtra: (key: ExtraArrayKey, value: string | number) => void;
  setExtraRange: (key: ExtraRangeKey, range: [number, number]) => void;
  setExtraFlag: (key: ExtraFlagKey, value: boolean) => void;
  setSearch: (query: string) => void;
  setSort: (field: SortField, dir?: SortDirection) => void;
  toggleSortDir: () => void;
  clearAllFilters: () => void;
}

const FilterContext = createContext<FilterContextValue | null>(null);

function toggleInArray<T>(arr: T[], item: T): T[] {
  return arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item];
}

export function FilterProvider({ children }: { children: React.ReactNode }) {
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);

  const globalBrand: BrandId | 'all' =
    filters.brands.length === 1 ? filters.brands[0] : 'all';

  const setGlobalBrand = useCallback((brand: BrandId | 'all') => {
    setFilters((prev) => ({
      ...prev,
      brands: brand === 'all' ? [] : [brand],
    }));
  }, []);

  const toggleBrand = useCallback((brand: BrandId) => {
    setFilters((prev) => ({ ...prev, brands: toggleInArray(prev.brands, brand) }));
  }, []);

  const toggleBodyStyle = useCallback((style: BodyStyle) => {
    setFilters((prev) => ({ ...prev, bodyStyles: toggleInArray(prev.bodyStyles, style) }));
  }, []);

  const toggleFuelType = useCallback((fuel: FuelType) => {
    setFilters((prev) => ({ ...prev, fuelTypes: toggleInArray(prev.fuelTypes, fuel) }));
  }, []);

  const toggleDrivetrain = useCallback((drive: DrivetrainFilter) => {
    setFilters((prev) => ({ ...prev, drivetrains: toggleInArray(prev.drivetrains, drive) }));
  }, []);

  const toggleTransmission = useCallback((tx: TransmissionBucket) => {
    setFilters((prev) => ({ ...prev, transmissions: toggleInArray(prev.transmissions, tx) }));
  }, []);

  const setManualOnly = useCallback((val: boolean) => {
    setFilters((prev) => ({ ...prev, manualOnly: val }));
  }, []);

  const setLsd = useCallback((val: LsdFilter | null) => {
    setFilters((prev) => ({ ...prev, lsd: prev.lsd === val ? null : val }));
  }, []);

  const setSunroof = useCallback((val: SunroofFilter | null) => {
    setFilters((prev) => ({ ...prev, sunroof: prev.sunroof === val ? null : val }));
  }, []);

  const toggleSeat = useCallback((seat: SeatLayout) => {
    setFilters((prev) => ({ ...prev, seats: toggleInArray(prev.seats, seat) }));
  }, []);

  const setYearRange = useCallback((range: [number, number]) => {
    setFilters((prev) => ({
      ...prev,
      yearRange: [
        Math.max(MIN_YEAR, Math.min(range[0], range[1])),
        Math.min(MAX_YEAR, Math.max(range[0], range[1])),
      ],
    }));
  }, []);

  const setPriceRange = useCallback((range: [number, number]) => {
    setFilters((prev) => ({
      ...prev,
      priceRange: [
        Math.max(MIN_PRICE_USD, Math.min(range[0], range[1])),
        Math.min(MAX_PRICE_USD, Math.max(range[0], range[1])),
      ],
    }));
  }, []);

  const toggleExtra = useCallback((key: ExtraArrayKey, value: string | number) => {
    setFilters((prev) => {
      const current = prev.extra[key] as (string | number)[];
      const next = current.includes(value) ? current.filter((x) => x !== value) : [...current, value];
      return { ...prev, extra: { ...prev.extra, [key]: next } };
    });
  }, []);

  const setExtraRange = useCallback((key: ExtraRangeKey, range: [number, number]) => {
    const [min, max] = RANGE_BOUNDS[key];
    const low = Math.max(min, Math.min(range[0], range[1]));
    const high = Math.min(max, Math.max(range[0], range[1]));
    setFilters((prev) => ({ ...prev, extra: { ...prev.extra, [key]: [low, high] } }));
  }, []);

  const setExtraFlag = useCallback((key: ExtraFlagKey, value: boolean) => {
    setFilters((prev) => ({ ...prev, extra: { ...prev.extra, [key]: value } }));
  }, []);

  const setSearch = useCallback((search: string) => {
    setFilters((prev) => ({ ...prev, search }));
  }, []);

  const setSort = useCallback((sortField: SortField, dir?: SortDirection) => {
    setFilters((prev) => ({
      ...prev,
      sortField,
      sortDir: dir ?? (sortField === 'series' ? 'asc' : prev.sortDir),
    }));
  }, []);

  const toggleSortDir = useCallback(() => {
    setFilters((prev) => ({
      ...prev,
      sortDir: prev.sortDir === 'asc' ? 'desc' : 'asc',
    }));
  }, []);

  const clearAllFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  const value = useMemo<FilterContextValue>(
    () => ({
      filters,
      globalBrand,
      setGlobalBrand,
      toggleBrand,
      toggleBodyStyle,
      toggleFuelType,
      toggleDrivetrain,
      toggleTransmission,
      setManualOnly,
      setLsd,
      setSunroof,
      toggleSeat,
      setYearRange,
      setPriceRange,
      toggleExtra,
      setExtraRange,
      setExtraFlag,
      setSearch,
      setSort,
      toggleSortDir,
      clearAllFilters,
    }),
    [
      filters,
      globalBrand,
      setGlobalBrand,
      toggleBrand,
      toggleBodyStyle,
      toggleFuelType,
      toggleDrivetrain,
      toggleTransmission,
      setManualOnly,
      setLsd,
      setSunroof,
      toggleSeat,
      setYearRange,
      setPriceRange,
      toggleExtra,
      setExtraRange,
      setExtraFlag,
      setSearch,
      setSort,
      toggleSortDir,
      clearAllFilters,
    ]
  );

  return <FilterContext.Provider value={value}>{children}</FilterContext.Provider>;
}

export function useFilters(): FilterContextValue {
  const ctx = useContext(FilterContext);
  if (!ctx) throw new Error('useFilters must be used inside FilterProvider');
  return ctx;
}
