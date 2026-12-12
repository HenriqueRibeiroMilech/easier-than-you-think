import type {
  CharacterPartName,
  CharacterSide,
  CharacterView,
  Point,
} from '../types.ts';
import { characterViews } from '../views/index.ts';
import type { DuckPose } from './controls.ts';
import { applyMatrix, around, identity, multiply } from './geometry.ts';
import { profileFarLeg, wingDeformation } from './limbs.ts';

const ground: Point = [225, 607];

const calibration = {
  front: {
    shoulder: [224, 371],
    neck: [321, 374],
    crestBase: [
      [139, 121],
      [222, 77],
    ],
    rim: [
      [181, 269],
      [282, 274],
    ],
    closedRim: 'M 179 289 C 187 298 200 295 215 289 Q 224 285 235 283',
    chin: [232, 323],
    face: [226, 188],
    crown: [223, 112],
    cheek: [147, 257],
    accent: [388, 115],
    wingtips: { right: [42, 399], left: [403, 399] },
  },
  'three-quarter': {
    shoulder: [218, 369],
    neck: [319, 375],
    crestBase: [
      [121, 124],
      [199, 77],
    ],
    rim: [
      [234, 278],
      [343, 255],
    ],
    closedRim: 'M 234 281 C 237 293 244 294 255 290 C 267 285 278 277 290 270',
    chin: [272, 308],
    face: [260, 184],
    crown: [210, 102],
    cheek: [140, 256],
    accent: [386, 106],
    wingtips: { right: [63, 405], left: [357, 404] },
  },
  side: {
    shoulder: [212, 373],
    neck: [313, 393],
    crestBase: [
      [129, 123],
      [198, 78],
    ],
    rim: [
      [273, 273],
      [347, 255],
    ],
    closedRim: 'M 273 277 Q 275 292 289 282 Q 299 276 310 270',
    chin: [310, 296],
    face: [300, 181],
    crown: [230, 103],
    cheek: [176, 258],
    accent: [365, 106],
    wingtips: { right: [128, 447] },
  },
} as const satisfies Record<
  CharacterView,
  {
    shoulder: Point;
    neck: readonly [number, number];
    crestBase: readonly [Point, Point];
    rim: readonly [Point, Point];
    closedRim: string;
    chin: Point;
    face: Point;
    crown: Point;
    cheek: Point;
    accent: Point;
    wingtips: Partial<Record<CharacterSide, Point>>;
  }
>;

const sideFarLeg = profileFarLeg(characterViews.side);

export function rigLayout(view: CharacterView, pose: DuckPose) {
  const profile = view === 'side';
  const showFarLeg = profile && pose.legLeft.profileVisibility > 0;
  const drawing = showFarLeg
    ? [...sideFarLeg, ...characterViews.side]
    : characterViews[view];
  const marks = calibration[view];
  const pivot = (part: CharacterPartName) =>
    drawing.find(({ name }) => name === part)?.pivot;
  const headPivot = pivot('head')!;
  const wingRightPivot = pivot('wing-right')!;
  const wingLeftPivot = pivot('wing-left');
  const footRightPivot = pivot('foot-right')!;
  const footLeftPivot = pivot('foot-left');
  const wingtips: Partial<Record<CharacterSide, Point>> = marks.wingtips;
  const wingRightTip = wingtips.right!;
  const wingLeftTip = wingtips.left;
  const footOffset = (
    foot: DuckPose['footRight'],
    leg: DuckPose['legRight'],
  ) => ({
    ...foot,
    x: foot.x + leg.x,
    y: foot.y + leg.y,
  });
  // Profile feathers are folded and have less travel than the open wings.
  const rightWing = profile
    ? { ...pose.wingRight, rotation: pose.wingRight.rotation * 0.54 }
    : pose.wingRight;

  return {
    marks,
    drawing,
    wingTips: { right: wingRightTip, left: wingLeftTip },
    wingForms: {
      right: wingDeformation(
        view,
        'right',
        wingRightPivot,
        wingRightTip,
        pose.wingRight,
      ),
      left:
        wingLeftPivot && wingLeftTip
          ? wingDeformation(
              view,
              'left',
              wingLeftPivot,
              wingLeftTip,
              pose.wingLeft,
            )
          : undefined,
    },
    pivots: {
      ground,
      body: pivot('body')!,
      head: headPivot,
      shoulder: marks.shoulder,
      wingRight: wingRightPivot,
      wingLeft: wingLeftPivot,
      footRight: footRightPivot,
      footLeft: footLeftPivot,
      jaw: pivot('bill-lower')!,
      beak: pivot('bill-upper')!,
      crest: pivot('crest')!,
    },
    matrices: {
      root: around(ground, pose.root),
      body: around(pivot('body')!, pose.body),
      head: multiply(
        around(marks.shoulder, pose.neck),
        around(headPivot, pose.head),
      ),
      crest: around(pivot('crest')!, pose.crest),
      bill: around(pivot('bill-upper')!, pose.billUpper),
      jaw: around(pivot('bill-lower')!, pose.billLower),
      wingRight: around(wingRightPivot, rightWing),
      wingLeft: wingLeftPivot ? around(wingLeftPivot, pose.wingLeft) : identity,
      footRight: around(
        footRightPivot,
        footOffset(pose.footRight, pose.legRight),
      ),
      footLeft: footLeftPivot
        ? around(footLeftPivot, footOffset(pose.footLeft, pose.legLeft))
        : identity,
    },
  };
}

export function getDuckAnchors(view: CharacterView, pose: DuckPose) {
  const { matrices, pivots, marks, wingForms, wingTips } = rigLayout(
    view,
    pose,
  );
  const body = multiply(matrices.root, matrices.body);
  const head = multiply(body, matrices.head);
  return {
    ground: applyMatrix(matrices.root, pivots.ground),
    neck: applyMatrix(head, pivots.head),
    chin: applyMatrix(multiply(head, matrices.bill), marks.chin),
    bill: applyMatrix(multiply(head, matrices.bill), pivots.beak),
    wingRight: applyMatrix(
      multiply(body, matrices.wingRight),
      wingForms.right?.point(wingTips.right) ?? wingTips.right,
    ),
    wingLeft:
      wingTips.left &&
      applyMatrix(
        multiply(body, matrices.wingLeft),
        wingForms.left?.point(wingTips.left) ?? wingTips.left,
      ),
    footRight: applyMatrix(
      multiply(body, matrices.footRight),
      pivots.footRight,
    ),
    footLeft:
      pivots.footLeft &&
      applyMatrix(multiply(body, matrices.footLeft), pivots.footLeft),
  };
}
