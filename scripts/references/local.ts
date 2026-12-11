import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import {
  lstat,
  mkdir,
  readdir,
  realpath,
  rename,
  rm,
  rmdir,
  writeFile,
} from 'node:fs/promises';
import { basename, dirname, extname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = await realpath(
  fileURLToPath(new URL('../../', import.meta.url)),
);
export const library = join(root, 'references');
export const channelsPath = join(library, 'channels');
export const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const demuxers: Record<string, string> = {
  '.mp4': 'mov',
  '.mov': 'mov',
  '.m4v': 'mov',
  '.mkv': 'matroska',
  '.webm': 'matroska',
  '.avi': 'avi',
  '.mpeg': 'mpeg',
  '.mpg': 'mpeg',
};

export function message(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function hasCode(error: unknown, code: string): boolean {
  return error instanceof Error && 'code' in error && error.code === code;
}

export function repoPath(path: string): string {
  return relative(root, path).split(sep).join('/');
}

export async function localStat(path: string) {
  try {
    const info = await lstat(path);
    if (!info.isDirectory() && !info.isFile()) {
      throw new Error(
        `Caminho local exige um arquivo ou diretório regular: ${repoPath(path)}.`,
      );
    }
    return info;
  } catch (error) {
    if (!hasCode(error, 'ENOENT')) throw error;
    return null;
  }
}

export async function ensureDirectory(path: string): Promise<void> {
  try {
    await mkdir(path);
  } catch (error) {
    if (!hasCode(error, 'EEXIST') || !(await localStat(path))?.isDirectory())
      throw error;
  }
}

export async function localFiles(directory: string): Promise<string[]> {
  const info = await localStat(directory);
  if (!info) return [];
  if (!info.isDirectory())
    throw new Error(`Esperava um diretório em ${repoPath(directory)}.`);
  const files: string[] = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isFile()) files.push(path);
    if (entry.isDirectory()) files.push(...(await localFiles(path)));
  }
  return files.sort();
}

export async function withLibraryLock(
  work: () => Promise<void>,
): Promise<void> {
  const local = join(root, '.local-media');
  await ensureDirectory(local);
  const lock = join(local, 'reference-lock');
  try {
    await mkdir(lock);
  } catch (error) {
    if (!hasCode(error, 'EEXIST')) throw error;
    throw new Error(
      'A biblioteca está bloqueada. Aguarde o comando atual. Após uma interrupção, confira se ele encerrou antes de remover .local-media/reference-lock.',
      { cause: error },
    );
  }
  try {
    await work();
  } finally {
    await rmdir(lock);
  }
}

export async function replaceJson(path: string, data: unknown): Promise<void> {
  const temporary = join(
    dirname(path),
    `.${basename(path)}-${randomUUID()}.tmp`,
  );
  await writeFile(temporary, JSON.stringify(data, null, 2) + '\n', {
    flag: 'wx',
  });
  try {
    await rename(temporary, path);
  } finally {
    await rm(temporary, { force: true });
  }
}

export async function removeCacheDirectory(
  parent: string,
  path: string,
): Promise<void> {
  if (
    relative(await realpath(parent), parent) ||
    dirname(path) !== parent ||
    !/^(?:[a-f0-9]{16}|\.(?:prepare|transcribe)-[a-zA-Z0-9]+)$/.test(
      basename(path),
    )
  ) {
    throw new Error(`Diretório de cache inválido: ${repoPath(path)}.`);
  }
  await rm(path, { force: true, recursive: true });
}

export function videoInput(path: string): string[] | null {
  const demuxer = demuxers[extname(path).toLowerCase()];
  if (!demuxer) return null;
  const options = ['-protocol_whitelist', 'file', '-f', demuxer];
  if (demuxer === 'mov') options.push('-enable_drefs', '0');
  return [...options, '-i', path];
}

export async function run(
  executable: string,
  args: string[],
  options: {
    cwd?: string;
    onLine?: (line: string) => void;
    onErrorLine?: (line: string) => void;
  } = {},
): Promise<string> {
  const child = spawn(executable, args, {
    cwd: options.cwd,
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true,
  });
  let stderr = '';
  const readError = async () => {
    let pending = '';
    for await (const chunk of child.stderr.setEncoding('utf8')) {
      stderr = (stderr + chunk).slice(-8000);
      if (options.onErrorLine) {
        const lines = (pending + chunk).split(/\r\n|\r|\n/);
        pending = lines.pop() ?? '';
        for (const line of lines) options.onErrorLine(line);
      }
    }
    if (pending) options.onErrorLine?.(pending);
  };
  const exit = new Promise<void>((resolve, reject) => {
    child.once('error', (error) => {
      reject(
        new Error(
          hasCode(error, 'ENOENT')
            ? `${executable} não foi encontrado. Disponibilize o executável no PATH.`
            : `Falha ao iniciar ${executable}: ${error.message}`,
        ),
      );
    });
    child.once('close', (code, signal) => {
      if (code === 0) resolve();
      else
        reject(
          new Error(
            `${executable} encerrou com ${signal ?? `código ${code}`}.` +
              (stderr.trim() ? `\n${stderr.trim()}` : ''),
          ),
        );
    });
  });
  const read = async () => {
    let pending = '';
    for await (const chunk of child.stdout.setEncoding('utf8')) {
      pending += chunk;
      if (options.onLine) {
        const lines = pending.split('\n');
        pending = lines.pop() ?? '';
        for (const line of lines) options.onLine(line.trimEnd());
      }
    }
    if (options.onLine && pending) options.onLine(pending.trimEnd());
    return options.onLine ? '' : pending;
  };
  const [, stdout] = await Promise.all([exit, read(), readError()]);
  return stdout;
}
