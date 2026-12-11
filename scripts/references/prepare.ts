import { createHash } from 'node:crypto';
import {
  copyFile,
  mkdtemp,
  readFile,
  readdir,
  rename,
  rm,
  writeFile,
} from 'node:fs/promises';
import { join } from 'node:path';
import type { LocalVideo, MediaMetadata, Transcript } from './catalog.ts';
import {
  channelsPath,
  ensureDirectory,
  localStat,
  removeCacheDirectory,
  replaceJson,
  repoPath,
  root,
  run,
} from './local.ts';

export interface PreparationOptions {
  intervalSeconds: number;
  sceneThreshold: number;
  audio: boolean;
}

interface Frame {
  index: number;
  timestampSeconds: number;
}

interface SceneCandidate {
  timestampSeconds: number;
  score: number;
  beforeFrame: number | null;
  candidateFrame: number;
  afterFrame: number | null;
}

export interface Timeline {
  version: number;
  referenceId: string;
  sourcePath: string | null;
  durationSeconds: number | null;
  settings: PreparationOptions;
  transcriptStatus: 'available' | 'pending';
  transcripts: Transcript[];
  frames: (Frame & { path: string; intervalSample: boolean })[];
  possibleSceneChanges: SceneCandidate[];
  contactSheets: { path: string; firstFrame: number; lastFrame: number }[];
  audio: { streamIndex: number; path: string }[];
}

const version = 1;
const ffmpeg = [
  '-hide_banner',
  '-nostdin',
  '-loglevel',
  'error',
  '-xerror',
  '-filter_threads',
  '2',
];
const columns = 4;
const rows = 4;
const perSheet = columns * rows;
const cellWidth = 320;
const cellHeight = 208;

const frameName = (position: number) =>
  `frame-${String(position + 1).padStart(6, '0')}.jpg`;
const sheetName = (position: number) =>
  `sheet-${String(position + 1).padStart(4, '0')}.jpg`;

export async function fingerprint(path: string) {
  const info = await localStat(path);
  if (!info?.isFile()) throw new Error('Arquivo de vídeo indisponível.');
  return { size: info.size, mtimeMs: info.mtimeMs };
}

function timestamp(seconds: number): string {
  const total = Math.round(seconds * 1000);
  const whole = Math.floor(total / 1000);
  const hours = String(Math.floor(whole / 3600)).padStart(2, '0');
  const minutes = String(Math.floor(whole / 60) % 60).padStart(2, '0');
  const remainder = String(whole % 60).padStart(2, '0');
  return `${hours}:${minutes}:${remainder}.${String(total % 1000).padStart(3, '0')}`;
}

