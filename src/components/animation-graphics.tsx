import type { ReactNode } from 'react';
import { useCurrentFrame } from 'remotion';
import palette from '../../brand/colors/palette.json' with { type: 'json' };
import {
  sampleProgress,
  type FrameWindow,
} from '../animations/layer-motion.ts';
import { interpolateMark, type MarkPoint } from '../animations/mark-motion.ts';
import { sampleCounter } from '../animations/object-motion.ts';
import { EvidencePanel } from './evidence-panel.tsx';
import { ArrowMark, FocusOverlay } from './focus-overlay.tsx';
import { LayeredReveal } from './scene-timing.tsx';
import { VisualLayer, type LayerBox } from './visual-layer.tsx';

type DiagramNode = {
  id: string;
  box: LayerBox;
  at: number;
  children: ReactNode;
};
type DiagramEdge = {
  id: string;
  from: MarkPoint;
  to: MarkPoint;
  draw: FrameWindow;
  flow?: FrameWindow;
};

function DiagramArrows({ edges }: { edges: readonly DiagramEdge[] }) {
  const frame = useCurrentFrame();
  return (
    <svg
      aria-hidden="true"
      width="100%"
      height="100%"
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      fill="none"
      stroke={palette.ink}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {edges.map(({ id, from, to, draw, flow }) => {
        const reveal = sampleProgress(frame, draw);
        const dot =
          flow && frame >= flow.startFrame && frame <= flow.endFrame
            ? interpolateMark(
                from,
                to,
                Math.min(reveal, sampleProgress(frame, flow)),
              )
            : undefined;
        return (
          <g key={id}>
            <ArrowMark from={from} to={to} thickness={6} progress={reveal} />
            {dot && (
              <circle
                cx={dot.x}
                cy={dot.y}
                r={11}
                fill={palette.primary}
                strokeWidth={3}
              />
            )}
          </g>
        );
      })}
    </svg>
  );
}

export function ProgressDiagram({
  nodes,
  edges,
}: {
  nodes: readonly DiagramNode[];
  edges: readonly DiagramEdge[];
}) {
  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <DiagramArrows edges={edges} />
      {nodes.map(({ id, box, at, children }) => (
        <LayeredReveal key={id} name={id} from={at}>
          <VisualLayer box={box}>{children}</VisualLayer>
        </LayeredReveal>
      ))}
    </div>
  );
}

export function MotionLines({
  at,
  direction,
  progress,
  length = 54,
  spread = 26,
  color = palette.ink,
}: {
  at: MarkPoint;
  direction: number;
  progress: number;
  length?: number;
  spread?: number;
  color?: string;
}) {
  const amount = Math.min(1, Math.max(0, progress));
  if (amount === 0) return null;
  return (
    <g
      aria-hidden="true"
      transform={`translate(${at.x} ${at.y}) rotate(${direction})`}
      stroke={color}
      strokeWidth={5}
      strokeLinecap="round"
      opacity={amount}
    >
      {[-1, 0, 1].map((lane) => (
        <line
          key={lane}
          x1={-length * (lane === 0 ? 1 : 0.68) * amount}
          x2={0}
          y1={lane * spread}
          y2={lane * spread}
        />
      ))}
    </g>
  );
}

type ComparisonRow = { label: string; value: number; reveal: FrameWindow };

export function ComparisonPanel({
  title,
  source,
  rows,
  maximum,
  unit,
  format,
}: {
  title: string;
  source: string;
  rows: readonly ComparisonRow[];
  maximum: number;
  unit: string;
  format: (value: number) => string;
}) {
  const frame = useCurrentFrame();
  if (
    !Number.isFinite(maximum) ||
    maximum <= 0 ||
    rows.some(
      ({ value }) => !Number.isFinite(value) || value < 0 || value > maximum,
    )
  ) {
    throw new RangeError(
      'Use valores de comparação não negativos dentro da escala informada.',
    );
  }
  return (
    <EvidencePanel title={title} source={source}>
      <div style={{ display: 'grid', gap: 18 }}>
        {rows.map(({ label, value, reveal }) => {
          const amount = sampleCounter(frame, reveal, 0, value);
          const started = frame >= reveal.startFrame;
          return (
            <div
              key={label}
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 2fr 110px',
                alignItems: 'center',
                gap: 15,
                fontSize: 29,
              }}
            >
              <span>{label}</span>
              <div
                style={{
                  background: palette.paper,
                  borderRadius: 8,
                  overflow: 'hidden',
                  height: 35,
                }}
              >
                <div
                  style={{
                    width: `${(amount / maximum) * 100}%`,
                    background: palette.primary,
                    height: '100%',
                  }}
                />
              </div>
              <strong
                style={{
                  textAlign: 'right',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {started ? `${format(amount)} ${unit}` : '—'}
              </strong>
            </div>
          );
        })}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: 22,
          }}
        >
          <span>0 {unit}</span>
          <span>
            {format(maximum)} {unit}
          </span>
        </div>
      </div>
    </EvidencePanel>
  );
}

export function DetailInset({
  box,
  origin,
  entry,
  children,
}: {
  box: LayerBox;
  origin: MarkPoint;
  entry: FrameWindow;
  children: ReactNode;
}) {
  const frame = useCurrentFrame();
  const progress = sampleProgress(frame, entry);
  if (progress === 0) return null;
  const to = { x: box.x, y: box.y + box.height / 2 };
  return (
    <>
      <FocusOverlay
        mark={{ kind: 'arrow', from: origin, to, progress }}
        color={palette.ink}
        thickness={5}
      />
      <VisualLayer
        box={box}
        transform={{ opacity: progress }}
        style={{
          border: `3px solid ${palette.ink}`,
          borderRadius: 14,
          overflow: 'hidden',
          background: palette.white,
        }}
      >
        {children}
      </VisualLayer>
    </>
  );
}
