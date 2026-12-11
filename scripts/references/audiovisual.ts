import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { audioAlignment } from './audio.ts';
import type { AudioSelection } from './audio.ts';
import type { LocalVideo } from './catalog.ts';
import { localStat, replaceJson, repoPath, root, run } from './local.ts';
import { fingerprint } from './prepare.ts';
import type { Timeline } from './prepare.ts';
import type { activeSpeech } from './transcribe.ts';

const windowSeconds = 0.5;
const silenceThresholdDbfs = -45;
const minimumLowSeconds = 0.2;
const abruptDb = 12;
const comparisonFloorDbfs = -80;
const contextSeconds = 1;
const noteKinds = [
  'visual-change',
  'voice',
  'music',
  'sound-effect',
  'mix',
  'comic-timing',
];

type Interval = { startSeconds: number; endSeconds: number };
type Level = Interval & { rmsDbfs: number | null; peakDbfs: number | null };
type Note = Interval & {
  kind: string;
  reviewer: string;
  evidence: string;
  note: string;
};

function round(value: number): number {
  return Math.round(value * 1000) / 1000;
}

async function measure(video: LocalVideo, audio: AudioSelection) {
  const levels: Level[] = [];
  const lowLevelIntervals: Interval[] = [];
  let current: Level | undefined;
  let lowStart: number | undefined;
  let samples = 0;
  const filters = [
    audioAlignment(audio),
    `silencedetect=noise=${silenceThresholdDbfs}dB:duration=${minimumLowSeconds}`,
    'asettb=1/16000',
    `asetnsamples=n=${windowSeconds * 16000}:p=0`,
    'astats=metadata=1:reset=1:measure_perchannel=none:measure_overall=RMS_level+Peak_level+Number_of_samples',
    'ametadata=mode=print:file=-:direct=1',
  ];
  await run(
    'ffmpeg',
    [
      '-hide_banner',
      '-nostdin',
      '-nostats',
      '-loglevel',
      'info',
      '-xerror',
      '-copyts',
      ...video.input,
      '-map',
      `0:${audio.index}`,
      '-vn',
      '-sn',
      '-dn',
      '-af',
      filters.join(','),
      '-f',
      'null',
      '-',
    ],
    {
      onLine(line) {
        const header = /^frame:\s*\d+\s+pts:\s*(-?\d+)/.exec(line);
        if (header) {
          const startSeconds = Number(header[1]) / 16000;
          current = {
            startSeconds,
            endSeconds: startSeconds + windowSeconds,
            rmsDbfs: null,
            peakDbfs: null,
          };
          levels.push(current);
        }
        const metric =
          /^lavfi\.astats\.Overall\.(RMS_level|Peak_level|Number_of_samples)=(.+)/.exec(
            line,
          );
        if (!metric || !current) return;
        const value = Number(metric[2]);
        if (metric[1] === 'Number_of_samples' && Number.isFinite(value)) {
          samples += value;
          current.endSeconds = current.startSeconds + value / 16000;
        } else if (metric[1] === 'RMS_level') {
          current.rmsDbfs = Number.isFinite(value) ? round(value) : null;
        } else if (metric[1] === 'Peak_level') {
          current.peakDbfs = Number.isFinite(value) ? round(value) : null;
        }
      },
      onErrorLine(line) {
        const silence = /\bsilence_(start|end):\s*([\d.eE+-]+)/.exec(line);
        if (!silence) return;
        const time = Number(silence[2]);
        if (!Number.isFinite(time)) return;
        if (silence[1] === 'start') lowStart = time;
        else if (lowStart !== undefined) {
          lowLevelIntervals.push({
            startSeconds: round(lowStart),
            endSeconds: round(time),
          });
          lowStart = undefined;
        }
      },
    },
  );
  if (!levels.length || !samples)
    throw new Error(
      'Não foram produzidas medições acústicas na faixa selecionada.',
    );
  const last = levels[levels.length - 1];
  if (lowStart !== undefined && last.endSeconds > lowStart)
    lowLevelIntervals.push({
      startSeconds: round(lowStart),
      endSeconds: round(last.endSeconds),
    });

  const abruptChanges = levels.flatMap((level, index) => {
    const previous = levels[index - 1];
    if (!previous) return [];
    const delta =
      Math.max(comparisonFloorDbfs, level.rmsDbfs ?? comparisonFloorDbfs) -
      Math.max(comparisonFloorDbfs, previous.rmsDbfs ?? comparisonFloorDbfs);
    if (Math.abs(delta) < abruptDb) return [];
    return [{ boundarySeconds: level.startSeconds, rmsDeltaDb: round(delta) }];
  });
  return {
    evidence: 'measured-mix',
    streamIndex: audio.index,
    sampleRateHz: 16000,
    windowSeconds,
    silenceThresholdDbfs,
    minimumLowSeconds,
    comparisonFloorDbfs,
    abruptDb,
    levels,
    lowLevelIntervals,
    abruptChanges,
  };
}