async function findFrames(
  video: LocalVideo,
  streamIndex: number,
  options: PreparationOptions,
) {
  const selected = new Map<number, Frame>();
  const intervalSamples = new Set<number>();
  const candidates: SceneCandidate[] = [];
  let previous: Frame | undefined;
  let current: Frame | undefined;
  let pendingAfter: SceneCandidate | undefined;
  let nextInterval = 0;
  let decodedFrames = 0;
  const intervalUs = Math.round(options.intervalSeconds * 1_000_000);
  const filter = [
    'scale=w=320:h=320:force_original_aspect_ratio=decrease:force_divisible_by=2:reset_sar=1',
    'settb=AVTB',
    'setpts=PTS-STARTPTS',
    "select='gte(scene,0)'",
    'metadata=mode=print:key=lavfi.scene_score:file=-:direct=1',
  ].join(',');

  await run(
    'ffmpeg',
    [
      ...ffmpeg,
      '-reinit_filter',
      '0',
      ...video.input,
      '-map',
      `0:${streamIndex}`,
      '-an',
      '-vf',
      filter,
      '-fps_mode',
      'passthrough',
      '-f',
      'null',
      '-',
    ],
    {
      onLine(line) {
        const header = /^frame:(\d+)\s+pts:(-?\d+)\s/.exec(line);
        if (header) {
          current = {
            index: Number(header[1]),
            timestampSeconds: Number(header[2]) / 1_000_000,
          };
          return;
        }
        const score = /^lavfi\.scene_score=(\d+(?:\.\d+)?)$/.exec(line);
        if (!current || !score) return;

        if (
          current.index !== decodedFrames ||
          current.timestampSeconds < (previous?.timestampSeconds ?? 0)
        ) {
          throw new Error(
            'A faixa de vídeo produziu uma sequência de frames ou timestamps inválida.',
          );
        }
        decodedFrames++;
        if (pendingAfter) {
          pendingAfter.afterFrame = current.index;
          selected.set(current.index, current);
          pendingAfter = undefined;
        }
        const timestampUs = Math.round(current.timestampSeconds * 1_000_000);
        if (timestampUs >= nextInterval * intervalUs) {
          selected.set(current.index, current);
          intervalSamples.add(current.index);
          nextInterval = Math.floor(timestampUs / intervalUs) + 1;
        }
        if (previous && Number(score[1]) > options.sceneThreshold) {
          pendingAfter = {
            timestampSeconds: current.timestampSeconds,
            score: Number(score[1]),
            beforeFrame: previous.index,
            candidateFrame: current.index,
            afterFrame: null,
          };
          candidates.push(pendingAfter);
          selected.set(previous.index, previous);
          selected.set(current.index, current);
        }
        previous = current;
        current = undefined;
      },
    },
  );

  const frames = [...selected.values()].sort((a, b) => a.index - b.index);
  if (frames.length === 0)
    throw new Error(
      'O FFmpeg não encontrou frames com timestamps utilizáveis.',
    );
  return { frames, intervalSamples, candidates };
}

// O FFmpeg avalia apenas um ramo de cada if, mesmo quando há milhares de amostras.
function frameSelection(
  frames: Frame[],
  start = 0,
  end = frames.length,
): string {
  if (end - start === 1) return `eq(n,${frames[start].index})`;
  const middle = start + Math.floor((end - start) / 2);
  return `if(lt(n,${frames[middle].index}),${frameSelection(frames, start, middle)},${frameSelection(frames, middle, end)})`;
}

async function extractFrames(
  video: LocalVideo,
  stream: number,
  frames: Frame[],
  staging: string,
): Promise<void> {
  const filterFile = join(staging, 'frames.filter');
  await writeFile(
    filterFile,
    [
      `select='${frameSelection(frames)}'`,
      "scale=w='min(960,max(iw,iw*sar))':h='min(960,ih)':force_original_aspect_ratio=decrease:force_divisible_by=2:reset_sar=1",
    ].join(','),
  );
  await run(
    'ffmpeg',
    [
      ...ffmpeg,
      '-reinit_filter',
      '0',
      ...video.input,
      '-map',
      `0:${stream}`,
      '-an',
      '-/filter:v',
      'frames.filter',
      '-frames:v',
      String(frames.length),
      '-fps_mode',
      'passthrough',
      '-q:v',
      '3',
      'stills/frame-%06d.jpg',
    ],
    { cwd: staging },
  );
  const files = new Set(await readdir(join(staging, 'stills')));
  if (
    files.size !== frames.length ||
    frames.some((_, index) => !files.has(frameName(index)))
  ) {
    throw new Error('A quantidade de frames extraídos divergiu da timeline.');
  }
  await rm(filterFile, { force: true });
}

