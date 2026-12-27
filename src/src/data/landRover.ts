import type { Car } from '../types/car';
import { mergeRoster } from './rosterParser';
import { LAND_ROVER_ROSTER } from './rosters/land-rover';

export const landRoverCars: Car[] = mergeRoster('land-rover', [], LAND_ROVER_ROSTER);
