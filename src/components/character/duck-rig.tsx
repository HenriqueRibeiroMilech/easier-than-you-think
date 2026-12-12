import { Fragment } from 'react';
import {
  CharacterPaths,
  CharacterSvg,
  type CharacterSvgProps,
} from './duck-character.tsx';
import type { DuckMouthPose } from './mouth-shapes.ts';
import { FaceAccents, ThinkingWing } from './rig/accents.tsx';
import { wingHasAttachment } from './rig/anchor-frames.ts';
import {
  AttachmentLayer,
  type DuckAttachment,
  type DuckLayer,
} from './rig/attachments.tsx';
import { RigBill } from './rig/bill.tsx';
import type { DuckControls, DuckPose } from './rig/controls.ts';
import { RigBrow, RigEye } from './rig/eyes.tsx';
import { resolveDuckPose, type DuckExpression } from './rig/expressions.ts';
import {
  applyMatrix,
  blendPoint,
  deformPaths,
  identity,
  smoothstep,
  svgMatrix,
} from './rig/geometry.ts';
import { rigLayout } from './rig/layout.ts';
import { drawArticulatedLeg } from './rig/limbs.ts';
import { SpeechBill } from './rig/speech-bill.tsx';
import { posedWingPaths } from './rig/wing-contours.ts';
import type { CharacterPart, Point } from './types.ts';

export {
  duckControlRanges,
  type DuckControls,
  type DuckPose,
} from './rig/controls.ts';
export {
  blinkAtFrame,
  duckExpressions,
  resolveDuckPose,
  sampleDuckPose,
  type DuckExpression,
  type DuckKeyframe,
} from './rig/expressions.ts';
export { getDuckAnchors } from './rig/layout.ts';
export {
  attachTo,
  getDuckAnchorFrames,
  propPlacement,
  type DuckAnchor,
} from './rig/anchor-frames.ts';
export { type DuckAttachment, type DuckLayer } from './rig/attachments.tsx';
export {
  duckMouthShapes,
  holdDuckMouth,
  restingMouth,
  type DuckMouthPose,
  type DuckMouthShape,
  type DuckMouthTarget,
} from './mouth-shapes.ts';

export type DuckRigProps = CharacterSvgProps & {
  mouth?: DuckMouthPose;
  attachments?: readonly DuckAttachment[];
} & (
    | { expression?: DuckExpression; controls?: DuckControls; pose?: never }
    | { pose: DuckPose; expression?: never; controls?: never }
  );

function drawPart(
  part: CharacterPart,
  paths = part.paths,
  transform?: string,
  opacity?: number,
) {
  return (
    <g
      key={part.name}
      data-part={part.name}
      data-pivot={part.pivot?.join(' ')}
      transform={transform}
      opacity={opacity}
    >
      <CharacterPaths paths={paths} />
    </g>
  );
}

