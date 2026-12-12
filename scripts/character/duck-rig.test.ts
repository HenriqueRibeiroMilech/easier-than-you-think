import assert from 'node:assert/strict';
import { test } from 'node:test';
import { duckControlRanges } from '../../src/components/character/rig/controls.ts';
import {
  blinkAtFrame,
  duckExpressions,
  resolveDuckPose,
  sampleDuckPose,
  type DuckExpression,
} from '../../src/components/character/rig/expressions.ts';
import { getDuckAnchors } from '../../src/components/character/rig/layout.ts';

test('the expression sheet has all sixteen distinct presets in its original order', () => {
  assert.deepEqual(
    Object.values(duckExpressions).map(({ label }) => label),
    [
      'Neutro',
      'Debochado',
      'Feliz',
      'Rindo Exagerado',
      'Irritado',
      'Furioso',
      'Confuso',
      'Surpreso',
      'Desconfiado',
      'Entediado',
      'Triste',
      'Desesperado',
      'Convencido',
      'Pensativo',
      'Envergonhado',
      'Indignado',
    ],
  );
  const expressions = Object.keys(duckExpressions) as DuckExpression[];
  assert.equal(
    new Set(
      expressions.map((expression) =>
        JSON.stringify(resolveDuckPose('three-quarter', expression)),
      ),
    ).size,
    16,
  );
  assert.equal(resolveDuckPose('three-quarter').bill.opening, 0.32);
  assert.ok(resolveDuckPose('three-quarter', 'neutro').bill.opening < 0.1);
  assert.equal(resolveDuckPose('side').browRight.opacity, 0);
  assert.equal(resolveDuckPose('side', 'surpreso').browRight.opacity, 1);
});

test('overrides are independent, bounded, and fall back for nonfinite numbers', () => {
  const preset = resolveDuckPose('front', 'confuso');
  const result = resolveDuckPose('front', 'confuso', {
    gaze: { x: -10, y: Number.NaN },
    eyeRight: { blink: 0.8 },
    browLeft: { rotation: -22, arch: Infinity },
    wingRight: { rotation: 90 },
    bill: { opening: 4 },
  });
  assert.deepEqual(result.gaze, { x: -1, y: preset.gaze.y });
  assert.deepEqual(result.eyeRight, { ...preset.eyeRight, blink: 0.8 });
  assert.deepEqual(result.eyeLeft, preset.eyeLeft);
  assert.equal(result.browLeft.rotation, -22);
  assert.equal(result.browLeft.arch, preset.browLeft.arch);
  assert.equal(
    result.wingRight.rotation,
    duckControlRanges.wingRight.rotation[2],
  );
  assert.deepEqual(result.wingLeft, preset.wingLeft);
  assert.equal(result.bill.opening, 1);
  assert.deepEqual(resolveDuckPose('front', 'confuso'), preset);
});

test('smooth keyframes interpolate channels; cuts hold the previous pose until their frame', () => {
  const from = { frame: 10, expression: 'neutro' } as const;
  const to = {
    frame: 30,
    expression: 'surpreso',
    controls: { head: { rotation: 10 } },
  } as const;
  const before = resolveDuckPose('front', 'neutro');
  const after = resolveDuckPose('front', 'surpreso', to.controls);
  assert.deepEqual(sampleDuckPose('front', [from, to], 0), before);
  assert.deepEqual(sampleDuckPose('front', [from, to], 40), after);
  assert.equal(sampleDuckPose('front', [from, to], 20).head.rotation, 5);
  assert.equal(sampleDuckPose('front', [from, to], 15).head.rotation, 1.5625);
  assert.deepEqual(
    sampleDuckPose('front', [from, { ...to, transition: 'cut' }], 29),
    before,
  );
  assert.deepEqual(
    sampleDuckPose('front', [from, { ...to, transition: 'cut' }], 30),
    after,
  );
  assert.deepEqual(sampleDuckPose('front', [], 20), resolveDuckPose('front'));
  assert.throws(() => sampleDuckPose('front', [to, from], 15), RangeError);
  assert.throws(() => sampleDuckPose('front', [from, from], 15), RangeError);
  assert.throws(() => sampleDuckPose('front', [{ frame: -1 }], 15), RangeError);
  assert.throws(() => sampleDuckPose('front', [], Number.NaN), RangeError);
});

test('blink depends on the sampled frame, reaches closure and returns to rest', () => {
  assert.equal(blinkAtFrame(16, 20), 0);
  assert.equal(blinkAtFrame(20, 20), 1);
  assert.equal(blinkAtFrame(25, 20), 0);
  assert.ok(blinkAtFrame(19, 20) > blinkAtFrame(18, 20));
  assert.ok(blinkAtFrame(21, 20) > blinkAtFrame(23, 20));
  assert.throws(() => blinkAtFrame(20, 20, 0), RangeError);
});

test('anchors follow their parent transforms and omit hidden profile limbs', () => {
  const view = 'three-quarter';
  const rest = getDuckAnchors(view, resolveDuckPose(view));
  const articulated = getDuckAnchors(
    view,
    resolveDuckPose(view, undefined, {
      head: { rotation: -12 },
      wingRight: { rotation: 24 },
      footRight: { rotation: 18, x: 4 },
    }),
  );
  assert.notDeepEqual(rest.chin, articulated.chin);
  assert.notDeepEqual(rest.wingRight, articulated.wingRight);
  assert.deepEqual(rest.wingLeft, articulated.wingLeft);
  assert.equal(articulated.footRight[0], rest.footRight[0] + 4);
  assert.deepEqual(rest.footLeft, articulated.footLeft);
  assert.deepEqual(rest.ground, articulated.ground);
  const shifted = getDuckAnchors(
    view,
    resolveDuckPose(view, undefined, { root: { x: 20, y: -15 } }),
  );
  assert.deepEqual(shifted.chin, [rest.chin[0] + 20, rest.chin[1] - 15]);
  const profile = getDuckAnchors('side', resolveDuckPose('side'));
  assert.equal(profile.wingLeft, undefined);
  assert.equal(profile.footLeft, undefined);
});
