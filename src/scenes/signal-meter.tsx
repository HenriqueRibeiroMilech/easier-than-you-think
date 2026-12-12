import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import palette from '../../brand/colors/palette.json' with { type: 'json' };
import type { PreparedScene } from '../compositions/storyboard-plan.ts';

export function SignalMeter({ scene }: { scene: PreparedScene }) {
  const { width, height } = useVideoConfig();
  const portrait = height > width;
  return (
    <AbsoluteFill
      style={{
        display: 'grid',
        gridTemplateColumns: portrait ? '1fr' : '1.15fr 1fr',
        alignContent: 'center',
        alignItems: 'center',
        justifyItems: portrait ? 'center' : 'stretch',
        gap: portrait ? 92 : 96,
        padding: portrait ? 112 : 140,
        textAlign: portrait ? 'center' : 'left',
        color: palette.ink,
      }}
    >
      <div>
        <h1
          style={{
            fontFamily: 'Bangers, sans-serif',
            fontSize: portrait ? 104 : 112,
            fontWeight: 400,
            lineHeight: 0.98,
            margin: 0,
          }}
        >
          {scene.texts.title}
        </h1>
        <p
          style={{
            fontFamily: 'Inter, sans-serif',
            fontSize: 46,
            lineHeight: 1.2,
            margin: '36px 0 0',
          }}
        >
          {scene.texts.explanation}
        </p>
      </div>
      <Meter
        start={scene.events['meter-start']}
        stop={scene.events['meter-stop']}
      />
    </AbsoluteFill>
  );
}

function Meter({ start, stop }: { start: number; stop: number }) {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
        gap: 35,
        padding: 74,
        width: '100%',
        maxWidth: 620,
        height: 510,
        backgroundColor: palette.ink,
        borderRadius: 52,
      }}
    >
      {[108, 214, 354].map((height, index) => (
        <div
          key={height}
          style={{
            width: 105,
            height,
            backgroundColor: index === 2 ? palette.primary : palette.paper,
            borderRadius: 18,
            transformOrigin: 'center bottom',
            scale:
              index === 2
                ? `1 ${interpolate(frame, [start, stop], [0, 1], {
                    extrapolateLeft: 'clamp',
                    extrapolateRight: 'clamp',
                    easing: Easing.out(Easing.cubic),
                  })}`
                : undefined,
          }}
        />
      ))}
    </div>
  );
}
