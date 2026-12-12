import manifest from '../../brand/manifest.json' with { type: 'json' };

const { bangers, inter, kalam } = manifest.typography.families;

export const brandFonts = [
  { family: 'Bangers', path: `brand/${bangers.regular}`, weight: '400' },
  { family: 'Inter', path: `brand/${inter.variable}`, weight: '100 900' },
  {
    family: 'Inter',
    path: `brand/${inter.variableItalic}`,
    weight: '100 900',
    style: 'italic',
  },
  { family: 'Kalam', path: `brand/${kalam.light}`, weight: '300' },
  { family: 'Kalam', path: `brand/${kalam.regular}`, weight: '400' },
  { family: 'Kalam', path: `brand/${kalam.bold}`, weight: '700' },
];

export const brandDuckImage = `brand/${manifest.character.neutral}`;
export const brandDuckExpressions = `brand/${manifest.character.expressions}`;
export const brandDuckTurnaround = `brand/${manifest.character.turnaround}`;
export const brandDuckMouths = `brand/${manifest.character.mouths}`;
export const brandDuckScenes = `brand/${manifest.visualReferences.characterScenes}`;
