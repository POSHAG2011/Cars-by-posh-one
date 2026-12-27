import type { Car } from '../types/car';
import { mergeRoster } from './rosterParser';
import { APOLLO_ROSTER } from './rosters/apollo';

export const apolloCars: Car[] = mergeRoster('apollo', [], APOLLO_ROSTER);
