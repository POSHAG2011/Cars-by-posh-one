import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ALL_CARS, findCarBySlug } from '../data';
import type { Car } from '../types/car';

const MAX_COMPARE = 3;

interface CompareContextValue {
  selectedIds: string[];
  selectedCars: Car[];
  isSelected: (id: string) => boolean;
  toggleCar: (id: string) => void;
  addCar: (id: string) => void;
  removeCar: (id: string) => void;
  clearCompare: () => void;
  maxReached: boolean;
}

const CompareContext = createContext<CompareContextValue | null>(null);

function parseCarsParam(search: string): string[] {
  const params = new URLSearchParams(search);
  const raw = params.get('cars');
  if (!raw) return [];
  const resolved: string[] = [];
  for (const token of raw.split(',').map((s) => s.trim()).filter(Boolean)) {
    const car = findCarBySlug(token);
    if (car && !resolved.includes(car.id)) {
      resolved.push(car.id);
    }
    if (resolved.length >= MAX_COMPARE) break;
  }
  return resolved;
}

export function CompareProvider({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();

  const [selectedIds, setSelectedIds] = useState<string[]>(() => parseCarsParam(location.search));

  // Sync from URL when navigating to /compare with ?cars=...
  useEffect(() => {
    if (location.pathname === '/compare') {
      const fromUrl = parseCarsParam(location.search);
      if (fromUrl.length > 0) {
        setSelectedIds((prev) => {
          const same = prev.length === fromUrl.length && prev.every((id, idx) => id === fromUrl[idx]);
          return same ? prev : fromUrl;
        });
      }
    }
  }, [location.pathname, location.search]);

  const syncCompareUrlIfOnComparePage = useCallback(
    (nextIds: string[]) => {
      if (location.pathname === '/compare') {
        const nextSearch = nextIds.length > 0 ? `?cars=${nextIds.join(',')}` : '';
        if (location.search !== nextSearch) {
          navigate({ pathname: '/compare', search: nextSearch }, { replace: true });
        }
      }
    },
    [location.pathname, location.search, navigate]
  );

  const addCar = useCallback(
    (id: string) => {
      setSelectedIds((prev) => {
        if (prev.includes(id) || prev.length >= MAX_COMPARE) return prev;
        const next = [...prev, id];
        syncCompareUrlIfOnComparePage(next);
        return next;
      });
    },
    [syncCompareUrlIfOnComparePage]
  );

  const removeCar = useCallback(
    (id: string) => {
      setSelectedIds((prev) => {
        const next = prev.filter((item) => item !== id);
        syncCompareUrlIfOnComparePage(next);
        return next;
      });
    },
    [syncCompareUrlIfOnComparePage]
  );

  const toggleCar = useCallback(
    (id: string) => {
      setSelectedIds((prev) => {
        const exists = prev.includes(id);
        let next: string[];
        if (exists) {
          next = prev.filter((item) => item !== id);
        } else if (prev.length < MAX_COMPARE) {
          next = [...prev, id];
        } else {
          // Replace the oldest if 3 already selected? Better: keep capped at 3 unless user removes one,
          // or replace last? Let's cap at 3 cleanly so button feedback is predictable.
          return prev;
        }
        syncCompareUrlIfOnComparePage(next);
        return next;
      });
    },
    [syncCompareUrlIfOnComparePage]
  );

  const clearCompare = useCallback(() => {
    setSelectedIds([]);
    syncCompareUrlIfOnComparePage([]);
  }, [syncCompareUrlIfOnComparePage]);

  const selectedCars = useMemo(
    () =>
      selectedIds
        .map((id) => ALL_CARS.find((c) => c.id === id))
        .filter((c): c is Car => Boolean(c)),
    [selectedIds]
  );

  const isSelected = useCallback((id: string) => selectedIds.includes(id), [selectedIds]);

  const value = useMemo<CompareContextValue>(
    () => ({
      selectedIds,
      selectedCars,
      isSelected,
      toggleCar,
      addCar,
      removeCar,
      clearCompare,
      maxReached: selectedIds.length >= MAX_COMPARE,
    }),
    [selectedIds, selectedCars, isSelected, toggleCar, addCar, removeCar, clearCompare]
  );

  return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>;
}

export function useCompare(): CompareContextValue {
  const ctx = useContext(CompareContext);
  if (!ctx) throw new Error('useCompare must be used inside CompareProvider');
  return ctx;
}
