import assert from 'node:assert/strict';
import { test } from 'node:test';
import { composeDuckMotion } from '../../src/animations/character/motion.ts';
import {
  naturalBlink,
  pointWing,
} from '../../src/animations/character/gestures.ts';
import {
  compileDuckSpeech,
  speechEventsFromMilliseconds,
  type DuckSpeechEvent,
  type DuckSpeechTrack,
} from '../../src/animations/character/speech.ts';
import {
  duckMouthShapes,
  holdDuckMouth,
  restingMouth,
  type DuckMouthShape,
} from '../../src/components/character/mouth-shapes.ts';
import { resolveDuckPose } from '../../src/components/character/rig/expressions.ts';
import { rigLayout } from '../../src/components/character/rig/layout.ts';
import { speechBillGeometry } from '../../src/components/character/rig/speech-bill-geometry.ts';

const rest = holdDuckMouth(restingMouth);
const mouth = (shape: DuckMouthShape, intensity = 1) =>
  holdDuckMouth({ shape, intensity });
const cut = { inFrames: 0, outFrames: 0 };
const track = (
  events: DuckSpeechEvent[],
  language: DuckSpeechTrack['language'] = 'pt-BR',
) =>
  compileDuckSpeech({
    language,
    fps: 30,
    segments: [{ mode: 'dialogue', startFrame: 2, endFrame: 40, events }],
  });

test('frame ranges are half-open and unmarked gaps sample at rest', () => {
  const speech = track([
    {
      kind: 'viseme',
      startFrame: 5,
      endFrame: 8,
      shape: 'mbp',
      transition: cut,
    },
    {
      kind: 'viseme',
      startFrame: 10,
      endFrame: 14,
      shape: 'round',
      intensity: 0.5,
      transition: cut,
    },
  ]);
  assert.equal(speech.sample(1).mode, 'silent');
  assert.equal(speech.sample(2).mode, 'dialogue');
  assert.deepEqual(speech.sample(4).mouth, rest);
  assert.deepEqual(speech.sample(5).mouth, mouth('mbp'));
  assert.deepEqual(speech.sample(7).mouth, mouth('mbp'));
  assert.deepEqual(speech.sample(8).mouth, rest);
  assert.deepEqual(speech.sample(10).mouth, mouth('round', 0.5));
  assert.deepEqual(speech.sample(14).mouth, rest);
  assert.equal(speech.sample(40).mode, 'silent');
});

test('adjacent events morph from the outgoing target without a closed frame inserted', () => {
  const speech = track([
    {
      kind: 'viseme',
      startFrame: 5,
      endFrame: 14,
      shape: 'wide',
      transition: cut,
    },
    {
      kind: 'viseme',
      startFrame: 14,
      endFrame: 25,
      shape: 'round',
      intensity: 0.7,
      transition: { inFrames: 4, outFrames: 4, curve: 'linear' },
    },
  ]);
  const from = { shape: 'wide', intensity: 1 };
  const to = { shape: 'round', intensity: 0.7 };
  assert.deepEqual(speech.sample(14).mouth, { from, to, mix: 0 });
  assert.deepEqual(speech.sample(15).mouth, { from, to, mix: 0.25 });
  assert.deepEqual(speech.sample(18).mouth, mouth('round', 0.7));
  assert.deepEqual(speech.sample(23).mouth, {
    from: to,
    to: restingMouth,
    mix: 0.5,
  });
  assert.deepEqual(speech.sample(25).mouth, rest);
  assert.deepEqual(speech.sample(15).mouth, { from, to, mix: 0.25 });
});

test('a pause can cut an open bill instantly before external speech and silence', () => {
  const speech = compileDuckSpeech({
    language: 'pt-BR',
    fps: 30,
    segments: [
      {
        mode: 'dialogue',
        startFrame: 0,
        endFrame: 20,
        events: [
          {
            kind: 'viseme',
            startFrame: 0,
            endFrame: 10,
            shape: 'shout',
            transition: cut,
          },
          { kind: 'pause', startFrame: 10, endFrame: 20 },
        ],
      },
      { mode: 'narration', startFrame: 20, endFrame: 35 },
      { mode: 'silent', startFrame: 35, endFrame: 40 },
    ],
  });
  assert.deepEqual(speech.sample(9).mouth, mouth('shout'));
  assert.equal(speech.sample(10).event?.kind, 'pause');
  for (const current of [10, 19, 20, 34, 35, 40]) {
    assert.deepEqual(speech.sample(current).mouth, rest);
  }
  assert.equal(speech.sample(20).mode, 'narration');
  assert.equal(speech.sample(35).mode, 'silent');
});

