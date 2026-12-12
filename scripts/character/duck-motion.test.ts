import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as act from '../../src/animations/character/index.ts';
import { resolveDuckPose } from '../../src/components/character/rig/expressions.ts';
import {
  getDuckAnchors,
  rigLayout,
} from '../../src/components/character/rig/layout.ts';
import { posedWingPaths } from '../../src/components/character/rig/wing-contours.ts';
import type { DuckMotion } from '../../src/animations/character/index.ts';

const compose = (frame: number, ...layers: DuckMotion[]) =>
  act.composeDuckMotion('three-quarter', frame, layers);

test('empty motion lists are opt-in and later overrides affect only their channels', () => {
  assert.deepEqual(compose(80), resolveDuckPose('three-quarter'));
  const position: DuckMotion = () => ({
    add: { root: { x: 100 }, head: { rotation: 7 } },
  });
  const gaze: DuckMotion = () => ({ set: { gaze: { x: -0.8 } } });
  const partial: DuckMotion = () => ({
    set: { head: { rotation: -3 } },
    add: { wingLeft: { rotation: 50 }, gaze: { y: 0.4 } },
  });
  const pose = compose(80, position, gaze, partial);
  assert.equal(pose.root.x, 100);
  assert.equal(pose.head.rotation, -3);
  assert.equal(pose.wingLeft.rotation, 28);
  assert.equal(pose.wingRight.rotation, 0);
  assert.deepEqual(pose.gaze, { x: -0.8, y: 0.4 });
  assert.equal(compose(80, partial, position).head.rotation, 4);
});

test('facial overlays preserve independent gaze, wing form and an active blink', () => {
  const closed: DuckMotion = () => ({ add: { eyeRight: { blink: 1 } } });
  const look = act.changeGaze({ target: [-0.65, 0.32], duration: 10 });
  const expression: DuckMotion = () => ({
    face: { expression: 'surpreso', weight: 1 },
  });
  const pose = compose(42, look, closed, act.pointWing(), expression);
  assert.equal(pose.eyeRight.blink, 1);
  assert.equal(pose.eyeRight.opening, 1);
  assert.equal(pose.browRight.arch, 0.95);
  assert.equal(pose.gaze.x, -0.65);
  assert.equal(pose.gaze.y, 0.32);
  const pointing = compose(24, act.pointWing());
  assert.ok(pointing.wingLeft.point > 0.9);
  const gesture = compose(24, act.pointWing(), act.wingsOnHips());
  assert.ok(gesture.wingLeft.hip > 0.9);
  assert.equal(gesture.wingLeft.point, 0);
});

test('gestures respect frame ranges, custom curves, direction and release', () => {
  const move = act.tiltHead({ start: 30, duration: 60, direction: -1 });
  assert.deepEqual(compose(29, move), compose(29));
  assert.deepEqual(compose(90, move), compose(90));
  assert.ok(compose(55, move).head.rotation < -10);
  const reversed = act.tiltHead({ start: 30, duration: 60, direction: 1 });
  assert.equal(
    compose(55, move).head.rotation,
    -compose(55, reversed).head.rotation,
  );
  const fast = act.changeGaze({
    target: [1, 0],
    duration: 30,
    curve: () => 0.5,
  });
  assert.equal(compose(1, fast).gaze.x, 1);
  assert.equal(
    compose(1, act.changeGaze({ target: [1, 0], duration: 30, intensity: 0 }))
      .gaze.x,
    0,
  );
  assert.throws(() => act.naturalBlink({ duration: 0 }), RangeError);
  assert.throws(() => act.run({ cycles: 1.5 }), RangeError);
  assert.throws(() => act.jump({ height: Infinity }), RangeError);
});

test('a central walking stance plants the visible foot while the root travels', () => {
  const layer = act.walk({ duration: 120, distance: 360, cycles: 2 });
  const a = act.composeDuckMotion('side', 72, [layer]);
  const b = act.composeDuckMotion('side', 78, [layer]);
  const anchorsA = getDuckAnchors('side', a);
  const anchorsB = getDuckAnchors('side', b);
  assert.ok(b.root.x > a.root.x);
  assert.ok(Math.abs(anchorsA.footRight[0] - anchorsB.footRight[0]) < 1e-8);
  assert.ok(Math.abs(anchorsA.footRight[1] - anchorsB.footRight[1]) < 1e-8);
  assert.ok(anchorsA.footLeft);
  assert.equal(act.composeDuckMotion('side', 120, [layer]).root.x, 360);
  assert.equal(
    getDuckAnchors('side', act.composeDuckMotion('side', 120, [layer]))
      .footLeft,
    undefined,
  );
});

test('running has suspension and a jump compresses, lifts and retains its landing position', () => {
  const run = compose(72.75, act.run({ duration: 100, cycles: 2 }));
  assert.ok(run.root.y < -10);
  assert.ok(run.legRight.y + run.root.y < 0);
  assert.ok(run.legLeft.y + run.root.y < 0);
  const jump = act.jump({ duration: 100, height: 130, distance: 40 });
  const prepare = compose(17, jump);
  assert.ok(prepare.root.y > 12);
  assert.equal(prepare.root.y + prepare.legRight.y, 0);
  assert.ok(compose(48, jump).root.y < -125);
  assert.equal(compose(106, jump).root.x, 40);
  assert.equal(compose(106, jump).legRight.y, 0);
  assert.ok(compose(80, act.sit()).root.y > 70);
});

