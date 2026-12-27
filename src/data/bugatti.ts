import type { Car } from '../types/car';
import { mergeRoster } from './rosterParser';
import { BUGATTI_ROSTER } from './rosters/bugatti';

export const bugattiCars: Car[] = mergeRoster('bugatti', [], BUGATTI_ROSTER);
