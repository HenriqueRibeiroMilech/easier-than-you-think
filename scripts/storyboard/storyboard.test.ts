import assert from 'node:assert/strict';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { episodeCatalog } from '../../episodes/catalog.ts';
import {
  brandDuckImage,
  brandFonts,
} from '../../src/components/brand-media.ts';
import {
  compileStoryboard,
  loadStoryboard,
} from '../../src/compositions/storyboard-plan.ts';
import type { StoryboardProps } from '../../src/schemas/storyboard.ts';
import { aiOpeningRequirements } from '../../src/scenes/ai-opening-requirements.ts';
import { preparePublicMedia } from './public-media.ts';

const episodeId = 'storyboard-demo';
const renderers = new Map([
  [
    'signal-meter',
    {
      orderedEvents: [['meter-start', 'meter-stop']],
      texts: ['title', 'explanation'],
    },
  ],
]);

function fixture(language: StoryboardProps['language'] = 'pt-BR') {
  const demo = episodeCatalog.get(episodeId);
  assert.ok(demo);
  return loadStoryboard(
    episodeId,
    language,
    demo.shared,
    demo.localized[language],
  );
}

test('the vector pilot keeps its scene-local marks in both formats and in isolation', () => {
  const source = episodeCatalog.get('ep-001');
  assert.ok(source);
  const { storyboard, localized } = loadStoryboard(
    'ep-001',
    'pt-BR',
    source.shared,
    source.localized['pt-BR'],
  );
  const pilotRenderers = new Map(Object.entries(aiOpeningRequirements));
  for (const format of ['landscape', 'portrait'] as const) {
    const props = { episodeId: 'ep-001', language: 'pt-BR', format } as const;
    const complete = compileStoryboard(
      storyboard,
      localized,
      props,
      pilotRenderers,
    );
    const isolated = compileStoryboard(
      storyboard,
      localized,
      {
        ...props,
        sceneId: 'ai-print-contradiction',
      },
      pilotRenderers,
    );
    const [opening, model] = complete.sequence;
    assert.equal(complete.durationInFrames, 450);
    assert.equal(model.from, 210);
    assert.equal(opening.scene.events['reaction-cut'], 144);
    assert.equal(opening.scene.events.punchline, 153);
    assert.equal(model.scene.events.piece, 122);
    assert.deepEqual(opening.scene.rendererMedia, []);
    assert.deepEqual(isolated.sequence[0], opening);

    const invalid = structuredClone(localized);
    invalid.scenes['ai-print-contradiction'].timing.events.punchline = 140;
    assert.throws(
      () => compileStoryboard(storyboard, invalid, props, pilotRenderers),
      /punchline.*reaction-cut/,
    );
  }
});

test('localized timelines and the portrait override keep independent frame counts', () => {
  const timings = {
    'pt-BR': [272, 281],
    'en-US': [252, 260],
    es: [287, 296],
  } as const;
  for (const language of ['pt-BR', 'en-US', 'es'] as const) {
    const { storyboard, localized } = fixture(language);
    const props = { episodeId, language, format: 'landscape' } as const;
    const landscape = compileStoryboard(
      storyboard,
      localized,
      props,
      renderers,
    );
    const portrait = compileStoryboard(
      storyboard,
      localized,
      { ...props, format: 'portrait' },
      renderers,
    );
    assert.deepEqual(
      [landscape.durationInFrames, portrait.durationInFrames],
      timings[language],
    );
    assert.deepEqual([landscape.width, landscape.height], [1920, 1080]);
    assert.deepEqual([portrait.width, portrait.height], [1080, 1920]);
  }
});

test('isolation preserves local timing, camera and synchronized audio', () => {
  const { storyboard, localized } = fixture();
  const props = { episodeId, language: 'pt-BR', format: 'landscape' } as const;
  const full = compileStoryboard(storyboard, localized, props, renderers);
  assert.deepEqual(
    full.sequence.map(({ from, incomingFade }) => [from, incomingFade]),
    [
      [0, 0],
      [84, 0],
      [179, 10],
    ],
  );
  const isolated = compileStoryboard(
    storyboard,
    localized,
    { ...props, sceneId: 'compare-marks' },
    renderers,
  );
  assert.equal(isolated.durationInFrames, 105);
  assert.equal(isolated.sequence.length, 1);
  assert.equal(isolated.sequence[0].from, 0);
  const { scene } = isolated.sequence[0];
  assert.deepEqual(scene, full.sequence[1].scene);
  assert.equal(scene.audio[0].from, 42);
  assert.equal(scene.visuals.find(({ id }) => id === 'third-mark')?.from, 42);
  assert.equal(scene.camera?.from, 42);
  const trailing = compileStoryboard(
    storyboard,
    localized,
    { ...props, sceneId: 'read-signal' },
    renderers,
  );
  assert.equal(trailing.sequence[0].incomingFade, 0);
});