async function makeSheets(
  frames: Frame[],
  staging: string,
): Promise<Timeline['contactSheets']> {
  const sheets: Timeline['contactSheets'] = [];
  const font = join(staging, 'caption.ttf');
  await copyFile(
    join(root, 'brand', 'typography', 'inter', 'Inter[opsz,wght].ttf'),
    font,
  );
  for (let start = 0; start < frames.length; start += perSheet) {
    const page = frames.slice(start, start + perSheet);
    const pageColumns = Math.min(columns, page.length);
    const pageRows = Math.ceil(page.length / pageColumns);
    const labels = page.map(({ timestampSeconds }, cell) => {
      const label = timestamp(timestampSeconds).replaceAll(':', '\\:');
      const x = (cell % pageColumns) * cellWidth + 12;
      const y = Math.floor(cell / pageColumns) * cellHeight + 183;
      return `drawtext=fontfile=caption.ttf:text='${label}':fontsize=17:fontcolor=white:x=${x}:y=${y}`;
    });
    const filter = [
      'scale=w=306:h=174:force_original_aspect_ratio=decrease:force_divisible_by=2:reset_sar=1',
      `pad=${cellWidth}:${cellHeight}:(ow-iw)/2:(174-ih)/2+3:color=0x151515`,
      `tile=layout=${pageColumns}x${pageRows}:nb_frames=${page.length}:color=0x151515`,
      ...labels,
    ].join(',');
    const path = `sheets/${sheetName(sheets.length)}`;
    await run(
      'ffmpeg',
      [
        ...ffmpeg,
        '-protocol_whitelist',
        'file',
        '-f',
        'image2',
        '-start_number',
        String(start + 1),
        '-i',
        'stills/frame-%06d.jpg',
        '-vf',
        filter,
        '-frames:v',
        '1',
        '-update',
        '1',
        '-q:v',
        '3',
        path,
      ],
      { cwd: staging },
    );
    sheets.push({
      path,
      firstFrame: page[0].index,
      lastFrame: page[page.length - 1].index,
    });
  }
  await rm(font, { force: true });
  return sheets;
}

async function extractAudio(
  video: LocalVideo,
  media: MediaMetadata,
  staging: string,
): Promise<Timeline['audio']> {
  if (media.audioTracks.length === 0) return [];
  await ensureDirectory(join(staging, 'audio'));
  const tracks = media.audioTracks.map(({ index }) => ({
    streamIndex: index,
    path: `audio/track-${index}.wav`,
  }));
  await run(
    'ffmpeg',
    [
      ...ffmpeg,
      ...video.input,
      ...tracks.flatMap(({ streamIndex, path }) => [
        '-map',
        `0:${streamIndex}`,
        '-c:a',
        'pcm_s16le',
        '-rf64',
        'auto',
        path,
      ]),
    ],
    { cwd: staging },
  );
  return tracks;
}

async function readCache(
  directory: string,
  expected: Pick<Timeline, 'referenceId' | 'sourcePath' | 'settings'>,
  audio: MediaMetadata['audioTracks'],
): Promise<Timeline | null> {
  if (!(await localStat(directory))?.isDirectory()) return null;
  const path = join(directory, 'timeline.json');
  if (!(await localStat(path))?.isFile()) return null;
  let timeline: Timeline;
  try {
    timeline = JSON.parse(await readFile(path, 'utf8')) as Timeline;
  } catch (error) {
    if (error instanceof SyntaxError) return null;
    throw error;
  }
  if (
    timeline?.version !== version ||
    timeline.referenceId !== expected.referenceId ||
    timeline.sourcePath !== expected.sourcePath ||
    timeline.settings?.intervalSeconds !== expected.settings.intervalSeconds ||
    timeline.settings.sceneThreshold !== expected.settings.sceneThreshold ||
    timeline.settings.audio !== expected.settings.audio ||
    !Array.isArray(timeline.frames) ||
    !timeline.frames.length ||
    timeline.frames.some(
      (frame, index) => frame?.path !== `stills/${frameName(index)}`,
    ) ||
    !Array.isArray(timeline.contactSheets) ||
    timeline.contactSheets.length !==
      Math.ceil(timeline.frames.length / perSheet) ||
    timeline.contactSheets.some(
      (sheet, index) => sheet?.path !== `sheets/${sheetName(index)}`,
    ) ||
    !Array.isArray(timeline.possibleSceneChanges) ||
    !Array.isArray(timeline.audio) ||
    timeline.audio.length !== audio.length ||
    audio.some(({ index }, position) => {
      const track = timeline.audio[position];
      return (
        track?.streamIndex !== index ||
        track.path !== `audio/track-${index}.wav`
      );
    })
  )
    return null;

  const groups = [
    {
      folder: 'stills',
      files: timeline.frames.map((_, index) => frameName(index)),
    },
    {
      folder: 'sheets',
      files: timeline.contactSheets.map((_, index) => sheetName(index)),
    },
    { folder: 'audio', files: audio.map(({ index }) => `track-${index}.wav`) },
  ];
  for (const { folder, files } of groups) {
    if (files.length === 0) continue;
    const path = join(directory, folder);
    if (!(await localStat(path))?.isDirectory()) return null;
    const entries = new Set(
      (await readdir(path, { withFileTypes: true }))
        .filter((entry) => entry.isFile())
        .map(({ name }) => name),
    );
    for (const name of files) {
      if (!entries.has(name) || !(await localStat(join(path, name)))?.size)
        return null;
    }
  }
  return timeline;
}

