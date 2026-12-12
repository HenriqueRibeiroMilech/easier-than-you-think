import type { z } from 'zod';
import {
  localizedStoryboardSchema,
  storyboardPropsSchema,
  storyboardSchema,
  type LocalizedStoryboard,
  type Storyboard,
  type StoryboardAsset,
  type StoryboardProps,
} from '../schemas/storyboard.ts';

type SharedScene = Storyboard['scenes'][number];
type LocalizedScene = LocalizedStoryboard['scenes'][string];
type Assets = Storyboard['assets'];
export type SceneRequirements = {
  events?: readonly string[];
  orderedEvents?: readonly (readonly string[])[];
  texts?: readonly string[];
  media?: readonly string[];
};

export function parseStoryboardData<Schema extends z.ZodType>(
  schema: Schema,
  input: unknown,
  context: string,
): z.output<Schema> {
  const result = schema.safeParse(input);
  if (!result.success) {
    const issues = result.error.issues.map(
      ({ path, message }) => `${path.join('.') || 'entrada'}: ${message}`,
    );
    throw new Error(`${context}\n${issues.join('\n')}`);
  }
  return result.data;
}

function prepareScene(
  scene: SharedScene,
  local: LocalizedScene,
  assets: Assets,
  format: StoryboardProps['format'],
  renderers: ReadonlyMap<string, SceneRequirements>,
  context: string,
) {
  const timing =
    (format === 'portrait' && local.portraitTiming) || local.timing;
  const { durationInFrames, events } = timing;
  const fail = (message: string): never => {
    throw new Error(`${context}, cena "${scene.id}": ${message}`);
  };
  const eventFrame = (id: string) => {
    if (!Object.hasOwn(events, id)) fail(`evento "${id}" não definido.`);
    return events[id];
  };
  const getAsset = (id: string, kind: StoryboardAsset['kind']) => {
    const asset = Object.hasOwn(assets, id) ? assets[id] : undefined;
    if (asset?.kind !== kind) {
      return fail(`asset "${id}" precisa estar cadastrado como ${kind}.`);
    }
    return asset.path;
  };

  let rendererMedia: readonly string[] = [];
  if (scene.renderer) {
    const requirements = renderers.get(scene.renderer);
    if (!requirements)
      return fail(`renderizador React "${scene.renderer}" não registrado.`);
    requirements.events?.forEach(eventFrame);
    for (const group of requirements.orderedEvents ?? []) {
      for (const [index, id] of group.entries()) {
        const previous = group[index - 1];
        const at = eventFrame(id);
        if (previous && at <= eventFrame(previous)) {
          fail(`evento "${id}" precisa ocorrer depois de "${previous}".`);
        }
      }
    }
    for (const id of requirements.texts ?? []) {
      if (!Object.hasOwn(local.texts, id))
        fail(`texto "${id}" exigido pelo renderizador React.`);
    }
    rendererMedia = requirements.media ?? [];
  }
  for (const [id, value] of Object.entries(events)) {
    if (value >= durationInFrames)
      fail(`evento "${id}" no frame ${value} fica fora da cena.`);
  }

  const visualIds = new Set<string>();
  const visuals = scene.visuals.map(({ layout, revealAt, ...visual }) => {
    if (visualIds.has(visual.id))
      fail(`elemento visual duplicado "${visual.id}".`);
    visualIds.add(visual.id);
    const placement = layout[format];
    const from = revealAt ? eventFrame(revealAt) : 0;
    const layer = { placement, from };
    switch (visual.kind) {
      case 'text':
        if (!Object.hasOwn(local.texts, visual.text))
          fail(`texto "${visual.text}" não definido.`);
        return { ...visual, ...layer, value: local.texts[visual.text] };
      case 'image':
      case 'video':
        return {
          ...visual,
          ...layer,
          path: getAsset(visual.asset, visual.kind),
        };
      case 'shape':
        return { ...visual, ...layer };
    }
  });

  const prepareAudio = (
    clip: NonNullable<typeof timing.narrationAudio>,
    role: 'narration' | 'effect',
  ) => {
    const from = eventFrame(clip.at);
    if (from + clip.durationInFrames > durationInFrames) {
      fail(
        `áudio "${clip.asset}" ultrapassa a cena a partir do evento "${clip.at}".`,
      );
    }
    return { ...clip, from, path: getAsset(clip.asset, 'audio'), role };
  };
  const audio = (timing.soundEffects ?? []).map((clip) =>
    prepareAudio(clip, 'effect'),
  );
  if (timing.narrationAudio)
    audio.unshift(prepareAudio(timing.narrationAudio, 'narration'));

  const camera = timing.camera && {
    from: eventFrame(timing.camera.start),
    to: eventFrame(timing.camera.end),
    target: timing.camera.to,
  };
  if (camera && camera.from >= camera.to)
    fail('a câmera precisa terminar depois de começar.');

  return {
    id: scene.id,
    renderer: scene.renderer,
    background: scene.background,
    durationInFrames,
    events,
    visuals,
    audio,
    rendererMedia,
    camera,
    narration: local.narration,
    texts: local.texts,
    outgoingFade:
      timing.transitionOut?.kind === 'crossfade'
        ? timing.transitionOut.durationInFrames
        : 0,
  };
}

