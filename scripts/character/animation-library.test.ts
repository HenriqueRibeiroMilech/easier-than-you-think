import assert from 'node:assert/strict';
import { test } from 'node:test';
import { composeDuckMotion } from '../../src/animations/character/motion.ts';
import {
  pointAtObject,
  samplePropTransfer,
  trackObject,
} from '../../src/animations/character/interactions.ts';
import { reactToObject } from '../../src/animations/character/reactions.ts';
import { gazeForObject } from '../../src/animations/character/object-target.ts';
import {
  sampleLayerMotion,
  sampleProgress,
} from '../../src/animations/layer-motion.ts';
import { arrowGeometry } from '../../src/animations/mark-motion.ts';
import {
  mergeLayerTransforms,
  sampleCounter,
  sampleImpact,
  sampleLayerKeyframes,
  sampleParallax,
  wipeClip,
} from '../../src/animations/object-motion.ts';
import {
  attachTo,
  getDuckAnchorFrames,
  propPlacement,
  wingHasAttachment,
} from '../../src/components/character/rig/anchor-frames.ts';
import { resolveDuckPose } from '../../src/components/character/rig/expressions.ts';
import {
  applyMatrix,
  invertMatrix,
  multiply,
} from '../../src/components/character/rig/geometry.ts';
import {
  getDuckAnchors,
  rigLayout,
} from '../../src/components/character/rig/layout.ts';

const window = { startFrame: 10, endFrame: 30 };
const middle = 20;

test('gaze keeps its head-relative direction under a transformed rig', () => {
  for (const view of ['front', 'three-quarter', 'side'] as const) {
    const local = resolveDuckPose(view);
    const transformed = resolveDuckPose(view, 'debochado', {
      root: { x: 120, y: -90, scale: 1.5, rotation: 30 },
      body: { x: 15, y: -7, rotation: -10 },
      head: { rotation: 12, y: 6 },
    });
    const at: readonly [number, number] = [92, -49];
    const target = (pose: typeof local) =>
      applyMatrix(getDuckAnchorFrames(view, pose).face!, at);
    const a = gazeForObject(view, local, target(local));
    const b = gazeForObject(view, transformed, target(transformed));
    assert.ok(a.x > 0 && a.y < 0);
    assert.ok(Math.abs(a.x - b.x) < 1e-9 && Math.abs(a.y - b.y) < 1e-9);
  }
});

test('only the wing carrying an attachment yields its thinking gesture', () => {
  const held = [{ layer: 'front', placement: { anchor: 'wingLeft' } }] as const;
  const table = [
    { layer: 'behind', placement: { stage: propPlacement([430, 440]) } },
  ] as const;
  const usingNearWing = [
    {
      layer: 'under-wing-right',
      placement: { stage: propPlacement([93, 490]) },
    },
  ] as const;
  assert.equal(wingHasAttachment(undefined, 'left'), false);
  assert.equal(wingHasAttachment(held, 'left'), true);
  assert.equal(wingHasAttachment(held, 'right'), false);
  assert.equal(wingHasAttachment(table, 'left'), false);
  assert.equal(wingHasAttachment(usingNearWing, 'right'), true);
});

test('layer sampling preserves existing midpoint, hold and cut behavior', () => {
  const motion = {
    ...window,
    from: { x: -100, scale: 0.8 },
    to: { x: 50, opacity: 0.5 },
  };
  assert.deepEqual(sampleLayerMotion(0, motion, { y: 10 }), {
    x: -100,
    y: 10,
    scale: 0.8,
    rotation: 0,
    opacity: 1,
  });
  assert.deepEqual(sampleLayerMotion(middle, motion, { y: 10 }), {
    x: -25,
    y: 10,
    scale: 0.9,
    rotation: 0,
    opacity: 0.75,
  });
  assert.equal(sampleLayerMotion(40, motion).x, 50);
  const cut = { startFrame: 10, endFrame: 10 };
  assert.equal(sampleProgress(9, cut), 0);
  assert.equal(sampleProgress(10, cut), 1);
});

test('object keyframes support anticipation, arrival and exit; impacts settle', () => {
  const frames = [
    { frame: 0, transform: { x: 150 } },
    { frame: 10, transform: { x: 166 } },
    { frame: 30, transform: { x: 0, scale: 1.2 } },
    { frame: 70, transform: { x: -170, opacity: 0 } },
  ] as const;
  assert.equal(sampleLayerKeyframes(-3, frames).x, 150);
  assert.equal(sampleLayerKeyframes(10, frames).x, 166);
  const atContact = sampleLayerKeyframes(30, frames);
  assert.equal(atContact.x, 0);
  assert.equal(sampleLayerKeyframes(71, frames).opacity, 0);
  assert.throws(
    () => sampleLayerKeyframes(10, [frames[1], frames[0]]),
    /ordem crescente/,
  );
  const impact = { startFrame: 30, endFrame: 55, x: 13, scale: 0.2 };
  assert.deepEqual(sampleImpact(29, impact), {});
  assert.equal(sampleImpact(30, impact).x, 13);
  assert.ok(Math.abs(sampleImpact(50, impact).x!) < 1);
  assert.deepEqual(
    mergeLayerTransforms(atContact, sampleImpact(55, impact)),
    atContact,
  );
});

