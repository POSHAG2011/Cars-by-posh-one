import type { Car } from '../types/car';
import { mergeRoster } from './rosterParser';
import { ROLLS_ROYCE_ROSTER } from './rosters/rolls-royce';

export const rollsRoyceCars: Car[] = mergeRoster('rolls-royce', [], ROLLS_ROYCE_ROSTER);