export type PreparedScene = ReturnType<typeof prepareScene>;

export function compileStoryboard(
  storyboard: Storyboard,
  localized: LocalizedStoryboard,
  input: StoryboardProps,
  renderers: ReadonlyMap<string, SceneRequirements>,
) {
  const props = parseStoryboardData(storyboardPropsSchema, input, 'Composição');
  const { episodeId, language, format, sceneId } = props;
  const context = `Storyboard ${episodeId} (${language}, ${format})`;
  if (
    storyboard.episodeId !== episodeId ||
    localized.episodeId !== episodeId ||
    localized.language !== language
  ) {
    throw new Error(
      `${context}: episódio ou idioma diverge dos arquivos de entrada.`,
    );
  }

  const assets = { ...storyboard.assets, ...localized.assets };
  const sharedScenes = new Map<string, SharedScene>();
  for (const scene of storyboard.scenes) {
    if (sharedScenes.has(scene.id))
      throw new Error(`${context}: cena duplicada "${scene.id}".`);
    sharedScenes.set(scene.id, scene);
  }
  const prepare = (scene: SharedScene) => {
    if (!Object.hasOwn(localized.scenes, scene.id)) {
      throw new Error(`${context}: falta a versão da cena "${scene.id}".`);
    }
    return prepareScene(
      scene,
      localized.scenes[scene.id],
      assets,
      format,
      renderers,
      context,
    );
  };
  const metadata = {
    fps: localized.fps,
    width: format === 'landscape' ? 1920 : 1080,
    height: format === 'landscape' ? 1080 : 1920,
  };
  if (sceneId) {
    const shared = sharedScenes.get(sceneId);
    if (!shared) throw new Error(`${context}: cena "${sceneId}" inexistente.`);
    const scene = prepare(shared);
    return {
      ...metadata,
      durationInFrames: scene.durationInFrames,
      sequence: [{ scene, from: 0, incomingFade: 0 }],
    };
  }

  for (const id of Object.keys(localized.scenes)) {
    if (!sharedScenes.has(id))
      throw new Error(
        `${context}: cena localizada "${id}" sem cena compartilhada.`,
      );
  }
  const scenes = storyboard.scenes.map(prepare);

  let cursor = 0;
  const sequence = scenes.map((scene, index) => {
    const incomingFade = scenes[index - 1]?.outgoingFade ?? 0;
    const next = scenes[index + 1];
    if (
      scene.outgoingFade > 0 &&
      (!next || scene.outgoingFade >= next.durationInFrames)
    ) {
      throw new Error(
        `${context}, cena "${scene.id}": a transição precisa caber também na próxima cena.`,
      );
    }
    if (incomingFade + scene.outgoingFade >= scene.durationInFrames) {
      throw new Error(
        `${context}, cena "${scene.id}": as transições precisam deixar ao menos um frame exclusivo.`,
      );
    }
    const from = cursor - incomingFade;
    cursor = from + scene.durationInFrames;
    return { scene, from, incomingFade };
  });

  return {
    ...metadata,
    durationInFrames: cursor,
    sequence,
  };
}

export function loadStoryboard(
  episodeId: string,
  language: StoryboardProps['language'],
  shared: unknown,
  localized: unknown,
) {
  return {
    storyboard: parseStoryboardData(
      storyboardSchema,
      shared,
      `Storyboard ${episodeId}`,
    ),
    localized: parseStoryboardData(
      localizedStoryboardSchema,
      localized,
      `Storyboard ${episodeId} (${language})`,
    ),
  };
}
