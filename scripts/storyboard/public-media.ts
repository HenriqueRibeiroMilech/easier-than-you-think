import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  realpathSync,
  rmSync,
  statSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { z } from 'zod';
import { episodeCatalog } from '../../episodes/catalog.ts';
import {
  brandDuckExpressions,
  brandDuckImage,
  brandDuckMouths,
  brandDuckScenes,
  brandDuckTurnaround,
  brandFonts,
} from '../../src/components/brand-media.ts';
import { editingDemoAudio } from '../../src/compositions/editing-demo-assets.ts';
import { storyboardAssetSchema } from '../../src/schemas/storyboard.ts';

const mediaSources = z.object({
  assets: z.record(z.string(), z.unknown()).optional(),
});

export function preparePublicMedia(root: string) {
  const project = realpathSync(root);
  const publicDir = mkdtempSync(join(tmpdir(), 'ettyt-remotion-'));
  process.once('exit', () =>
    rmSync(publicDir, { recursive: true, force: true }),
  );

  const paths = new Set([
    brandDuckImage,
    brandDuckMouths,
    brandDuckScenes,
    brandDuckExpressions,
    brandDuckTurnaround,
    ...brandFonts.map(({ path }) => path),
    ...Object.values(editingDemoAudio),
  ]);
  for (const { shared, localized } of episodeCatalog.values()) {
    for (const source of [shared, ...Object.values(localized)]) {
      const parsed = mediaSources.safeParse(source);
      if (!parsed.success) continue;
      for (const entry of Object.values(parsed.data.assets ?? {})) {
        const asset = storyboardAssetSchema.safeParse(entry);
        if (asset.success) paths.add(asset.data.path);
      }
    }
  }

  for (const path of paths) {
    const source = join(project, path);
    // Publish regular files at their declared paths only. Preflight reports
    // unavailable files in the context of the composition that needs them.
    const stat = statSync(source, { throwIfNoEntry: false });
    if (!stat?.isFile() || realpathSync.native(source) !== source) continue;
    const destination = join(publicDir, path);
    mkdirSync(dirname(destination), { recursive: true });
    copyFileSync(source, destination);
  }
  return publicDir;
}
