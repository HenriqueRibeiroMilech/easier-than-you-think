import { Config } from '@remotion/cli/config';
import { preparePublicMedia } from './scripts/storyboard/public-media.ts';

Config.setEntryPoint('./src/index.ts');
Config.setPublicDir(preparePublicMedia(process.cwd()));
