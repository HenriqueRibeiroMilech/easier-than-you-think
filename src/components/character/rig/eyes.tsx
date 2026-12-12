import { useId } from 'react';
import palette from '../../../../brand/colors/palette.json' with { type: 'json' };
import { CharacterPaths } from '../duck-character.tsx';
import type {
  CharacterPart,
  CharacterSide,
  CharacterView,
  Point,
} from '../types.ts';
import { clamp, restEyeOpening, type DuckPose } from './controls.ts';
import { around, deformPaths, svgMatrix } from './geometry.ts';

type EyeDrawing = {
  lower: readonly [Point, Point, Point, Point, Point, Point, Point];
  fullPupil: string;
  pupil: Point;
  travel: readonly [left: number, right: number, up: number, down: number];
  rise: number;
};

const eyes: Record<
  CharacterView,
  Partial<Record<CharacterSide, EyeDrawing>>
> = {
  front: {
    right: {
      lower: [
        [116, 197],
        [119, 231],
        [143, 253],
        [173, 250],
        [204, 248],
        [229, 220],
        [226, 181],
      ],
      fullPupil:
        'M 178 188 C 179 168 199 165 205 184 C 211 197 204 209 194 210 C 184 211 176 203 178 188 Z',
      pupil: [192, 191],
      travel: [47, 18, 31, 34],
      rise: 49,
    },
    left: {
      lower: [
        [242, 179],
        [246, 211],
        [264, 235],
        [299, 239],
        [329, 239],
        [359, 211],
        [350, 169],
      ],
      fullPupil:
        'M 270 176 C 267 157 288 151 295 173 C 300 185 297 198 286 200 C 274 202 268 193 270 176 Z',
      pupil: [283, 183],
      travel: [25, 45, 31, 36],
      rise: 48,
    },
  },
  'three-quarter': {
    right: {
      lower: [
        [149, 203],
        [154, 231],
        [175, 251],
        [202, 249],
        [232, 247],
        [262, 220],
        [252, 177],
      ],
      fullPupil:
        'M 221 185 C 219 170 237 165 242 180 C 250 192 244 204 234 206 C 224 208 218 199 221 185 Z',
      pupil: [233, 191],
      travel: [58, 10, 28, 38],
      rise: 50,
    },
    left: {
      lower: [
        [264, 174],
        [271, 204],
        [287, 218],
        [309, 217],
        [331, 216],
        [349, 194],
        [344, 153],
      ],
      fullPupil:
        'M 318 159 C 318 143 335 141 338 153 C 343 163 342 178 332 180 C 321 184 315 172 318 159 Z',
      pupil: [329, 164],
      travel: [44, 5, 20, 35],
      rise: 40,
    },
  },
  side: {
    right: {
      lower: [
        [230, 178],
        [236, 205],
        [250, 225],
        [276, 225],
        [306, 224],
        [323, 197],
        [316, 152],
      ],
      fullPupil:
        'M 295 156 C 294 142 308 141 313 151 C 320 165 315 180 306 182 C 298 183 293 174 295 156 Z',
      pupil: [305, 165],
      travel: [54, 5, 21, 38],
      rise: 35,
    },
  },
};

function aperture(eye: EyeDrawing, open: number, curve: number, tilt: number) {
  const first = eye.lower[0];
  const last = eye.lower[6];
  const width = last[0] - first[0];
  const middle = (first[0] + last[0]) / 2;
  const slope = (last[1] - first[1]) / width;
  const baseline = (x: number) => first[1] + (x - first[0]) * slope;
  const lowerScale = Math.min(1, open / restEyeOpening);
  const drop = 14 * (1 - lowerScale);
  const wide = clamp((open - restEyeOpening) / (1 - restEyeOpening));
  const rise = eye.rise * wide;
  const tiltSlope = Math.tan((tilt * Math.PI) / 180);
  const shift = (x: number) => drop + tiltSlope * (x - middle);
  const upperHeight = curve * (width * 0.42) - rise * 1.33;
  const topPoint = (x: number, inset: number) => [
    x,
    baseline(x) + shift(x) + inset,
  ];
  const upperPoints = [
    topPoint(first[0], 0),
    topPoint(first[0] + width * (0.23 - 0.24 * wide), upperHeight),
    topPoint(last[0] - width * (0.23 - 0.24 * wide), upperHeight),
    topPoint(last[0], 0),
  ];
  const lowerPoints = eye.lower.map(([x, y]) => {
    const fraction = (x - first[0]) / width;
    const bend = curve * width * 0.33 * Math.sin(Math.PI * clamp(fraction));
    return [x, baseline(x) + shift(x) + (y - baseline(x)) * lowerScale + bend];
  });
  const [a, b, c, d] = upperPoints;
  const lower = `M ${lowerPoints[0].join(' ')} C ${lowerPoints.slice(1, 4).flat().join(' ')} C ${lowerPoints.slice(4).flat().join(' ')}`;
  const upper = `M ${a.join(' ')} C ${b.join(' ')} ${c.join(' ')} ${d.join(' ')}`;
  return {
    lower,
    upper,
    start: a,
    end: d,
    fill: `${lower} C ${c.join(' ')} ${b.join(' ')} ${a.join(' ')} Z`,
  };
}

