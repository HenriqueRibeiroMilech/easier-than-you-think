import aiOpening from './ep-001/storyboard.json' with { type: 'json' };
import aiOpeningPt from './ep-001/pt-BR/storyboard.json' with { type: 'json' };
import demo from './storyboard-demo/storyboard.json' with { type: 'json' };
import demoEn from './storyboard-demo/en-US/storyboard.json' with { type: 'json' };
import demoPt from './storyboard-demo/pt-BR/storyboard.json' with { type: 'json' };
import demoEs from './storyboard-demo/es/storyboard.json' with { type: 'json' };
import type { StoryboardProps } from '../src/schemas/storyboard.ts';

type EpisodeSource = {
  shared: unknown;
  localized: Partial<Record<StoryboardProps['language'], unknown>>;
};

export const episodeCatalog: ReadonlyMap<string, EpisodeSource> = new Map([
  [
    'storyboard-demo',
    {
      shared: demo,
      localized: { 'pt-BR': demoPt, 'en-US': demoEn, es: demoEs },
    },
  ],
  ['ep-001', { shared: aiOpening, localized: { 'pt-BR': aiOpeningPt } }],
]);
