import type { DuckMouthPose, DuckMouthShape } from '../mouth-shapes.ts';
import type { CharacterView, Point } from '../types.ts';
import { clamp } from './controls.ts';
import { applyMatrix, blendPoint, smoothstep } from './geometry.ts';
import type { rigLayout } from './layout.ts';

type Cubic = readonly [Point, Point, Point];
type Upper = readonly [Cubic, Cubic, Cubic, Cubic, Cubic];
type Jaw = readonly [Cubic, Cubic];
type Cavity = readonly [Point, Cubic, Cubic, Cubic];
type BillShape = {
  upper: Upper;
  jaw: Jaw;
  cavity: Cavity;
  cavityVisible: number;
  lining: number;
  tongue: number;
};

// Local coordinates begin at the heel. Upper and lower outlines share two joins.
const heel: Point = [0, 0];
function upper(tipLift = 0): Upper {
  return [
    [
      [0, -14],
      [10, -31],
      [23, -44],
    ],
    [
      [35, -56],
      [44, -36],
      [55, -29],
    ],
    [
      [69, -25],
      [86, -42 - tipLift],
      [96, -28 - tipLift],
    ],
    [
      [106, -18 - tipLift],
      [104, -3 - tipLift],
      [92, 4 - tipLift],
    ],
    [
      [81, 11 - tipLift],
      [68, 11],
      [55, 14],
    ],
  ];
}

const seam: Cavity = [
  [39, 10],
  [
    [48, 5],
    [67, 6],
    [84, 3],
  ],
  [
    [78, 7],
    [62, 11],
    [51, 12],
  ],
  [
    [46, 13],
    [41, 12],
    [39, 10],
  ],
];

const rest: BillShape = {
  upper: upper(),
  jaw: [
    [
      [39, 16],
      [29, 24],
      [19, 25],
    ],
    [[10, 28], [-3, 22], heel],
  ],
  cavity: seam,
  cavityVisible: 0,
  lining: 0,
  tongue: 0,
};

const shapes = {
  rest,
  mbp: {
    ...rest,
    jaw: [
      [
        [41, 17],
        [28, 25],
        [18, 25],
      ],
      [[8, 27], [-3, 19], heel],
    ],
    cavityVisible: 1,
  },
  wide: {
    ...rest,
    upper: upper(4),
    jaw: [
      [
        [50, 36],
        [47, 68],
        [32, 74],
      ],
      [[18, 78], [2, 27], heel],
    ],
    cavity: [
      [10, 8],
      [
        [16, 2],
        [35, 12],
        [49, 11],
      ],
      [
        [44, 28],
        [40, 60],
        [31, 61],
      ],
      [
        [24, 62],
        [15, 26],
        [10, 8],
      ],
    ],
    cavityVisible: 1,
  },
  slight: {
    ...rest,
    jaw: [
      [
        [52, 27],
        [49, 42],
        [35, 43],
      ],
      [[23, 44], [-1, 25], heel],
    ],
    cavity: [
      [16, 11],
      [
        [22, 6],
        [42, 12],
        [50, 12],
      ],
      [
        [47, 24],
        [44, 32],
        [37, 33],
      ],
      [
        [30, 34],
        [23, 18],
        [16, 11],
      ],
    ],
    cavityVisible: 1,
  },
  round: {
    ...rest,
    upper: [
      [
        [0, -14],
        [10, -31],
        [23, -44],
      ],
      [
        [34, -55],
        [43, -34],
        [54, -29],
      ],
      [
        [62, -31],
        [70, -37],
        [78, -28],
      ],
      [
        [87, -17],
        [83, 4],
        [77, 18],
      ],
      [
        [74, 30],
        [66, 40],
        [56, 40],
      ],
    ],
    jaw: [
      [
        [43, 40],
        [41, 24],
        [26, 29],
      ],
      [[13, 28], [-2, 24], heel],
    ],
    cavity: [
      [54, 21],
      [
        [49, 10],
        [55, -11],
        [65, -15],
      ],
      [
        [75, -18],
        [75, -2],
        [69, 13],
      ],
      [
        [65, 24],
        [57, 29],
        [54, 21],
      ],
    ],
    cavityVisible: 1,
  },
  fv: {
    ...rest,
    jaw: [
      [
        [53, 29],
        [48, 37],
        [32, 34],
      ],
      [[19, 32], [-2, 22], heel],
    ],
    cavity: [
      [14, 11],
      [
        [24, 7],
        [41, 8],
        [52, 9],
      ],
      [
        [51, 14],
        [49, 20],
        [47, 24],
      ],
      [
        [35, 22],
        [20, 14],
        [14, 11],
      ],
    ],
    cavityVisible: 1,
    lining: 1,
  },
  smile: {
    ...rest,
    upper: upper(13),
    jaw: [
      [
        [48, 30],
        [43, 54],
        [30, 55],
      ],
      [[19, 55], [1, 23], heel],
    ],
    cavity: [
      [9, 3],
      [
        [17, 10],
        [38, 18],
        [53, 10],
      ],
      [
        [46, 23],
        [39, 42],
        [30, 43],
      ],
      [
        [24, 42],
        [15, 15],
        [9, 3],
      ],
    ],
    cavityVisible: 1,
  },
  shout: {
    ...rest,
    upper: upper(8),
    jaw: [
      [
        [49, 42],
        [63, 110],
        [40, 116],
      ],
      [[27, 115], [-9, 71], heel],
    ],
    cavity: [
      [8, 13],
      [
        [12, 3],
        [33, 10],
        [50, 11],
      ],
      [
        [44, 37],
        [54, 91],
        [43, 103],
      ],
      [
        [30, 103],
        [0, 45],
        [8, 13],
      ],
    ],
    cavityVisible: 1,
    tongue: 1,
  },
} satisfies Record<DuckMouthShape, BillShape>;