test('semantic errors identify the episode, scene and offending field', () => {
  const props = { episodeId, language: 'pt-BR', format: 'landscape' } as const;
  const { storyboard, localized } = fixture();
  const timing = localized.scenes['compare-marks'].timing;
  timing.events.reveal = timing.durationInFrames;
  assert.throws(
    () => compileStoryboard(storyboard, localized, props, renderers),
    /storyboard-demo .*cena "compare-marks": evento "reveal".*fora/,
  );

  timing.events.reveal = 42;
  timing.transitionOut = { kind: 'crossfade', durationInFrames: 94 };
  assert.throws(
    () => compileStoryboard(storyboard, localized, props, renderers),
    /compare-marks.*próxima cena/,
  );

  timing.transitionOut = { kind: 'cut' };
  delete storyboard.assets.tap;
  assert.throws(
    () => compileStoryboard(storyboard, localized, props, renderers),
    /compare-marks.*"tap".*audio/,
  );
});

test('schema rejects malformed FPS and path traversal', () => {
  const { storyboard, localized } = fixture();
  assert.throws(
    () =>
      loadStoryboard(episodeId, 'pt-BR', storyboard, { ...localized, fps: 0 }),
    /fps/,
  );
  for (const path of ['assets/../.env', 'assets/NUL.wav', 'assets/tap.wav.']) {
    storyboard.assets.tap.path = path;
    assert.throws(
      () => loadStoryboard(episodeId, 'pt-BR', storyboard, localized),
      /assets\.tap\.path/,
    );
  }
});

test('isolation accepts an unfinished neighboring scene and omits its transition', () => {
  const { storyboard, localized } = fixture();
  const props = { episodeId, language: 'pt-BR', format: 'landscape' } as const;
  localized.scenes['read-signal'].timing.events['meter-stop'] = 0;
  const selected = localized.scenes['compare-marks'].timing;
  selected.transitionOut = { kind: 'crossfade', durationInFrames: 300 };
  const isolated = compileStoryboard(
    storyboard,
    localized,
    { ...props, sceneId: 'compare-marks' },
    renderers,
  );
  assert.equal(isolated.durationInFrames, selected.durationInFrames);
  assert.equal(isolated.sequence[0].incomingFade, 0);
  assert.throws(
    () => compileStoryboard(storyboard, localized, props, renderers),
    /read-signal.*"meter-stop".*depois.*"meter-start"/,
  );
  assert.throws(
    () =>
      compileStoryboard(
        storyboard,
        localized,
        { ...props, sceneId: 'read-signal' },
        renderers,
      ),
    /read-signal.*"meter-stop".*depois.*"meter-start"/,
  );
});

test('public media uses declared paths and excludes filesystem aliases', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'ettyt-media-test-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const font = join(root, brandFonts[0].path);
  const reference = join(root, 'brand/references/reference.png');
  const character = join(root, brandDuckImage);
  const fixture = join(root, 'fixture');
  for (const [path, contents] of [
    [font, 'declared font'],
    [reference, 'unused reference'],
    [join(fixture, 'character-neutral.png'), 'fixture media'],
  ]) {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, contents);
  }
  symlinkSync(
    fixture,
    dirname(character),
    process.platform === 'win32' ? 'junction' : 'dir',
  );
  assert.ok(existsSync(character));
  const published = preparePublicMedia(root);
  t.after(() => rmSync(published, { recursive: true, force: true }));
  assert.ok(existsSync(join(published, brandFonts[0].path)));
  assert.equal(existsSync(join(published, brandDuckImage)), false);
  assert.equal(
    existsSync(join(published, 'brand/references/reference.png')),
    false,
  );
});
