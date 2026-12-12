import type { ComponentType } from 'react';
import { AbsoluteFill, OffthreadVideo, staticFile } from 'remotion';
import { AnimatedText } from '../components/animated-text.tsx';
import {
  brandDuckExpressions,
  brandDuckImage,
} from '../components/brand-media.ts';
import { SceneAudio } from '../components/scene-audio.tsx';
import { CameraFrame, SceneFrame } from '../components/scene-frame.tsx';
import { SceneImage } from '../components/scene-image.tsx';
import { LayeredReveal, SceneTransition } from '../components/scene-timing.tsx';
import { VisualLayer } from '../components/visual-layer.tsx';
import type {
  PreparedScene,
  SceneRequirements,
} from '../compositions/storyboard-plan.ts';
import { PrintContradiction, TokenDefinition } from './ai-opening.tsx';
import { SignalMeter } from './signal-meter.tsx';

type SceneRenderer = SceneRequirements & {
  Component: ComponentType<{ scene: PreparedScene }>;
};

export const storyboardRenderers: ReadonlyMap<string, SceneRenderer> = new Map([
  [
    'signal-meter',
    {
      Component: SignalMeter,
      texts: ['title', 'explanation'],
      orderedEvents: [['meter-start', 'meter-stop']],
    },
  ],
  [
    'ai-print-contradiction',
    {
      Component: PrintContradiction,
      texts: [
        'chatbot',
        'simulation',
        'diagnosis',
        'witness',
        'paper-evidence',
        'guide',
        'voice-diagnosis',
        'voice-punchline',
      ],
      media: [brandDuckImage, brandDuckExpressions],
      events: ['paper-visible', 'punchline', 'witness'],
      orderedEvents: [
        ['voice-start', 'tray-cut', 'reaction-cut', 'witness'],
        ['tray-start', 'tray-stop'],
      ],
    },
  ],
  [
    'ai-token-definition',
    {
      Component: TokenDefinition,
      texts: [
        'chatbot',
        'model-title',
        'phrase',
        'next-piece',
        'example',
        'paper-word',
        'possible',
        'definition-title',
        'definition-text',
        'guide',
        'voice-bridge',
        'voice-prediction',
        'voice-definition',
      ],
      media: [brandDuckImage],
      orderedEvents: [
        ['rail-start', 'rail-stop', 'piece'],
        ['voice-start', 'prediction', 'definition'],
      ],
    },
  ],
]);

type Visual = PreparedScene['visuals'][number];

function StoryboardVisual({ visual }: { visual: Visual }) {
  const { scale, rotation, opacity, ...box } = visual.placement;
  return (
    <VisualLayer
      box={box}
      zIndex={visual.zIndex}
      transform={{ scale, rotation, opacity }}
    >
      {visual.kind === 'image' && <SceneImage path={visual.path} />}
      {visual.kind === 'video' && (
        <OffthreadVideo
          src={staticFile(visual.path)}
          style={{ width: '100%', height: '100%', objectFit: 'contain' }}
          muted
        />
      )}
      {visual.kind === 'shape' && (
        <AbsoluteFill
          style={{ backgroundColor: visual.fill, borderRadius: visual.radius }}
        />
      )}
      {visual.kind === 'text' && (
        <AnimatedText
          text={visual.value}
          font={visual.font}
          fontSize={visual.fontSize}
          color={visual.color}
          align={visual.align}
        />
      )}
    </VisualLayer>
  );
}

export function StoryboardScene({
  scene,
  incomingFade,
}: {
  scene: PreparedScene;
  incomingFade: number;
}) {
  const CustomScene = scene.renderer
    ? storyboardRenderers.get(scene.renderer)?.Component
    : undefined;
  const camera = scene.camera && {
    startFrame: scene.camera.from,
    endFrame: scene.camera.to,
    to: scene.camera.target,
    easing: 'ease-in-out' as const,
  };
  const layers = (
    <>
      {CustomScene && <CustomScene scene={scene} />}
      {scene.visuals.map((visual) => (
        <LayeredReveal key={visual.id} name={visual.id} from={visual.from}>
          <StoryboardVisual visual={visual} />
        </LayeredReveal>
      ))}
    </>
  );
  return (
    <>
      <SceneTransition
        transition={
          incomingFade
            ? { kind: 'crossfade', durationInFrames: incomingFade }
            : undefined
        }
      >
        <SceneFrame background={scene.background}>
          {camera ? <CameraFrame move={camera}>{layers}</CameraFrame> : layers}
        </SceneFrame>
      </SceneTransition>
      {scene.audio.map(
        (
          { path, from, durationInFrames, trimBefore, volume, asset, role },
          index,
        ) => (
          <SceneAudio
            key={index}
            name={`${role === 'narration' ? 'Locução' : 'Efeito'} · ${asset}`}
            path={path}
            from={from}
            durationInFrames={durationInFrames}
            trimBefore={trimBefore}
            volume={volume}
          />
        ),
      )}
    </>
  );
}