const views = {
  front: { width: 155, slope: -19, depth: 0.93, nostril: [56, -18] },
  'three-quarter': { width: 181, slope: -48, depth: 1, nostril: [26, -27] },
  side: { width: 143, slope: -55, depth: 0.83, nostril: [38, -32] },
} satisfies Record<
  CharacterView,
  { width: number; slope: number; depth: number; nostril: Point }
>;

export function speechBillGeometry(
  view: CharacterView,
  mouth: DuckMouthPose,
  layout: ReturnType<typeof rigLayout>,
  curl: number,
) {
  const { from, to, mix } = mouth;
  const source = shapes[from.shape];
  const target = shapes[to.shape];
  const blend = clamp(mix);
  const sourceWeight = clamp(from.intensity) * (1 - blend);
  const targetWeight = clamp(to.intensity) * blend;
  const interpolate = (base: number, a: number, b: number) =>
    base + (a - base) * sourceWeight + (b - base) * targetWeight;
  const point = (base: Point, a: Point, b: Point): Point => [
    interpolate(base[0], a[0], b[0]),
    interpolate(base[1], a[1], b[1]),
  ];
  const { width, slope, depth, nostril } = views[view];
  const [[heelX, heelY]] = layout.marks.rim;
  const project = ([x, y]: Point) => {
    const p: Point = [
      heelX + (x * width) / 100,
      heelY + (x * slope) / 100 + y * depth + curl * 9 * clamp(x / 100) ** 2,
    ];
    return blendPoint(
      p,
      applyMatrix(layout.matrices.jaw, p),
      smoothstep((y - 14) / 27),
    );
  };
  const coordinates = (p: Point) =>
    project(p)
      .map((v) => Number(v.toFixed(3)))
      .join(' ');
  const curve = (base: Cubic, a: Cubic, b: Cubic) =>
    `C ${base.map((p, i) => coordinates(point(p, a[i], b[i]))).join(' ')}`;
  const silhouette = [
    `M ${coordinates(heel)}`,
    ...rest.upper.map((segment, i) =>
      curve(segment, source.upper[i], target.upper[i]),
    ),
    ...rest.jaw.map((segment, i) =>
      curve(segment, source.jaw[i], target.jaw[i]),
    ),
    'Z',
  ].join(' ');
  const [start, ...restCurves] = rest.cavity;
  const [fromStart, ...fromCurves] = source.cavity;
  const [toStart, ...toCurves] = target.cavity;
  const cavity = [
    `M ${coordinates(point(start, fromStart, toStart))}`,
    ...restCurves.map((segment, i) =>
      curve(segment, fromCurves[i], toCurves[i]),
    ),
    'Z',
  ].join(' ');
  const finalNostril: Point = [
    nostril[0] -
      (from.shape === 'round' ? 3 * sourceWeight : 0) -
      (to.shape === 'round' ? 3 * targetWeight : 0),
    nostril[1],
  ];
  return {
    silhouette,
    cavity,
    cavityVisible: interpolate(0, source.cavityVisible, target.cavityVisible),
    lining: interpolate(0, source.lining, target.lining),
    tongue: interpolate(0, source.tongue, target.tongue),
    tonguePath: `M ${coordinates([9, 77])} C ${coordinates([18, 54])} ${coordinates([26, 70])} ${coordinates([29, 79])} C ${coordinates([27, 57])} ${coordinates([48, 73])} ${coordinates([50, 107])} L ${coordinates([21, 105])} Z`,
    tongueCrease: `M ${coordinates([24, 73])} Q ${coordinates([29, 75])} ${coordinates([32, 86])}`,
    nostrils:
      view === 'front'
        ? [project(finalNostril), project([31, -20])]
        : [project(finalNostril)],
  };
}
