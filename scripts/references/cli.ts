import { join } from 'node:path';
import process from 'node:process';
import { parseArgs } from 'node:util';
import { selectAudio } from './audio.ts';
import { writeAudiovisualTimeline } from './audiovisual.ts';
import {
  discover,
  loadCatalog,
  probe,
  saveCatalog,
  transcriptsFor,
  updateCatalog,
} from './catalog.ts';
import {
  channelsPath,
  ensureDirectory,
  library,
  localStat,
  message,
  replaceJson,
  repoPath,
  root,
  run,
  slug,
  withLibraryLock,
} from './local.ts';
import { fingerprint, prepare } from './prepare.ts';
import {
  activeSpeech,
  configureSpeech,
  transcribe,
  transcriptLanguage,
} from './transcribe.ts';

const defaultInterval = 2;
const defaultThreshold = 0.35;

function numericOption(
  value: string | undefined,
  option: string,
  minimum: number,
  maximum: number,
  fallback: number,
): number {
  if (value === undefined) return fallback;
  const number = Number(value);
  if (
    !value.trim() ||
    !Number.isFinite(number) ||
    number < minimum ||
    number > maximum
  ) {
    throw new Error(
      `${option} exige um número de ${minimum} a ${maximum}. Use ponto como separador decimal.`,
    );
  }
  return number;
}