export function DuckRig({
  pose: resolved,
  expression,
  controls,
  mouth,
  attachments,
  ...props
}: DuckRigProps) {
  const { view } = props;
  const pose = resolved ?? resolveDuckPose(view, expression, controls);
  const layout = rigLayout(view, pose);
  const adorn = (layer: DuckLayer) =>
    attachments && (
      <AttachmentLayer
        attachments={attachments}
        layer={layer}
        layout={layout}
      />
    );
  const { drawing, marks, matrices, wingForms } = layout;
  const head = drawing.find(({ name }) => name === 'head')!;
  const crest = drawing.find(({ name }) => name === 'crest')!;
  const upper = drawing.find(({ name }) => name === 'bill-upper')!;
  const lower = drawing.find(({ name }) => name === 'bill-lower')!;
  const [neckTop, neckBottom] = marks.neck;
  const [crestStart, crestEnd] = marks.crestBase;
  const slope = (crestEnd[1] - crestStart[1]) / (crestEnd[0] - crestStart[0]);
  const crestPaths =
    matrices.crest === identity
      ? crest.paths
      : deformPaths(crest.paths, ([x, y]) => {
          const distance = crestStart[1] + slope * (x - crestStart[0]) - y;
          return blendPoint(
            [x, y],
            applyMatrix(matrices.crest, [x, y]),
            smoothstep(distance / 35),
          );
        });
  const thinkingSide = view === 'side' ? 'right' : 'left';
  const thinkingWing = `wing-${thinkingSide}`;
  const thinkingAmount = wingHasAttachment(attachments, thinkingSide)
    ? 0
    : pose.accents.thinkingWing * (1 - (wingForms[thinkingSide]?.weight ?? 0));
  const liftedTail =
    view === 'three-quarter' &&
    (matrices.wingRight !== identity || wingForms.right);
  const { rotation, x, y, scale } = pose.wingRight;
  const exposedTail = smoothstep(
    Math.abs(rotation) / 16 +
      (Math.abs(x) + Math.abs(y)) / 7 +
      Math.abs(scale - 1) * 8 +
      (wingForms.right?.weight ?? 0),
  );
  const bringFarWingForward =
    wingForms.left &&
    ((wingForms.left.form === 'cross' && wingForms.left.weight > 0.44) ||
      (wingForms.left.form === 'hip' && wingForms.left.weight > 0.62));
  const wings = (part: CharacterPart, right: boolean) => {
    const form = wingForms[right ? 'right' : 'left'];
    const paths =
      form && form.weight > 0.04
        ? posedWingPaths(part.paths[0], form)
        : form
          ? deformPaths(part.paths, form.point)
          : part.paths;
    const opacity = part.name === thinkingWing ? 1 - thinkingAmount : 1;
    const transform = svgMatrix(right ? matrices.wingRight : matrices.wingLeft);
    return (
      <Fragment key={part.name}>
        {adorn(right ? 'under-wing-right' : 'under-wing-left')}
        {drawPart(part, paths, transform, opacity)}
      </Fragment>
    );
  };

  return (
    <CharacterSvg {...props} style={{ overflow: 'visible', ...props.style }}>
      {adorn('behind')}
      <g data-joint="root" transform={svgMatrix(matrices.root)}>
        <g data-joint="body" transform={svgMatrix(matrices.body)}>
          {drawing.slice(0, drawing.indexOf(head)).map((part) => {
            switch (part.name) {
              case 'body': {
                const paths =
                  matrices.head === identity
                    ? part.paths
                    : deformPaths(part.paths, (point) =>
                        blendPoint(
                          point,
                          applyMatrix(matrices.head, point),
                          smoothstep(
                            (neckBottom - point[1]) / (neckBottom - neckTop),
                          ),
                        ),
                      );
                return (
                  <Fragment key={part.name}>
                    {drawPart(part, paths)}
                    {adorn('over-body')}
                  </Fragment>
                );
              }
              case 'leg-right':
              case 'leg-left': {
                const right = part.name === 'leg-right';
                const foot = right ? matrices.footRight : matrices.footLeft;
                const leg = right ? pose.legRight : pose.legLeft;
                const articulated =
                  leg.x !== 0 || leg.y !== 0 || leg.bend !== 0;
                const paths = articulated
                  ? drawArticulatedLeg(part, foot, leg.bend)
                  : foot === identity
                    ? part.paths
                    : deformPaths(part.paths, (point: Point) =>
                        blendPoint(
                          point,
                          applyMatrix(foot, point),
                          smoothstep((point[1] - 511) / 46),
                        ),
                      );
                return drawPart(
                  part,
                  paths,
                  undefined,
                  !right && view === 'side'
                    ? pose.legLeft.profileVisibility
                    : undefined,
                );
              }
              case 'foot-right':
                return drawPart(
                  part,
                  part.paths,
                  svgMatrix(matrices.footRight),
                );
              case 'foot-left':
                return drawPart(
                  part,
                  part.paths,
                  svgMatrix(matrices.footLeft),
                  view === 'side' ? pose.legLeft.profileVisibility : undefined,
                );
              case 'tail':
                return liftedTail ? (
                  <g key={part.name}>
                    {drawPart(part)}
                    <g opacity={exposedTail}>
                      <CharacterPaths
                        paths={[
                          {
                            d: 'M 95 457 C 86 448 81 432 88 425 C 95 419 108 429 114 433 Q 135 405 167 382 L 151 453 L 107 453 Z',
                            fill: 'white',
                          },
                          {
                            d: 'M 95 457 C 86 448 81 432 88 425 C 95 419 108 429 114 433 Q 135 405 167 382',
                            strokeWidth: 9.5,
                          },
                        ]}
                      />
                    </g>
                  </g>
                ) : (
                  drawPart(part)
                );
              case 'wing-left':
                return bringFarWingForward ? null : wings(part, false);
              case 'wing-right': {
                const far =
                  bringFarWingForward &&
                  drawing.find(({ name }) => name === 'wing-left');
                return far ? (
                  <g key={part.name}>
                    {wings(far, false)}
                    {wings(part, true)}
                  </g>
                ) : (
                  wings(part, true)
                );
              }
              default:
                return drawPart(part);
            }
          })}
          <g data-joint="head" transform={svgMatrix(matrices.head)}>
            {drawPart(head)}
            {drawPart(crest, crestPaths)}
            <RigEye view={view} side="right" pose={pose} drawing={drawing} />
            <RigEye view={view} side="left" pose={pose} drawing={drawing} />
            <RigBrow side="right" pose={pose} drawing={drawing} />
            <RigBrow side="left" pose={pose} drawing={drawing} />
            {mouth ? (
              <SpeechBill
                view={view}
                mouth={mouth}
                layout={layout}
                curl={pose.bill.curl}
              />
            ) : (
              <RigBill
                upper={upper}
                lower={lower}
                layout={layout}
                pose={pose}
              />
            )}
            <FaceAccents
              cheek={marks.cheek}
              accent={marks.accent}
              state={pose.accents}
            />
          </g>
          <ThinkingWing layout={layout} opacity={thinkingAmount} />
        </g>
      </g>
      {adorn('front')}
    </CharacterSvg>
  );
}
