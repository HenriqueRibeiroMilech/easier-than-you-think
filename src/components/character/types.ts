export type CharacterView = 'front' | 'three-quarter' | 'side';
export type CharacterSide = 'left' | 'right';
export type Point = readonly [x: number, y: number];

export type CharacterPartName =
  | 'head'
  | 'crest'
  | 'body'
  | 'tail'
  | `wing-${'left' | 'right'}`
  | `leg-${'left' | 'right'}`
  | `foot-${'left' | 'right'}`
  | `${'eye' | 'eyelid' | 'pupil' | 'brow'}-${'left' | 'right'}`
  | 'bill-upper'
  | 'bill-lower';

export type CharacterPath = {
  d: string;
  fill?: 'white' | 'primary' | 'ink';
  strokeWidth?: number;
};

export type CharacterPart = {
  name: CharacterPartName;
  pivot?: Point;
  paths: readonly CharacterPath[];
};
