import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';

export default defineConfig(
  globalIgnores([
    '.agents/skills/remotion-*/',
    '.local-media/',
    'coverage/',
    'dist/',
    'output/',
    'references/channels/*/frames/',
    'references/channels/*/transcripts/',
    'references/channels/*/videos/',
  ]),
  js.configs.recommended,
  {
    files: ['**/*.{ts,tsx,mts,cts}'],
    extends: [tseslint.configs.recommended],
  },
);
