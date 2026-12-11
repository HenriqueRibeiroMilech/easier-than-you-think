import process from 'node:process';
import { parseArgs } from 'node:util';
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
  library,
  localStat,
  message,
  repoPath,
  run,
  slug,
  withLibraryLock,
} from './local.ts';
import { fingerprint, prepare } from './prepare.ts';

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
  if (command !== 'scan' && command !== 'prepare')
    throw new Error('Use pnpm reference:scan ou pnpm reference:prepare.');
  const { values } = parseArgs({
    args,
    options: {
      id: { type: 'string' },
      channel: { type: 'string' },
      interval: { type: 'string' },
      'scene-threshold': { type: 'string' },
      audio: { type: 'boolean' },
      help: { type: 'boolean' },
    },
  });
  if (values.help) {
    console.log(
      `Uso: pnpm reference:${command} [--id <id> | --channel <canal>]${
        command === 'prepare'
          ? ' [--interval <segundos>] [--scene-threshold <0 a 1>] [--audio]'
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
    command === 'scan' &&
    (values.interval !== undefined ||
      values['scene-threshold'] !== undefined ||
      values.audio)
  ) {
    throw new Error(
      '--interval, --scene-threshold e --audio são opções de reference:prepare.',
    );
  }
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
  const ffmpegVersion =
    command === 'prepare' ? await run('ffmpeg', ['-version']) : undefined;
  if (ffmpegVersion !== undefined) {
    const filters = await run('ffmpeg', ['-hide_banner', '-filters']);
    if (!/\bdrawtext\s+V->V\b/.test(filters))
      throw new Error(
        'A versão de FFmpeg no PATH precisa do filtro drawtext para gerar as folhas de contato.',
      );
  }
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
        const [metadata, transcripts] = await Promise.all([
          probe(video),
          transcriptsFor(video),
        ]);
        if (
          JSON.stringify(source) !==
          JSON.stringify(await fingerprint(video.path))
        ) {
          throw new Error('O vídeo mudou durante a leitura de metadados.');
        }
        const transcriptStatus = transcripts.length ? 'available' : 'pending';
        updateCatalog(state.catalog, {
          ...video.record,
          ...metadata,
          transcriptStatus,
        });
        ready.push({ video, source, metadata, transcripts });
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
      }
    }
    await saveCatalog(state);

    console.log(
      `${ready.length} de ${selected.length} vídeo(s) com metadados conferidos no catálogo.`,
    );
    if (ffmpegVersion !== undefined) {
      let completed = 0;
      for (const { video, metadata, transcripts, source } of ready) {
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
          const audio = options.audio
            ? `, ${timeline.audio.length} faixa(s) de áudio`
            : '';
          const transcript = transcripts.length
            ? `${transcripts.length} transcrição(ões) associada(s)`
            : 'transcrição pendente';
          console.log(
            `${reused ? 'Cache reutilizado' : 'Concluído'} · ${timeline.frames.length} frame(s), ${timeline.contactSheets.length} folha(s), ${timeline.possibleSceneChanges.length} possível(is) mudança(s) visual(is)${audio} · ${transcript}\n${path}`,
          );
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
