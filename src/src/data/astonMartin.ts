import type { Car } from '../types/car';
import { mergeRoster } from './rosterParser';
import { ASTON_MARTIN_ROSTER } from './rosters/aston-martin';

export const astonMartinCars: Car[] = mergeRoster('aston-martin', [], ASTON_MARTIN_ROSTER);