export async function prepare(
  video: LocalVideo,
  metadata: { durationSeconds: number | null; media: MediaMetadata },
  transcripts: Transcript[],
  source: Awaited<ReturnType<typeof fingerprint>>,
  ffmpegVersion: string,
  options: PreparationOptions,
): Promise<{ timeline: Timeline; path: string; reused: boolean }> {
  const { id, channelId, localPath } = video.record;
  const transcriptStatus = transcripts.length ? 'available' : 'pending';
  const framesPath = join(channelsPath, channelId, 'frames');
  await ensureDirectory(framesPath);
  const referencePath = join(framesPath, id);
  await ensureDirectory(referencePath);
  const key = createHash('sha256')
    .update(
      JSON.stringify({ version, localPath, source, ffmpegVersion, options }),
    )
    .digest('hex')
    .slice(0, 16);
  const output = join(referencePath, key);
  const timelinePath = join(output, 'timeline.json');
  if (
    JSON.stringify(source) !== JSON.stringify(await fingerprint(video.path))
  ) {
    throw new Error(
      'O vídeo mudou após a leitura de metadados. Execute novamente com o arquivo estável.',
    );
  }
  const cached = await readCache(
    output,
    { referenceId: id, sourcePath: localPath, settings: options },
    options.audio ? metadata.media.audioTracks : [],
  );
  if (cached) {
    const timeline: Timeline = { ...cached, transcriptStatus, transcripts };
    if (JSON.stringify(cached) !== JSON.stringify(timeline))
      await replaceJson(timelinePath, timeline);
    return { timeline, path: repoPath(timelinePath), reused: true };
  }

  const staging = await mkdtemp(join(referencePath, '.prepare-'));
  try {
    await ensureDirectory(join(staging, 'stills'));
    await ensureDirectory(join(staging, 'sheets'));
    const { media, durationSeconds } = metadata;
    const { frames, intervalSamples, candidates } = await findFrames(
      video,
      media.video.index,
      options,
    );
    await extractFrames(video, media.video.index, frames, staging);
    const contactSheets = await makeSheets(frames, staging);
    const audio = options.audio
      ? await extractAudio(video, media, staging)
      : [];
    const timeline: Timeline = {
      version,
      referenceId: id,
      sourcePath: localPath,
      durationSeconds,
      settings: options,
      transcriptStatus,
      transcripts,
      possibleSceneChanges: candidates,
      contactSheets,
      audio,
      frames: frames.map((frame, index) => ({
        ...frame,
        path: `stills/${frameName(index)}`,
        intervalSample: intervalSamples.has(frame.index),
      })),
    };
    if (
      JSON.stringify(source) !== JSON.stringify(await fingerprint(video.path))
    ) {
      throw new Error(
        'O vídeo mudou durante a preparação. Execute novamente com o arquivo estável.',
      );
    }
    await replaceJson(join(staging, 'timeline.json'), timeline);
    if (await localStat(output))
      await removeCacheDirectory(referencePath, output);
    await rename(staging, output);
    return { timeline, path: repoPath(timelinePath), reused: false };
  } finally {
    await removeCacheDirectory(referencePath, staging);
  }
}
