import { createHash } from 'node:crypto';
import { mkdtemp, readFile, realpath, rename, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import process from 'node:process';
import { audioAlignment } from './audio.ts';
import type { AudioSelection } from './audio.ts';
import type { LocalVideo, Transcript } from './catalog.ts';
import {
  channelsPath,
  ensureDirectory,
  localStat,
  message,
  removeCacheDirectory,
  replaceJson,
  repoPath,
  root,
  run,
} from './local.ts';
import { fingerprint } from './prepare.ts';

type Source = Awaited<ReturnType<typeof fingerprint>>;
type Language = 'auto' | 'pt' | 'en' | 'es';
type TranscriptionOptions = {
  language: Language;
  model?: string;
  cpu: boolean;
  threads: number;
};

type ActiveTranscript = {
  version: number;
  key: string;
  source: Source;
  sourcePath: string | null;
  audio: AudioSelection;
  requestedLanguage: Language;
  detectedLanguage: string;
  modelName: string;
  whisperVersion: string;
  processingMode: 'default' | 'cpu' | 'cpu-fallback';
};

type Segment = { startSeconds: number; endSeconds: number; text: string };
const version = 1;
const formats = ['json', 'srt', 'txt'] as const;

export function transcriptLanguage(input = 'auto'): Language {
  const lang = input.toLowerCase();
  if (lang === 'pt-br') return 'pt';
  if (lang === 'en-us') return 'en';
  if (lang === 'auto' || lang === 'pt' || lang === 'en' || lang === 'es')
    return lang;
  throw new Error('Escolha --language auto, pt, en ou es.');
}

export async function configureSpeech(options: TranscriptionOptions) {
  const executable = process.env.WHISPER_CPP ?? 'whisper-cli';
  const model = await realpath(
    resolve(
      options.model ??
        process.env.WHISPER_MODEL ??
        join(root, '.local-media', 'whisper', 'ggml-small.bin'),
    ),
  ).catch(() => {
    throw new Error(
      'Modelo do Whisper indisponível. Configure --model ou WHISPER_MODEL.',
    );
  });
  if (!(await localStat(model))?.size)
    throw new Error('O modelo do Whisper está vazio.');

  const output = await run(executable, ['--version']);
  const whisperVersion = /whisper\.cpp version:\s*(\S+)/.exec(output)?.[1];
  if (!whisperVersion)
    throw new Error(
      'O executável não informou a versão de whisper.cpp. Use uma versão compatível com --version.',
    );
  return {
    ...options,
    executable,
    model,
    modelFile: await fingerprint(model),
    whisperVersion,
    ffmpegVersion: (await run('ffmpeg', ['-version'])).split('\n')[0].trim(),
  };
}

function transcriptFolder(video: LocalVideo) {
  return join(
    channelsPath,
    video.record.channelId,
    'transcripts',
    video.record.id,
  );
}

async function readSpeech(path: string) {
  const raw = JSON.parse(await readFile(path, 'utf8')) as {
    result?: { language?: string };
    model?: { type?: string; multilingual?: boolean };
    transcription?: {
      offsets?: { from?: number; to?: number };
      text?: string;
    }[];
  };
  if (
    !Array.isArray(raw.transcription) ||
    !raw.result?.language ||
    typeof raw.result.language !== 'string'
  )
    throw new Error('JSON do Whisper sem idioma ou segmentos.');
  if (raw.model?.multilingual === false)
    throw new Error(
      'Escolha um modelo multilíngue do Whisper, sem sufixo .en.',
    );
  const segments: Segment[] = [];
  for (const entry of raw.transcription) {
    const start = entry?.offsets?.from;
    const end = entry?.offsets?.to;
    if (
      typeof start !== 'number' ||
      !Number.isFinite(start) ||
      start < 0 ||
      typeof end !== 'number' ||
      !Number.isFinite(end) ||
      end < start ||
      typeof entry.text !== 'string'
    )
      throw new Error('JSON do Whisper com segmento ou timestamp inválido.');
    const text = entry.text.trim();
    if (text && end > start)
      segments.push({
        startSeconds: start / 1000,
        endSeconds: end / 1000,
        text,
      });
  }
  return {
    detectedLanguage: raw.result.language,
    modelName: raw.model?.type ?? 'unknown',
    segments: segments.sort((a, b) => a.startSeconds - b.startSeconds),
  };
}

async function readGenerated(folder: string, prefix: string) {
  if (!(await localStat(folder))?.isDirectory()) return null;
  const files: Transcript[] = [];
  for (const format of formats) {
    const path = join(folder, `${prefix}.${format}`);
    const info = await localStat(path);
    if (!info?.isFile() || (format === 'json' && !info.size)) return null;
    files.push({ path: repoPath(path), format });
  }
  try {
    const speech = await readSpeech(join(folder, `${prefix}.json`));
    if (
      speech.segments.length &&
      (
        await Promise.all(
          files
            .filter(({ format }) => format !== 'json')
            .map(({ path }) => localStat(join(root, path))),
        )
      ).some((info) => !info?.size)
    )
      return null;
    return { ...speech, files };
  } catch (error) {
    if (
      error instanceof SyntaxError ||
      (error instanceof Error && !('code' in error))
    )
      return null;
    throw error;
  }
}

export async function activeSpeech(video: LocalVideo, source: Source) {
  const folder = transcriptFolder(video);
  const current = join(folder, 'current.json');
  if (!(await localStat(current))?.isFile()) return null;
  let active: ActiveTranscript | null;
  try {
    active = JSON.parse(
      await readFile(current, 'utf8'),
    ) as ActiveTranscript | null;
  } catch (error) {
    if (error instanceof SyntaxError) return null;
    throw error;
  }
  if (
    active?.version !== version ||
    !/^[a-f0-9]{16}$/.test(active.key) ||
    active.source?.size !== source.size ||
    active.source?.mtimeMs !== source.mtimeMs ||
    active.sourcePath !== video.record.localPath
  )
    return null;
  const speech = await readGenerated(join(folder, active.key), video.record.id);
  return speech ? { ...speech, active } : null;
}

export async function transcribe(
  video: LocalVideo,
  source: Source,
  audio: AudioSelection,
  options: Awaited<ReturnType<typeof configureSpeech>>,
) {
  const { id, channelId, localPath } = video.record;
  const key = createHash('sha256')
    .update(
      JSON.stringify({
        version,
        localPath,
        source,
        audio,
        model: options.model,
        modelFile: options.modelFile,
        whisper: options.whisperVersion,
        ffmpeg: options.ffmpegVersion,
        language: options.language,
      }),
    )
    .digest('hex')
    .slice(0, 16);

  const parent = join(channelsPath, channelId, 'transcripts');
  const folder = transcriptFolder(video);
  await ensureDirectory(parent);
  await ensureDirectory(folder);
  const output = join(folder, key);
  const runPath = join(output, 'run.json');
  const readMode = async () => {
    if (
      !(await localStat(output))?.isDirectory() ||
      !(await localStat(runPath))?.isFile()
    )
      return null;
    try {
      const mode = (
        JSON.parse(await readFile(runPath, 'utf8')) as Pick<
          ActiveTranscript,
          'processingMode'
        > | null
      )?.processingMode;
      return mode === 'default' || mode === 'cpu' || mode === 'cpu-fallback'
        ? mode
        : null;
    } catch (error) {
      if (error instanceof SyntaxError) return null;
      throw error;
    }
  };
  let processingMode = await readMode();
  let result = processingMode ? await readGenerated(output, id) : null;
  const reused = result !== null;
  if (!result) {
    const staging = await mkdtemp(join(folder, '.transcribe-'));
    const wav = join(staging, 'audio.wav');
    try {
      await run('ffmpeg', [
        '-hide_banner',
        '-nostdin',
        '-loglevel',
        'error',
        '-xerror',
        '-copyts',
        ...video.input,
        '-map',
        `0:${audio.index}`,
        '-vn',
        '-sn',
        '-dn',
        '-af',
        audioAlignment(audio),
        '-ac',
        '1',
        '-c:a',
        'pcm_s16le',
        wav,
      ]);
      const args = [
        '--model',
        options.model,
        '--file',
        wav,
        '--language',
        options.language,
        '--threads',
        String(options.threads),
        '--output-json',
        '--output-srt',
        '--output-txt',
        '--output-file',
        join(staging, id),
      ];
      processingMode = options.cpu ? 'cpu' : 'default';
      const execute = (cpu: boolean) =>
        run(options.executable, cpu ? [...args, '--no-gpu'] : args, {
          onLine: () => {},
        });
      try {
        await execute(options.cpu);
        if (!(await readGenerated(staging, id)))
          throw new Error('O Whisper não produziu JSON, SRT e TXT válidos.');
      } catch (error) {
        if (options.cpu) throw error;
        console.warn(
          `${id} · Whisper falhou no modo padrão. Tentando CPU. ${message(error)}`,
        );
        for (const format of formats)
          await rm(join(staging, `${id}.${format}`), { force: true });
        await execute(true);
        if (!(await readGenerated(staging, id)))
          throw new Error(
            'O Whisper não produziu JSON, SRT e TXT válidos com CPU.',
            { cause: error },
          );
        processingMode = 'cpu-fallback';
      }
      const generated = await readSpeech(join(staging, `${id}.json`));
      await rm(wav, { force: true });
      await replaceJson(join(staging, 'run.json'), { processingMode });
      if (
        JSON.stringify(source) !==
          JSON.stringify(await fingerprint(video.path)) ||
        JSON.stringify(options.modelFile) !==
          JSON.stringify(await fingerprint(options.model))
      ) {
        throw new Error(
          'O vídeo ou o modelo mudou durante a transcrição. Execute novamente.',
        );
      }
      if (await localStat(output)) await removeCacheDirectory(folder, output);
      await rename(staging, output);
      result = {
        ...generated,
        files: formats.map((format) => ({
          format,
          path: repoPath(join(output, `${id}.${format}`)),
        })),
      };
    } finally {
      await removeCacheDirectory(folder, staging);
    }
  }

  if (!processingMode)
    throw new Error('Modo de execução do Whisper indisponível.');
  const active: ActiveTranscript = {
    version,
    key,
    source,
    sourcePath: localPath,
    audio,
    requestedLanguage: options.language,
    detectedLanguage: result.detectedLanguage,
    modelName: result.modelName,
    whisperVersion: options.whisperVersion,
    processingMode,
  };
  const current = join(folder, 'current.json');
  const previous = await activeSpeech(video, source);
  if (JSON.stringify(previous?.active) !== JSON.stringify(active))
    await replaceJson(current, active);
  return { ...result, active, reused };
}