test('validation catches overlap, backwards ranges, spillover and invalid transitions', () => {
  const pause = { kind: 'pause', startFrame: 8, endFrame: 12 } as const;
  assert.throws(
    () => track([pause, { ...pause, startFrame: 11, endFrame: 16 }]),
    /sobreposição/,
  );
  assert.throws(
    () => track([{ ...pause, startFrame: 12 }]),
    /duração positiva/,
  );
  assert.throws(
    () => track([{ ...pause, endFrame: 41 }]),
    /caber no intervalo/,
  );
  assert.throws(
    () =>
      track([
        {
          kind: 'viseme',
          startFrame: 5,
          endFrame: 8,
          shape: 'wide',
          transition: { inFrames: 2, outFrames: 1 },
        },
      ]),
    /reservar um frame/,
  );
  assert.throws(() =>
    track([
      {
        kind: 'viseme',
        startFrame: 5,
        endFrame: 8,
        shape: 'wide',
        intensity: 1.2,
      },
    ]),
  );
  assert.throws(() => track([]).sample(3.5), /inteiro/);
  const single = track([
    { kind: 'viseme', startFrame: 5, endFrame: 6, shape: 'mbp' },
  ]);
  assert.deepEqual(single.sample(5).mouth, mouth('mbp'));
});

test('localized timestamp tracks keep their own timing, with shared adjacent boundaries', () => {
  const english = speechEventsFromMilliseconds(
    [
      {
        kind: 'viseme',
        startMs: 100,
        endMs: 217,
        shape: 'fv',
        transition: cut,
      },
      {
        kind: 'viseme',
        startMs: 217,
        endMs: 400,
        shape: 'round',
        transition: cut,
      },
    ],
    30,
  );
  const spanish = speechEventsFromMilliseconds(
    [
      {
        kind: 'viseme',
        startMs: 200,
        endMs: 500,
        shape: 'wide',
        transition: cut,
      },
    ],
    30,
  );
  assert.deepEqual(
    english.map(({ startFrame, endFrame }) => [startFrame, endFrame]),
    [
      [3, 7],
      [7, 12],
    ],
  );
  assert.deepEqual(track(english, 'en-US').sample(7).mouth, mouth('round'));
  assert.deepEqual(track(spanish, 'es').sample(7).mouth, mouth('wide'));
  assert.equal(track(spanish, 'es').language, 'es');
  assert.throws(
    () =>
      speechEventsFromMilliseconds(
        [{ kind: 'pause', startMs: 1, endMs: 4 }],
        30,
      ),
    /duração positiva/,
  );
  assert.throws(
    () =>
      speechEventsFromMilliseconds(
        [
          { kind: 'pause', startMs: 50, endMs: 101 },
          { kind: 'pause', startMs: 100, endMs: 210 },
        ],
        30,
      ),
    /timestamps em ordem/,
  );
});

test('eight bill shapes stay distinct, anchored and morph at every view', () => {
  for (const view of ['front', 'three-quarter', 'side'] as const) {
    const layout = rigLayout(view, resolveDuckPose(view));
    const draw = (shape: DuckMouthShape, intensity = 1) =>
      speechBillGeometry(view, mouth(shape, intensity), layout, 0);
    const profiles = duckMouthShapes.map((shape) =>
      JSON.stringify(draw(shape)),
    );
    assert.equal(new Set(profiles).size, 8);
    const neutral = draw('rest');
    const rounded = draw('round');
    assert.deepEqual(draw('round', 0), neutral);
    assert.equal(neutral.cavityVisible, 0);
    assert.equal(draw('mbp').cavityVisible, 1);
    assert.equal(draw('fv').lining, 1);
    assert.equal(draw('shout').tongue, 1);
    const morph = (mix: number) =>
      speechBillGeometry(
        view,
        {
          from: restingMouth,
          to: { shape: 'round', intensity: 1 },
          mix,
        },
        layout,
        0,
      );
    assert.deepEqual(morph(0), neutral);
    assert.deepEqual(morph(1), rounded);
    const between = morph(0.5);
    assert.equal(between.cavityVisible, 0.5);
    assert.notEqual(between.silhouette, rounded.silhouette);
    assert.ok(
      between.silhouette.startsWith(`M ${layout.marks.rim[0].join(' ')} C`),
    );
    assert.ok(!profiles.some((profile) => /NaN|Infinity/.test(profile)));
  }
});

test('speech is sampled separately from gaze, blinking and wing pose', () => {
  const speech = track([
    {
      kind: 'viseme',
      startFrame: 5,
      endFrame: 35,
      shape: 'wide',
      transition: cut,
    },
  ]);
  const pose = composeDuckMotion(
    'three-quarter',
    21,
    [naturalBlink({ start: 17 }), pointWing({ start: 0, duration: 45 })],
    { expression: 'irritado', controls: { gaze: { x: 0.6 } } },
  );
  assert.ok(pose.eyeRight.blink > 0.9);
  assert.ok(pose.wingLeft.point > 0.9);
  assert.equal(pose.gaze.x, 0.6);
  assert.deepEqual(speech.sample(21).mouth, mouth('wide'));
});
