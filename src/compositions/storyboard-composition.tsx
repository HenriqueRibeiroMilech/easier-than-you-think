import { useMemo } from 'react';
import {
  AbsoluteFill,
  Composition,
  Folder,
  Sequence,
  getStaticFiles,
  type CalculateMetadataFunction,
} from 'remotion';
import { episodeCatalog } from '../../episodes/catalog.ts';
import { useBrandFonts } from '../components/brand-fonts.ts';
import { brandFonts } from '../components/brand-media.ts';
import {
  StoryboardScene,
  storyboardRenderers,
} from '../scenes/storyboard-scene.tsx';
import {
  storyboardPropsSchema,
  type StoryboardProps,
} from '../schemas/storyboard.ts';
import { compileStoryboard, loadStoryboard } from './storyboard-plan.ts';

function getPlan(props: StoryboardProps) {
  const source = episodeCatalog.get(props.episodeId);
  if (!source)
    throw new Error(`Episódio "${props.episodeId}" ausente do catálogo.`);
  const local = source.localized[props.language];
  if (!local)
    throw new Error(
      `Episódio "${props.episodeId}" sem storyboard para "${props.language}".`,
    );
  const { storyboard, localized } = loadStoryboard(
    props.episodeId,
    props.language,
    source.shared,
    local,
  );
  return compileStoryboard(storyboard, localized, props, storyboardRenderers);
}

const calculateMetadata: CalculateMetadataFunction<StoryboardProps> = ({
  props,
}) => {
  const { sequence, ...metadata } = getPlan(props);
  const available = new Set(getStaticFiles().map(({ name }) => name));
  const context = `Storyboard ${props.episodeId} (${props.language}, ${props.format})`;
  for (const { path } of brandFonts) {
    if (!available.has(path))
      throw new Error(`${context}: arquivo de fonte ausente "${path}".`);
  }
  for (const { scene } of sequence) {
    const paths = [
      ...scene.rendererMedia,
      ...scene.audio.map(({ path }) => path),
      ...scene.visuals.flatMap((item) => ('path' in item ? [item.path] : [])),
    ];
    for (const path of paths) {
      if (!available.has(path)) {
        throw new Error(
          `${context}, cena "${scene.id}": arquivo de mídia ausente "${path}".`,
        );
      }
    }
  }
  return metadata;
};

function StoryboardComposition(props: StoryboardProps) {
  const { episodeId, language, format, sceneId } = props;
  const { sequence } = useMemo(
    () => getPlan({ episodeId, language, format, sceneId }),
    [episodeId, language, format, sceneId],
  );
  useBrandFonts();
  return (
    <AbsoluteFill lang={language}>
      {sequence.map(({ scene, from, incomingFade }) => (
        <Sequence
          key={scene.id}
          name={scene.id}
          from={from}
          durationInFrames={scene.durationInFrames}
        >
          <StoryboardScene scene={scene} incomingFade={incomingFade} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
}

export function StoryboardCompositions() {
  return (
    <Folder name="Storyboards">
      <Composition
        id="StoryboardLandscape"
        component={StoryboardComposition}
        schema={storyboardPropsSchema}
        defaultProps={{
          episodeId: 'storyboard-demo',
          language: 'pt-BR',
          format: 'landscape',
        }}
        calculateMetadata={calculateMetadata}
      />
      <Composition
        id="StoryboardPortrait"
        component={StoryboardComposition}
        schema={storyboardPropsSchema}
        defaultProps={{
          episodeId: 'storyboard-demo',
          language: 'pt-BR',
          format: 'portrait',
        }}
        calculateMetadata={calculateMetadata}
      />
      <Composition
        id="StoryboardScene"
        component={StoryboardComposition}
        schema={storyboardPropsSchema}
        defaultProps={{
          episodeId: 'storyboard-demo',
          language: 'pt-BR',
          format: 'landscape',
          sceneId: 'compare-marks',
        }}
        calculateMetadata={calculateMetadata}
      />
      <Folder name="Piloto-IA">
        <Composition
          id="AiOpeningLandscape"
          component={StoryboardComposition}
          schema={storyboardPropsSchema}
          defaultProps={{
            episodeId: 'ep-001',
            language: 'pt-BR',
            format: 'landscape',
          }}
          calculateMetadata={calculateMetadata}
        />
        <Composition
          id="AiOpeningPortrait"
          component={StoryboardComposition}
          schema={storyboardPropsSchema}
          defaultProps={{
            episodeId: 'ep-001',
            language: 'pt-BR',
            format: 'portrait',
          }}
          calculateMetadata={calculateMetadata}
        />
      </Folder>
    </Folder>
  );
}
