import { readFile, readdir } from 'node:fs/promises';
import { basename, extname, join, relative } from 'node:path';
import process from 'node:process';
import {
  channelsPath,
  library,
  localFiles,
  localStat,
  replaceJson,
  repoPath,
  run,
  slug,
  videoInput,
} from './local.ts';

interface ProbeStream {
  index: number;
  codec_type: string;
  codec_name?: string;
  width?: number;
  height?: number;
  avg_frame_rate?: string;
  r_frame_rate?: string;
  channels?: number;
  channel_layout?: string;
  sample_rate?: string;
  bit_rate?: string;
  start_time?: string;
  tags?: { language?: string };
  disposition?: { attached_pic?: number; default?: number };
}

interface ProbeResult {
  format?: { duration?: string; format_name?: string };
  streams?: ProbeStream[];
}

export interface MediaMetadata {
  container: string | null;
  video: {
    index: number;
    codec: string | null;
    width: number | null;
    height: number | null;
    fps: number | null;
    frameRate: string | null;
  };
  audioTracks: {
    index: number;
    codec: string | null;
    channels: number | null;
    channelLayout: string | null;
    sampleRateHz: number | null;
    bitRate: number | null;
    language: string | null;
    default: boolean;
  }[];
}

interface CatalogVideo {
  id: string;
  channelId: string;
  localPath: string | null;
  [field: string]: unknown;
}

interface Catalog {
  channels: string[];
  videos: CatalogVideo[];
}

export interface LocalVideo {
  path: string;
  input: string[];
  record: CatalogVideo;
}

export type Transcript = {
  path: string;
  format: 'txt' | 'srt' | 'vtt' | 'json';
};

const catalogPath = join(library, 'catalog.json');
const idPattern = /^ref-(\d{3,})$/;
const languageTag = /^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i;
const pathKey = (path: string) =>
  process.platform === 'win32' ? path.toLowerCase() : path;

export async function loadCatalog(): Promise<{
  original: string;
  catalog: Catalog;
}> {
  if (!(await localStat(catalogPath))?.isFile())
    throw new Error('Catálogo local indisponível.');
  const original = await readFile(catalogPath, 'utf8');
  const catalog = JSON.parse(original) as Catalog;
  if (
    !Array.isArray(catalog?.channels) ||
    !Array.isArray(catalog?.videos) ||
    catalog.channels.some((id) => typeof id !== 'string' || !slug.test(id)) ||
    new Set(catalog.channels).size !== catalog.channels.length
  ) {
    throw new Error(
      'Confira os canais e a estrutura de references/catalog.json.',
    );
  }
  const ids = new Set<string>();
  const paths = new Set<string>();
  for (const video of catalog.videos) {
    if (
      !video ||
      typeof video.id !== 'string' ||
      !slug.test(video.id) ||
      ids.has(video.id) ||
      !catalog.channels.includes(video.channelId) ||
      (video.localPath !== null &&
        (typeof video.localPath !== 'string' ||
          paths.has(pathKey(video.localPath))))
    ) {
      throw new Error(
        'Confira os IDs e caminhos únicos em references/catalog.json.',
      );
    }
    ids.add(video.id);
    if (video.localPath) paths.add(pathKey(video.localPath));
  }
  return { original, catalog };
}

export async function discover(catalog: Catalog): Promise<LocalVideo[]> {
  const inputs: {
    path: string;
    input: string[];
    channelId: string;
    localPath: string;
    preferredId: string;
  }[] = [];
  for (const entry of await readdir(channelsPath, { withFileTypes: true })) {
    if (!entry.isDirectory() || !slug.test(entry.name)) continue;
    for (const path of await localFiles(
      join(channelsPath, entry.name, 'videos'),
    )) {
      const input = videoInput(path);
      if (input) {
        inputs.push({
          path,
          input,
          channelId: entry.name,
          localPath: repoPath(path),
          preferredId: basename(path, extname(path)).toLowerCase(),
        });
      }
    }
  }
  inputs.sort((a, b) =>
    a.localPath < b.localPath ? -1 : Number(a.localPath > b.localPath),
  );

  const byPath = new Map(
    catalog.videos.flatMap((record) =>
      record.localPath ? [[pathKey(record.localPath), record] as const] : [],
    ),
  );
  const byId = new Map(catalog.videos.map((record) => [record.id, record]));
  const presentPaths = new Set(
    inputs.map(({ localPath }) => pathKey(localPath)),
  );
  const reserved = new Set([
    ...byId.keys(),
    ...inputs.map(({ preferredId }) => preferredId),
  ]);
  const namedCounts = new Map<string, number>();
  let next = 1n;
  for (const id of reserved) {
    const match = idPattern.exec(id);
    if (match && BigInt(match[1]) >= next) next = BigInt(match[1]) + 1n;
  }
  for (const { preferredId } of inputs)
    namedCounts.set(preferredId, (namedCounts.get(preferredId) ?? 0) + 1);

  return inputs.map(({ path, input, channelId, localPath, preferredId }) => {
    const named = byId.get(preferredId);
    const moved =
      named &&
      idPattern.test(preferredId) &&
      namedCounts.get(preferredId) === 1 &&
      named.channelId === channelId &&
      (!named.localPath || !presentPaths.has(pathKey(named.localPath)));
    const existing =
      byPath.get(pathKey(localPath)) ?? (moved ? named : undefined);
    const preferred =
      idPattern.test(preferredId) &&
      !byId.has(preferredId) &&
      namedCounts.get(preferredId) === 1;
    const id =
      existing?.id ??
      (preferred ? preferredId : `ref-${(next++).toString().padStart(3, '0')}`);
    const record = existing ?? {
      id,
      title: basename(path, extname(path)),
      originalUrl: null,
      source: { origin: 'local-file', notes: null },
      permissions: { status: 'unknown', scope: null, evidence: null },
      analysisStatus: 'pending',
      timeReferences: [],
      analysisPath: null,
    };
    return { path, input, record: { ...record, id, channelId, localPath } };
  });
}

