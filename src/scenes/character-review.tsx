import type { ReactNode } from 'react';
import { AbsoluteFill, Interactive, Sequence, useVideoConfig } from 'remotion';
import palette from '../../brand/colors/palette.json' with { type: 'json' };
import { useBrandFonts } from '../components/brand-fonts.ts';
import {
  brandDuckImage,
  brandDuckTurnaround,
} from '../components/brand-media.ts';
import {
  characterHeight,
  characterWidth,
  DuckCharacter,
} from '../components/character/duck-character.tsx';
import type { CharacterView } from '../components/character/types.ts';
import { SceneImage } from '../components/scene-image.tsx';

const viewInfo = {
  front: { label: 'Frontal', sourceX: 50 },
  'three-quarter': { label: 'Três quartos', sourceX: 480 },
  side: { label: 'Lateral', sourceX: 890 },
} satisfies Record<CharacterView, { label: string; sourceX: number }>;

function Board({
  title,
  caption,
  children,
}: {
  title: string;
  caption: string;
  children: ReactNode;
}) {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: palette.paper,
        color: palette.ink,
        fontFamily: 'Inter, sans-serif',
        padding: '48px 64px 36px',
        gap: 24,
      }}
    >
      <Interactive.H1
        name="Título do quadro"
        style={{
          fontFamily: 'Bangers, sans-serif',
          fontWeight: 400,
          fontSize: 76,
          lineHeight: 1,
          margin: 0,
        }}
      >
        {title}
      </Interactive.H1>
      <div style={{ display: 'flex', flex: 1, gap: 20, minHeight: 0 }}>
        {children}
      </div>
      <div style={{ fontSize: 24, lineHeight: 1.3 }}>{caption}</div>
    </AbsoluteFill>
  );
}

function Panel({
  label,
  dark = false,
  children,
}: {
  label: string;
  dark?: boolean;
  children: ReactNode;
}) {
  return (
    <section
      style={{
        display: 'flex',
        flexDirection: 'column',
        flex: 1,
        minWidth: 0,
        backgroundColor: dark ? '#353638' : palette.white,
        color: dark ? palette.white : palette.ink,
        border: '1px solid #d9d2c6',
        borderRadius: 16,
        overflow: 'hidden',
      }}
    >
      <h2
        style={{
          fontSize: 23,
          lineHeight: 1.2,
          fontWeight: 700,
          margin: 0,
          padding: '22px 26px',
          borderBottom: dark ? '1px solid #626365' : '1px solid #e8e1d6',
        }}
      >
        {label}
      </h2>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          flex: 1,
        }}
      >
        {children}
      </div>
    </section>
  );
}

function TurnaroundSample({
  view,
  mode,
}: {
  view: CharacterView;
  mode: 'reference' | 'vector' | 'overlay';
}) {
  const scale = 1.12;
  return (
    <div
      style={{
        position: 'relative',
        width: characterWidth * scale,
        height: characterHeight * scale,
        overflow: 'hidden',
        clipPath: `inset(0 ${17 * scale}px)`,
        isolation: 'isolate',
      }}
    >
      {mode !== 'vector' && (
        <SceneImage
          path={brandDuckTurnaround}
          alt={`Prancha oficial · ${viewInfo[view].label}`}
          style={{
            position: 'absolute',
            left: -viewInfo[view].sourceX * scale,
            top: 0,
            width: 2172 * scale,
            height: 724 * scale,
          }}
        />
      )}
      {mode !== 'reference' && (
        <DuckCharacter
          view={view}
          label={mode === 'vector' ? 'Personagem vetorial' : undefined}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            opacity: mode === 'overlay' ? 0.48 : 1,
            mixBlendMode: mode === 'overlay' ? 'multiply' : 'normal',
          }}
        />
      )}
    </div>
  );
}

function ViewComparison({ view }: { view: CharacterView }) {
  return (
    <Board
      title={viewInfo[view].label}
      caption="Compare o alinhamento do topete, dos olhos, do bico e dos pés na sobreposição."
    >
      <Panel label="Prancha oficial">
        <TurnaroundSample view={view} mode="reference" />
      </Panel>
      <Panel label="Vetor">
        <TurnaroundSample view={view} mode="vector" />
      </Panel>
      <Panel label="Sobreposição · vetor a 48%">
        <TurnaroundSample view={view} mode="overlay" />
      </Panel>
    </Board>
  );
}

function FaceComparison() {
  return (
    <Board
      title="Close do rosto"
      caption="A pose neutra avulsa e a vista em três quartos da prancha têm aberturas de bico e inclinações próprias."
    >
      <Panel label="Pose neutra oficial">
        <div
          style={{
            position: 'relative',
            width: 790,
            height: 660,
            overflow: 'hidden',
            backgroundColor: palette.paper,
          }}
        >
          <SceneImage
            path={brandDuckImage}
            alt="Rosto da pose neutra oficial"
            style={{
              position: 'absolute',
              left: -290 * 1.1,
              top: -74 * 1.1,
              width: 1222 * 1.1,
              height: 1287 * 1.1,
            }}
          />
        </div>
      </Panel>
      <Panel label="Vetor · três quartos">
        <div
          style={{
            position: 'relative',
            width: 790,
            height: 660,
            overflow: 'hidden',
            backgroundColor: palette.paper,
          }}
        >
          <DuckCharacter
            view="three-quarter"
            label="Rosto da vista vetorial em três quartos"
            style={{
              position: 'absolute',
              left: -48 * 2.04,
              top: -17 * 2.04,
              width: characterWidth * 2.04,
              height: characterHeight * 2.04,
            }}
          />
        </div>
      </Panel>
    </Board>
  );
}

function ScaleSample({ view }: { view: CharacterView }) {
  return (
    <Panel label={viewInfo[view].label} dark>
      <DuckCharacter
        view={view}
        style={{ width: characterWidth * 0.88, height: characterHeight * 0.88 }}
      />
      <div
        style={{
          borderTop: '1px solid #626365',
          width: '92%',
          textAlign: 'center',
          paddingTop: 4,
        }}
      >
        <DuckCharacter
          view={view}
          style={{
            width: characterWidth * 0.22,
            height: characterHeight * 0.22,
          }}
        />
      </div>
    </Panel>
  );
}

export function CharacterReview() {
  useBrandFonts();
  const { fps } = useVideoConfig();
  return (
    <>
      <Sequence name="Frontal" from={0} durationInFrames={2 * fps}>
        <ViewComparison view="front" />
      </Sequence>
      <Sequence name="Três quartos" from={2 * fps} durationInFrames={2 * fps}>
        <ViewComparison view="three-quarter" />
      </Sequence>
      <Sequence name="Lateral" from={4 * fps} durationInFrames={2 * fps}>
        <ViewComparison view="side" />
      </Sequence>
      <Sequence name="Close do rosto" from={6 * fps} durationInFrames={2 * fps}>
        <FaceComparison />
      </Sequence>
      <Sequence
        name="Escalas e fundo escuro"
        from={8 * fps}
        durationInFrames={2 * fps}
      >
        <Board
          title="Silhueta em fundo escuro"
          caption="Corpo inteiro a 88% em cima e a 22% embaixo, em relação ao tamanho do viewBox."
        >
          <ScaleSample view="front" />
          <ScaleSample view="three-quarter" />
          <ScaleSample view="side" />
        </Board>
      </Sequence>
    </>
  );
}