async function main(): Promise<void> {
  const [command, ...args] = process.argv.slice(2);
  if (
    command !== 'scan' &&
    command !== 'prepare' &&
    command !== 'transcribe' &&
    command !== 'timeline'
  )
    throw new Error(
      'Use pnpm reference:scan, reference:prepare, reference:transcribe ou reference:timeline.',
    );
  const prepareVisual = command === 'prepare' || command === 'timeline';
  const { values } = parseArgs({
    args,
    options: {
      id: { type: 'string' },
      channel: { type: 'string' },
      interval: { type: 'string' },
      'scene-threshold': { type: 'string' },
      audio: { type: 'boolean' },
      'audio-track': { type: 'string' },
      model: { type: 'string' },
      language: { type: 'string' },
      cpu: { type: 'boolean' },
      threads: { type: 'string' },
      help: { type: 'boolean' },
    },
  });
  if (values.help) {
    console.log(
      `Uso: pnpm reference:${command} [--id <id> | --channel <canal>]${
        prepareVisual
          ? ' [--interval <segundos>] [--scene-threshold <0 a 1>]'
          : ''
      }${command === 'prepare' ? ' [--audio]' : ''}${
        command === 'timeline' || command === 'transcribe'
          ? ' [--audio-track <índice>]'
          : ''
      }${
        command === 'transcribe'
          ? ' [--language <auto|pt|en|es>] [--model <caminho>] [--threads <n>] [--cpu]'
          : ''
      }`,
    );
    return;
  }
  if (values.id !== undefined && values.channel !== undefined)
    throw new Error('Escolha apenas --id ou --channel.');
  const filter = values.id ?? values.channel;
  if (filter !== undefined && !slug.test(filter))
    throw new Error(
      'Use um identificador com letras minúsculas, números e hífens.',
    );
  if (
    !prepareVisual &&
    (values.interval !== undefined || values['scene-threshold'] !== undefined)
  ) {
    throw new Error(
      '--interval e --scene-threshold são opções de reference:prepare e reference:timeline.',
    );
  }
  if (values.audio && command !== 'prepare')
    throw new Error('--audio é uma opção de reference:prepare.');
  if (
    command !== 'transcribe' &&
    (values.model !== undefined ||
      values.language !== undefined ||
      values.cpu ||
      values.threads !== undefined)
  )
    throw new Error(
      '--model, --language, --threads e --cpu são opções de reference:transcribe.',
    );
  if (
    values['audio-track'] !== undefined &&
    command !== 'timeline' &&
    command !== 'transcribe'
  )
    throw new Error(
      '--audio-track é uma opção de reference:transcribe e reference:timeline.',
    );
  const audioIndex =
    values['audio-track'] === undefined
      ? undefined
      : numericOption(
          values['audio-track'],
          '--audio-track',
          0,
          Number.MAX_SAFE_INTEGER,
          0,
        );
  const threads = numericOption(values.threads, '--threads', 1, 256, 4);
  if (
    (audioIndex !== undefined && !Number.isInteger(audioIndex)) ||
    !Number.isInteger(threads)
  )
    throw new Error('--threads e --audio-track exigem números inteiros.');
  const options = {
    intervalSeconds: numericOption(
      values.interval,
      '--interval',
      0.001,
      Number.MAX_SAFE_INTEGER,
      defaultInterval,
    ),
    sceneThreshold: numericOption(
      values['scene-threshold'],
      '--scene-threshold',
      0,
      1,
      defaultThreshold,
    ),
    audio: values.audio ?? false,
  };

  await run('ffprobe', ['-version']);
  const ffmpegVersion = prepareVisual
    ? await run('ffmpeg', ['-version'])
    : undefined;
  if (ffmpegVersion !== undefined) {
    const filters = await run('ffmpeg', ['-hide_banner', '-filters']);
    if (!/\bdrawtext\s+V->V\b/.test(filters))
      throw new Error(
        'A versão de FFmpeg no PATH precisa do filtro drawtext para gerar as folhas de contato.',
      );
  }
  const speechOptions =
    command === 'transcribe'
      ? await configureSpeech({
          model: values.model,
          language: transcriptLanguage(values.language),
          cpu: values.cpu ?? false,
          threads,
        })
      : null;
  if (
    !(await localStat(library))?.isDirectory() ||
    !(await localStat(channelsPath))?.isDirectory()
  ) {
    throw new Error('A biblioteca references/channels/ está indisponível.');
  }

  await withLibraryLock(async () => {
    const state = await loadCatalog();
    const inputs = await discover(state.catalog);
    const selected = inputs.filter(
      ({ record }) =>
        (values.id === undefined || record.id === values.id) &&
        (values.channel === undefined || record.channelId === values.channel),
    );
    if (selected.length === 0) {
      if (filter !== undefined)
        throw new Error(`Nenhum vídeo local encontrado para ${filter}.`);
      console.log(
        'Nenhum vídeo local encontrado em references/channels/*/videos/.',
      );
      return;
    }

    let failures = 0;
    const ready = [];
    for (const video of selected) {
      try {
        const source = await fingerprint(video.path);
        const [metadata, manual] = await Promise.all([
          probe(video),
          transcriptsFor(video),
        ]);
        if (
          JSON.stringify(source) !==
          JSON.stringify(await fingerprint(video.path))
        ) {
          throw new Error('O vídeo mudou durante a leitura de metadados.');
        }
        const audio =
          command === 'transcribe' || command === 'timeline'
            ? selectAudio(
                metadata.media,
                metadata.videoStartSeconds,
                audioIndex,
              )
            : null;
        const speech = await activeSpeech(video, source);
        let transcripts = [...manual, ...(speech?.files ?? [])];
        const record = {
          ...video.record,
          durationSeconds: metadata.durationSeconds,
          media: metadata.media,
        };
        updateCatalog(state.catalog, {
          ...record,
          transcriptStatus: transcripts.length ? 'available' : 'pending',
        });
        if (speechOptions) {
          if (!audio) throw new Error('O vídeo não contém faixa de áudio.');
          console.log(
            `${video.record.id} · Transcrevendo faixa ${audio.index} localmente.`,
          );
          const result = await transcribe(video, source, audio, speechOptions);
          transcripts = [...manual, ...result.files];
          updateCatalog(state.catalog, {
            ...record,
            transcriptStatus: 'available',
          });
          console.log(
            `${video.record.id} · ${result.reused ? 'Cache reutilizado' : 'Transcrição gerada'} · ${result.segments.length} segmento(s) · ${result.detectedLanguage} · ${result.active.processingMode}.`,
          );
        }
        ready.push({ video, source, metadata, transcripts, speech, audio });
        if (command === 'scan') {
          console.log(
            `${video.record.id} · ${repoPath(video.path)} · ${transcripts.length ? `${transcripts.length} transcrição(ões)` : 'transcrição pendente'}`,
          );
        }
      } catch (error) {
        failures++;
        console.error(
          `${video.record.id} · ${repoPath(video.path)} · ${message(error)}`,
        );
        if (speechOptions) {
          try {
            const directory = join(
              root,
              '.local-media',
              'reference-transcribe-errors',
            );
            await ensureDirectory(directory);
            await replaceJson(join(directory, `${video.record.id}.json`), {
              referenceId: video.record.id,
              source: repoPath(video.path),
              at: new Date().toISOString(),
              message: message(error),
            });
          } catch (logError) {
            console.error(
              `${video.record.id} · Falha ao registrar o erro local: ${message(logError)}`,
            );
          }
        }
      }
    }
    await saveCatalog(state);

    console.log(
      `${ready.length} de ${selected.length} vídeo(s) com metadados conferidos no catálogo.`,
    );
    if (ffmpegVersion !== undefined) {
      let completed = 0;
      for (const {
        video,
        metadata,
        transcripts,
        source,
        speech,
        audio,
      } of ready) {
        try {
          console.log(
            `${video.record.id} · Preparando ${repoPath(video.path)}.`,
          );
          const { timeline, path, reused } = await prepare(
            video,
            metadata,
            transcripts,
            source,
            ffmpegVersion,
            options,
          );
          const audioSummary = options.audio
            ? `, ${timeline.audio.length} faixa(s) de áudio`
            : '';
          const transcript = transcripts.length
            ? `${transcripts.length} transcrição(ões) associada(s)`
            : 'transcrição pendente';
          console.log(
            `${reused ? 'Cache reutilizado' : 'Concluído'} · ${timeline.frames.length} frame(s), ${timeline.contactSheets.length} folha(s), ${timeline.possibleSceneChanges.length} possível(is) mudança(s) visual(is)${audioSummary} · ${transcript}\n${path}`,
          );
          if (command === 'timeline') {
            const audiovisualPath = await writeAudiovisualTimeline(
              video,
              timeline,
              path,
              source,
              audio,
              speech,
            );
            console.log(
              `${video.record.id} · Timeline audiovisual · ${audiovisualPath}`,
            );
          }
          completed++;
        } catch (error) {
          failures++;
          console.error(`${video.record.id} · ${message(error)}`);
        }
      }
      console.log(`${completed} de ${selected.length} vídeo(s) preparado(s).`);
    }
    if (failures) {
      console.error(
        `${failures} vídeo(s) com falha. Confira as mensagens acima.`,
      );
      process.exitCode = 1;
    }
  });
}

try {
  await main();
} catch (error) {
  console.error(`Referências: ${message(error)}`);
  process.exitCode = 1;
}