export async function saveCatalog(state: {
  original: string;
  catalog: Catalog;
}): Promise<void> {
  const original = JSON.parse(state.original) as unknown;
  if (JSON.stringify(original) !== JSON.stringify(state.catalog)) {
    if ((await readFile(catalogPath, 'utf8')) !== state.original) {
      throw new Error(
        'O catálogo foi editado durante o comando. Execute novamente para preservar as alterações.',
      );
    }
    await replaceJson(catalogPath, state.catalog);
  }
}

export function updateCatalog(catalog: Catalog, record: CatalogVideo): void {
  if (!catalog.channels.includes(record.channelId))
    catalog.channels.push(record.channelId);
  const index = catalog.videos.findIndex(({ id }) => id === record.id);
  if (index < 0) catalog.videos.push(record);
  else catalog.videos[index] = record;
}

function safeNumber(value: string | undefined): number | null {
  const number = Number(value);
  return value && Number.isFinite(number) && number >= 0 ? number : null;
}

function videoRate(video: ProbeStream): {
  fps: number | null;
  frameRate: string | null;
} {
  for (const rate of [video.avg_frame_rate, video.r_frame_rate]) {
    if (!rate || !/^\d+\/\d+$/.test(rate)) continue;
    const [numerator, denominator] = rate.split('/').map(Number);
    if (numerator > 0 && denominator > 0)
      return { fps: numerator / denominator, frameRate: rate };
  }
  return { fps: null, frameRate: null };
}

export async function probe(video: LocalVideo): Promise<{
  durationSeconds: number | null;
  videoStartSeconds: number | null;
  media: MediaMetadata;
}> {
  if (!(await localStat(video.path))?.isFile())
    throw new Error('Arquivo de vídeo indisponível.');
  const raw = await run('ffprobe', [
    '-v',
    'error',
    '-show_entries',
    'format=duration,format_name:stream=index,codec_type,codec_name,width,height,avg_frame_rate,r_frame_rate,channels,channel_layout,sample_rate,bit_rate,start_time:stream_tags=language:stream_disposition=attached_pic,default',
    '-of',
    'json',
    ...video.input,
  ]);
  const result = JSON.parse(raw) as ProbeResult;
  const streams = result.streams ?? [];
  const videoStreams = streams.filter(
    ({ codec_type, disposition }) =>
      codec_type === 'video' && disposition?.attached_pic !== 1,
  );
  const stream =
    videoStreams.find(({ disposition }) => disposition?.default === 1) ??
    videoStreams[0];
  if (!stream) throw new Error('O arquivo não contém uma faixa de vídeo.');
  return {
    durationSeconds: safeNumber(result.format?.duration),
    videoStartSeconds:
      stream.start_time && Number.isFinite(Number(stream.start_time))
        ? Number(stream.start_time)
        : null,
    media: {
      container: result.format?.format_name ?? null,
      video: {
        index: stream.index,
        codec: stream.codec_name ?? null,
        width: stream.width ?? null,
        height: stream.height ?? null,
        ...videoRate(stream),
      },
      audioTracks: streams
        .filter(({ codec_type }) => codec_type === 'audio')
        .map((track) => ({
          index: track.index,
          codec: track.codec_name ?? null,
          channels: track.channels ?? null,
          channelLayout: track.channel_layout ?? null,
          sampleRateHz: safeNumber(track.sample_rate),
          bitRate: safeNumber(track.bit_rate),
          language:
            track.tags?.language && languageTag.test(track.tags.language)
              ? track.tags.language
              : null,
          default: track.disposition?.default === 1,
        })),
    },
  };
}

export async function transcriptsFor(video: LocalVideo): Promise<Transcript[]> {
  const channel = join(channelsPath, video.record.channelId);
  const folder = join(channel, 'transcripts');
  const videoStem = relative(
    join(channel, 'videos'),
    video.path.slice(0, -extname(video.path).length),
  );
  return (await localFiles(folder)).flatMap((path) => {
    const extension = extname(path);
    const format = extension.slice(1).toLowerCase();
    if (format !== 'txt' && format !== 'srt' && format !== 'vtt') return [];
    const name = relative(
      folder,
      path.slice(0, -extension.length),
    ).toLowerCase();
    const matches = [video.record.id, videoStem.toLowerCase()].some(
      (stem) =>
        name === stem ||
        (name.startsWith(`${stem}.`) &&
          languageTag.test(name.slice(stem.length + 1))),
    );
    return matches ? [{ path: repoPath(path), format }] : [];
  });
}
