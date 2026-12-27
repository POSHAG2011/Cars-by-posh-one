import type { Car } from '../types/car';
import { mergeRoster } from './rosterParser';
import { LAMBORGHINI_ROSTER } from './rosters/lamborghini';

export const lamborghiniCars: Car[] = mergeRoster('lamborghini', [], LAMBORGHINI_ROSTER);
