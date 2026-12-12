import type { CSSProperties } from 'react';
import palette from '../../brand/colors/palette.json' with { type: 'json' };
import { VisualLayer } from './visual-layer.tsx';

export function AnimatedText({
  text,
  font = 'Inter',
  fontSize,
  color = palette.ink,
  align,
  style,
  entrance,
}: {
  text: string;
  font?: 'Bangers' | 'Inter' | 'Kalam';
  fontSize: number;
  color?: string;
  align?: CSSProperties['textAlign'];
  style?: CSSProperties;
  entrance?: {
    startFrame: number;
    endFrame: number;
    distance?: number;
    opacityFrom?: number;
  };
}) {
  const typography: CSSProperties = {
    color,
    fontFamily: `${font}, sans-serif`,
    fontSize,
    lineHeight: 1.04,
    textAlign: align,
    whiteSpace: 'pre-line',
    ...style,
  };
  const value = text.normalize('NFC');
  if (!entrance) return <div style={typography}>{value}</div>;
  return (
    <VisualLayer
      style={typography}
      motion={{
        startFrame: entrance.startFrame,
        endFrame: entrance.endFrame,
        from: { y: entrance.distance ?? 0, opacity: entrance.opacityFrom ?? 0 },
        easing: 'ease-out',
      }}
    >
      {value}
    </VisualLayer>
  );
}