test('entry starts offscreen and exit holds its offset in either direction', () => {
  const enter = act.enterScene({
    start: 10,
    duration: 35,
    distance: 540,
    direction: -1,
  });
  const exit = act.exitScene({
    start: 65,
    duration: 35,
    distance: 505,
    direction: -1,
  });
  assert.equal(compose(0, enter, exit).root.x, 540);
  assert.equal(compose(50, enter, exit).root.x, 0);
  assert.equal(compose(105, enter, exit).root.x, -505);
});

test('posed wing contours stay finite and point anchors follow the visible wing', () => {
  for (const view of ['front', 'three-quarter', 'side'] as const) {
    const left = act.composeDuckMotion(view, 25, [
      act.pointWing({ direction: -1 }),
    ]);
    const right = act.composeDuckMotion(view, 25, [
      act.pointWing({ direction: 1 }),
    ]);
    const atRest = getDuckAnchors(view, resolveDuckPose(view));
    const rightAnchors = getDuckAnchors(view, right);
    assert.ok(getDuckAnchors(view, left).wingRight[0] < atRest.wingRight[0]);
    assert.ok(
      (rightAnchors.wingLeft ?? rightAnchors.wingRight)[0] >
        (atRest.wingLeft ?? atRest.wingRight)[0],
    );
    for (const clip of [act.pointWing(), act.crossWings(), act.wingsOnHips()]) {
      for (const frame of [12, 22, 30, 40]) {
        const pose = act.composeDuckMotion(view, frame, [clip]);
        const layout = rigLayout(view, pose);
        for (const side of ['left', 'right'] as const) {
          const part = layout.drawing.find(
            ({ name }) => name === `wing-${side}`,
          );
          const form = layout.wingForms[side];
          if (!form || !part) continue;
          const [path] = posedWingPaths(part.paths[0], form);
          assert.match(path.d, /^M .* Z$/);
          assert.doesNotMatch(path.d, /NaN|Infinity/);
        }
      }
    }
  }
});

test('delayed beats respect visibility, anticipation and separation between reactions', () => {
  const delay = act.delayedReaction({ start: 10, duration: 85, delay: 30 });
  assert.deepEqual(compose(39, delay), compose(39));
  assert.ok(compose(54, delay).eyeRight.opening > 0.85);
  const double = act.doubleReaction({ duration: 100, first: 10, second: 60 });
  assert.ok(compose(22, double).eyeRight.opening > 0.62);
  assert.deepEqual(compose(49, double), compose(49));
  assert.ok(compose(70, double).eyeRight.opening > 0.94);
  const object = act.reactToObject({
    target: [420, 230],
    visibleAt: 40,
    delay: 12,
    duration: 100,
  });
  assert.deepEqual(compose(39, object), compose(39));
  assert.ok(compose(49, object).gaze.x > 0.6);
  assert.equal(compose(49, object).eyeRight.opening, 0.52);
  assert.ok(compose(68, object).eyeRight.opening > 0.9);
  const reveal = act.anticipateReveal({ revealAt: 55 });
  assert.equal(compose(54, reveal).bill.opening, 0.32);
  assert.ok(compose(55, reveal).bill.opening > 0.6);
  assert.throws(
    () => act.doubleReaction({ first: 50, second: 40 }),
    RangeError,
  );
  assert.throws(
    () => act.reactToObject({ target: [10, 50], visibleAt: 80, duration: 50 }),
    RangeError,
  );
});

test('custom motion samples a preceding layer and every motion varies deterministically', () => {
  const motion: DuckMotion = ({ pose }) => ({
    add: { gaze: { x: pose.root.x / 400 } },
  });
  const travel = act.walk({ distance: 200, duration: 100 });
  assert.equal(compose(40, travel, motion).gaze.x, 0.2);
  const library = [
    act.naturalBlink(),
    act.breathe(),
    act.changeGaze(),
    act.tiltHead(),
    act.waveWing(),
    act.pointWing(),
    act.explainWithWings(),
    act.crossWings(),
    act.shrug(),
    act.wingsOnHips(),
    act.walk(),
    act.run(),
    act.jump(),
    act.sit(),
    act.enterScene(),
    act.exitScene(),
    act.judgmentLook(),
    act.delayedReaction(),
    act.doubleReaction(),
    act.exaggeratedSurprise(),
    act.indignation(),
    act.disappointment(),
    act.lookAtCamera(),
    act.awkwardPause(),
    act.reactToObject({ target: [380, 230] }),
    act.anticipateReveal(),
  ];
  const rest = JSON.stringify(compose(0));
  for (const clip of library) {
    const snapshots = Array.from({ length: 110 }, (_, frame) =>
      compose(frame, clip),
    );
    assert.ok(snapshots.some((pose) => JSON.stringify(pose) !== rest));
    assert.deepEqual(compose(32, clip), snapshots[32]);
  }
});
