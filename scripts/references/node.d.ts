// Tipos das APIs nativas usadas pelos comandos, sem dependências de instalação.
declare module 'node:child_process' {
  interface TextStream extends AsyncIterable<string> {
    setEncoding(encoding: 'utf8'): this;
    on(event: 'data', listener: (text: string) => void): this;
  }

  interface ChildProcess {
    stdout: TextStream;
    stderr: TextStream;
    once(event: 'error', listener: (error: Error) => void): this;
    once(
      event: 'close',
      listener: (code: number | null, signal: string | null) => void,
    ): this;
  }

  export function spawn(
    executable: string,
    args: string[],
    options: {
      cwd?: string;
      stdio: ['ignore', 'pipe', 'pipe'];
      windowsHide: boolean;
    },
  ): ChildProcess;
}

declare module 'node:crypto' {
  interface Hash {
    update(data: string): this;
    digest(encoding: 'hex'): string;
  }

  export function createHash(name: 'sha256'): Hash;
  export function randomUUID(): string;
}

declare module 'node:fs/promises' {
  interface Entry {
    isDirectory(): boolean;
    isFile(): boolean;
  }

  interface Stats extends Entry {
    size: number;
    mtimeMs: number;
  }

  export function copyFile(source: string, destination: string): Promise<void>;
  export function lstat(path: string): Promise<Stats>;
  export function mkdir(path: string): Promise<void>;
  export function mkdtemp(prefix: string): Promise<string>;
  export function readFile(path: string, encoding: 'utf8'): Promise<string>;
  export function readdir(
    path: string,
    options?: { withFileTypes?: false },
  ): Promise<string[]>;
  export function readdir(
    path: string,
    options: { withFileTypes: true },
  ): Promise<(Entry & { name: string })[]>;
  export function realpath(path: string): Promise<string>;
  export function rename(source: string, destination: string): Promise<void>;
  export function rm(
    path: string,
    options: { force: boolean; recursive?: boolean },
  ): Promise<void>;
  export function rmdir(path: string): Promise<void>;
  export function writeFile(
    path: string,
    data: string,
    options?: { flag: 'wx' },
  ): Promise<void>;
}

declare module 'node:path' {
  export const sep: string;
  export function basename(path: string, suffix?: string): string;
  export function dirname(path: string): string;
  export function extname(path: string): string;
  export function join(...paths: string[]): string;
  export function relative(from: string, to: string): string;
  export function resolve(...paths: string[]): string;
}

declare module 'node:process' {
  const process: {
    argv: string[];
    platform: string;
    env: Record<string, string | undefined>;
    exitCode?: number;
  };
  export default process;
}

declare module 'node:url' {
  export function fileURLToPath(url: URL): string;
}

declare module 'node:util' {
  type StringOption = { type: 'string' };
  type BooleanOption = { type: 'boolean' };

  export function parseArgs<
    T extends Record<string, StringOption | BooleanOption>,
  >(config: {
    args: string[];
    options: T;
  }): {
    values: { [K in keyof T]?: T[K] extends StringOption ? string : boolean };
  };
}