async function humanNotes(path: string) {
  if (!(await localStat(path))?.isFile()) return [];
  const notes: unknown = JSON.parse(await readFile(path, 'utf8'));
  if (
    !Array.isArray(notes) ||
    notes.some(
      (note: Note) =>
        !note ||
        !noteKinds.includes(note.kind) ||
        !Number.isFinite(note.startSeconds) ||
        note.startSeconds < 0 ||
        !Number.isFinite(note.endSeconds) ||
        note.endSeconds < note.startSeconds ||
        [note.reviewer, note.evidence, note.note].some(
          (field) => typeof field !== 'string' || !field.trim(),
        ),
    )
  )
    throw new Error(`Anotações humanas inválidas em ${repoPath(path)}.`);
  return notes as Note[];
}

export async function writeAudiovisualTimeline(
  video: LocalVideo,
  visual: Timeline,
  visualPath: string,
  source: Awaited<ReturnType<typeof fingerprint>>,
  audio: AudioSelection | null,
  speech: Awaited<ReturnType<typeof activeSpeech>>,
): Promise<string> {
  const destination = dirname(join(root, visualPath));
  const notesPath = join(destination, 'review-notes.json');
  const notes = await humanNotes(notesPath);
  const acoustics = audio ? await measure(video, audio) : null;
  const selectedSpeech =
    speech && audio?.index === speech.active.audio.index ? speech : null;
  const measuredEnd = acoustics?.levels.at(-1)?.endSeconds;
  const speechEnd =
    measuredEnd === undefined
      ? null
      : Math.min(measuredEnd, visual.durationSeconds ?? measuredEnd);
  const nearby = (interval: Interval, start: number, end = start) =>
    start <= interval.endSeconds + contextSeconds &&
    end >= interval.startSeconds - contextSeconds;

  const boundedSpeech =
    selectedSpeech?.segments.map((estimate) => ({
      ...estimate,
      endSeconds: Math.min(
        estimate.endSeconds,
        speechEnd ?? estimate.endSeconds,
      ),
    })) ?? [];
  const segments = boundedSpeech
    .filter((segment) => segment.startSeconds < segment.endSeconds)
    .map((segment) => ({
      ...segment,
      frameIndexes: visual.frames
        .filter((frame) => nearby(segment, frame.timestampSeconds))
        .map((frame) => frame.index),
      candidateFrameIndexes: visual.possibleSceneChanges
        .filter((change) => nearby(segment, change.timestampSeconds))
        .map((change) => change.candidateFrame),
      noteIndexes: notes.flatMap((note, index) =>
        nearby(segment, note.startSeconds, note.endSeconds) ? [index] : [],
      ),
    }));

  if (JSON.stringify(source) !== JSON.stringify(await fingerprint(video.path)))
    throw new Error(
      'O vídeo mudou durante a análise audiovisual. Execute novamente.',
    );

  const path = join(destination, 'audiovisual.json');
  await replaceJson(path, {
    version: 1,
    referenceId: visual.referenceId,
    sourcePath: visual.sourcePath,
    sourceFingerprint: source,
    durationSeconds: visual.durationSeconds,
    timebase: {
      origin: 'first-video-frame',
      audioAlignment:
        audio?.videoStartSeconds == null
          ? audio
            ? 'ffprobe-start-unavailable-assumed-zero'
            : null
          : 'ffprobe-video-stream-start',
      videoStartSeconds: audio?.videoStartSeconds ?? null,
      speechTimes: 'estimated-by-whisper',
      nearbyPaddingSeconds: contextSeconds,
    },
    visual: {
      timelinePath: visualPath,
      frames: visual.frames,
      contactSheets: visual.contactSheets,
      possibleSceneChanges: visual.possibleSceneChanges,
    },
    speech: selectedSpeech
      ? {
          evidence: 'automatic-transcript',
          language: selectedSpeech.detectedLanguage,
          model: selectedSpeech.modelName,
          tracks: selectedSpeech.files,
          endLimitSeconds: speechEnd,
          adjustedEndCount: boundedSpeech.filter(
            (segment, index) =>
              segment.endSeconds < selectedSpeech.segments[index].endSeconds,
          ).length,
          segments,
        }
      : null,
    acoustics,
    humanReview: {
      path: notes.length ? repoPath(notesPath) : null,
      verifiedVisualChanges: notes.flatMap((note, index) =>
        note.kind === 'visual-change' ? [index] : [],
      ),
      notes,
    },
  });
  return repoPath(path);
}
