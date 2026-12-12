import { sampleProgress, type FrameWindow } from '../layer-motion.ts';
import { propPlacement } from '../../components/character/rig/anchor-frames.ts';
import {
  applyMatrix,
  invertMatrix,
  multiply,
  type Matrix,
} from '../../components/character/rig/geometry.ts';
import { rigLayout } from '../../components/character/rig/layout.ts';
import { wingDeformation } from '../../components/character/rig/limbs.ts';
import type { CharacterSide } from '../../components/character/types.ts';
import { wingForm } from './gestures.ts';
import {
  arrive,
  gesture,
  motionClip,
  type DuckMotion,
  type MotionOptions,
} from './motion.ts';
import {
  gazeForObject,
  readObjectTarget,
  type ObjectTarget,
} from './object-target.ts';

export type { ObjectTarget } from './object-target.ts';

export function trackObject(
  options: MotionOptions & { target: ObjectTarget },
): DuckMotion {
  return motionClip(options, 60, ({ frame, view, pose, time, strength }) => {
    const target = readObjectTarget(options.target, frame);
    if (!target) return undefined;
    return {
      set: { gaze: gazeForObject(view, pose, target) },
      weight: Math.max(
        0,
        (options.after === 'hold' ? arrive(time) : gesture(time)) * strength,
      ),
    };
  });
}

export function pointAtObject(
  options: MotionOptions & { target: ObjectTarget; side?: CharacterSide },
): DuckMotion {
  return motionClip(options, 52, ({ view, pose, frame, time, strength }) => {
    const target = readObjectTarget(options.target, frame);
    const amount = Math.max(0, gesture(time) * strength);
    if (!target || amount === 0) return undefined;
    const { matrices, pivots, wingTips } = rigLayout(view, pose);
    const [x, y] = applyMatrix(
      invertMatrix(multiply(matrices.root, matrices.body)),
      target,
    );
    const right =
      view === 'side' ||
      (options.side ?? (x < pivots.body[0] ? 'right' : 'left')) === 'right';
    const key = right ? 'wingRight' : 'wingLeft';
    const pivot = (right ? pivots.wingRight : pivots.wingLeft)!;
    const wingTip = (right ? wingTips.right : wingTips.left)!;
    const dx = x - pivot[0] - pose[key].x;
    const direction = dx < 0 ? -1 : 1;
    const form = wingForm('point', amount, direction);
    // Aim from the articulated wing pivot using the contour's bent tip.
    const tip =
      wingDeformation(view, right ? 'right' : 'left', pivot, wingTip, {
        ...pose[key],
        ...form,
      })?.point(wingTip) ?? wingTip;
    const dy = y - pivot[1] - pose[key].y;
    const angle =
      Math.atan2(dy, dx) - Math.atan2(tip[1] - pivot[1], tip[0] - pivot[0]);
    const aim = Math.atan2(Math.sin(angle), Math.cos(angle)) * (180 / Math.PI);
    return {
      set: {
        [key]: {
          ...form,
          rotation:
            pose[key].rotation +
            (aim / (view === 'side' ? 0.54 : 1) - pose[key].rotation) *
              form.point,
        },
      },
    };
  });
}

export function samplePropTransfer(
  frame: number,
  timing: FrameWindow,
  from: Matrix,
  to: Matrix,
  lift = 0,
): Matrix {
  const t = sampleProgress(frame, timing);
  if (t === 0) return from;
  if (t === 1) return to;
  const fromAngle = Math.atan2(from[1], from[0]);
  const toAngle = Math.atan2(to[1], to[0]);
  const delta = Math.atan2(
    Math.sin(toAngle - fromAngle),
    Math.cos(toAngle - fromAngle),
  );
  const fromScale = Math.hypot(from[0], from[1]);
  const toScale = Math.hypot(to[0], to[1]);
  return propPlacement(
    [
      from[4] + (to[4] - from[4]) * t,
      from[5] + (to[5] - from[5]) * t - Math.sin(Math.PI * t) * lift,
    ],
    ((fromAngle + delta * t) * 180) / Math.PI,
    fromScale + (toScale - fromScale) * t,
  );
}