test('reveal, arrow, counter and parallax share a clamped frame window', () => {
  const geometry = arrowGeometry(
    { x: 0, y: 40 },
    { x: 100, y: 40 },
    5,
    sampleProgress(middle, window),
  )!;
  assert.deepEqual(geometry.tip, { x: 50, y: 40 });
  assert.ok(geometry.left.x < geometry.tip.x);
  assert.equal(arrowGeometry({ x: 0, y: 0 }, { x: 0, y: 0 }, 5), undefined);
  assert.equal(wipeClip(0.5, 'right'), 'inset(0 50% 0 0)');
  assert.equal(wipeClip(2, 'up'), 'inset(0% 0 0 0)');
  assert.equal(sampleCounter(middle, window, 0, 24), 12);
  assert.equal(sampleCounter(40, window, 24, 8), 8);
  assert.deepEqual(
    sampleParallax(30, { ...window, to: { x: 92, y: -20 } }, 0.25),
    { x: 23, y: -5, scale: 1 },
  );
});

test('transformed grips coincide with rig anchors in all views', () => {
  for (const view of ['front', 'three-quarter', 'side'] as const) {
    const pose = resolveDuckPose(view, 'neutro', {
      root: { scale: 1.3, x: 28, rotation: 6 },
      body: { rotation: -12 },
      head: { rotation: 17 },
      wingRight: { point: 0.84, pointDirection: 1, rotation: 18 },
    });
    const frames = getDuckAnchorFrames(view, pose);
    const points = getDuckAnchors(view, pose);
    const [x, y] = applyMatrix(frames.wingRight!, [0, 0]);
    assert.ok(
      Math.hypot(x - points.wingRight[0], y - points.wingRight[1]) < 1e-8,
    );
    assert.equal(Boolean(frames.wingLeft), view !== 'side');
    const world = multiply(
      rigLayout(view, pose).matrices.root,
      rigLayout(view, pose).matrices.body,
    );
    const reconstructed = multiply(
      world,
      multiply(invertMatrix(world), frames.wingRight!),
    );
    assert.ok(
      reconstructed.every(
        (value, index) => Math.abs(value - frames.wingRight![index]) < 1e-8,
      ),
    );
    const upright = attachTo(frames.wingRight!, {
      upright: true,
      offset: [0, -5],
    });
    assert.equal(upright[1], 0);
    assert.ok(
      Math.abs(
        upright[5] - (y - 5 * Math.hypot(...frames.wingRight!.slice(0, 2))),
      ) < 1e-8,
    );
  }
});

test('handoff preserves exact ends, positive scale and shortest rotation', () => {
  const from = propPlacement([408, 452], 170);
  const to = propPlacement([500, 417], -170, 1.15);
  assert.equal(samplePropTransfer(10, window, from, to, 20), from);
  assert.equal(samplePropTransfer(30, window, from, to, 20), to);
  const transfer = samplePropTransfer(middle, window, from, to, 20);
  assert.ok(transfer[0] < -1);
  assert.deepEqual(transfer.slice(4), [454, 414.5]);
});

test('moving points own gaze and point direction only during their marks', () => {
  const target = (frame: number) =>
    frame < 20 ? undefined : ([frame < 44 ? 410 : 30, 190] as const);
  const layers = [
    trackObject({ target, duration: 90 }),
    reactToObject({ target, visibleAt: 20, delay: 15, duration: 90 }),
  ];
  const neutral = resolveDuckPose('three-quarter');
  assert.deepEqual(composeDuckMotion('three-quarter', 16, layers), neutral);
  assert.ok(composeDuckMotion('three-quarter', 40, layers).gaze.x > 0);
  assert.ok(composeDuckMotion('three-quarter', 49, layers).gaze.x < 0);
  const pointing = composeDuckMotion('three-quarter', 30, [
    pointAtObject({ side: 'left', target: [470, 402], duration: 60 }),
  ]);
  assert.equal(pointing.wingLeft.point, 1);
  assert.equal(pointing.wingRight.point, 0);
  const layout = rigLayout('three-quarter', pointing);
  const origin = applyMatrix(layout.matrices.wingLeft, layout.pivots.wingLeft!);
  const end = getDuckAnchors('three-quarter', pointing).wingLeft!;
  const slope = (point: readonly [number, number]) =>
    (point[1] - origin[1]) / (point[0] - origin[0]);
  assert.ok(Math.abs(slope(end) - slope([470, 402])) < 1e-8);
});
