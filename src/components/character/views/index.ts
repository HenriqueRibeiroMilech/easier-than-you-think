import type { CharacterPart, CharacterView } from '../types.ts';
import { front } from './front.ts';
import { side } from './side.ts';
import { threeQuarter } from './three-quarter.ts';

export const characterViews: Record<CharacterView, readonly CharacterPart[]> = {
  front,
  'three-quarter': threeQuarter,
  side,
};