export function RigEye({
  view,
  side,
  pose,
  drawing,
}: {
  view: CharacterView;
  side: CharacterSide;
  pose: DuckPose;
  drawing: readonly CharacterPart[];
}) {
  const id = useId();
  const eye = eyes[view][side];
  const baseEye = drawing.find(({ name }) => name === `eye-${side}`);
  const lid = drawing.find(({ name }) => name === `eyelid-${side}`);
  if (!eye || !baseEye || !lid) return null;

  const controls = side === 'left' ? pose.eyeLeft : pose.eyeRight;
  const pupil = side === 'left' ? pose.pupilLeft : pose.pupilRight;
  const open = controls.opening * (1 - controls.blink);
  const shape = aperture(eye, open, controls.lidCurve, controls.lidTilt);
  const [left, right, up, down] = eye.travel;
  const { x, y } = pose.gaze;
  const pupilMatrix = around(eye.pupil, {
    ...pupil,
    x: clamp(pupil.x + x * (x < 0 ? left : right), -left, right),
    y: clamp(pupil.y + y * (y < 0 ? up : down), -up, down),
  });
  const eyeCenter: Point = [
    (eye.lower[0][0] + eye.lower[6][0]) / 2,
    (eye.lower[0][1] + eye.lower[6][1]) / 2 + 12,
  ];
  const atRest =
    open === restEyeOpening &&
    controls.lidCurve === 0 &&
    controls.lidTilt === 0;
  const fullyShut = open < 0.015;
  const eyeStroke = baseEye.paths[0].strokeWidth;
  const lidStroke = lid.paths[0].strokeWidth;
  const lidChange = clamp(
    Math.max(
      Math.abs(open - restEyeOpening) * 12,
      Math.abs(controls.lidCurve) * 3,
      Math.abs(controls.lidTilt) / 6,
    ),
  );
  const lidPoints = lid.paths[0].d.match(/-?\d+(?:\.\d+)?/g)!.map(Number);
  const edge = (
    start: readonly number[],
    base: Point,
    original: readonly number[],
  ) =>
    `M ${start.join(' ')} l ${(original[0] - base[0]) * (1 - lidChange)} ${(original[1] - base[1]) * (1 - lidChange)}`;
  const extendedLid =
    lidChange === 1
      ? shape.upper
      : `${shape.upper} ${edge(shape.start, eye.lower[0], lidPoints.slice(0, 2))} ${edge(shape.end, eye.lower[6], lidPoints.slice(-2))}`;

  return (
    <g transform={svgMatrix(around(eyeCenter, controls))}>
      <defs>
        <clipPath id={id} clipPathUnits="userSpaceOnUse">
          <path d={shape.fill} />
        </clipPath>
      </defs>
      <g data-part={`eye-${side}`}>
        {atRest ? (
          <CharacterPaths paths={baseEye.paths} />
        ) : (
          <g opacity={clamp(open / 0.13)}>
            <path d={shape.fill} fill={palette.white} />
            <path
              d={shape.lower}
              fill="none"
              stroke={palette.ink}
              strokeWidth={eyeStroke}
            />
          </g>
        )}
      </g>
      <g data-part={`pupil-${side}`} clipPath={`url(#${id})`}>
        {!fullyShut && (
          <path
            d={eye.fullPupil}
            transform={svgMatrix(pupilMatrix)}
            fill={palette.ink}
          />
        )}
      </g>
      <g data-part={`eyelid-${side}`}>
        {atRest ? (
          <CharacterPaths paths={lid.paths} />
        ) : (
          <path
            d={extendedLid}
            fill="none"
            stroke={palette.ink}
            strokeWidth={lidStroke}
          />
        )}
      </g>
    </g>
  );
}

const profileBrow: CharacterPart = {
  name: 'brow-right',
  pivot: [294, 131],
  paths: [
    {
      d: 'M 238 146 C 253 136 273 132 293 125 Q 300 125 299 134 C 281 140 261 143 244 154 Q 238 157 238 146 Z',
      fill: 'ink',
    },
  ],
};

export function RigBrow({
  side,
  pose,
  drawing,
}: {
  side: CharacterSide;
  pose: DuckPose;
  drawing: readonly CharacterPart[];
}) {
  const controls = side === 'left' ? pose.browLeft : pose.browRight;
  const brow =
    drawing.find(({ name }) => name === `brow-${side}`) ??
    (side === 'right' ? profileBrow : undefined);
  if (!brow?.pivot || controls.opacity === 0) return null;
  const [x] = brow.pivot;
  const left = side === 'left' ? x - 13 : x - 109;
  const width = side === 'left' ? 82 : brow === profileBrow ? 62 : 122;
  const start = brow === profileBrow ? 238 : left;
  const paths = controls.arch
    ? deformPaths(brow.paths, ([px, py]) => [
        px,
        py -
          Math.sin(Math.PI * clamp((px - start) / width)) * controls.arch * 20,
      ])
    : brow.paths;
  return (
    <g
      data-part={brow.name}
      data-pivot={brow.pivot.join(' ')}
      transform={svgMatrix(around(brow.pivot, controls))}
      opacity={controls.opacity}
    >
      <CharacterPaths paths={paths} />
    </g>
  );
}
