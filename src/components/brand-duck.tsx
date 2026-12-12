import type { CSSProperties } from 'react';
import { brandDuckImage } from './brand-media.ts';
import { SceneImage } from './scene-image.tsx';

export function BrandDuck({ style }: { style?: CSSProperties }) {
  return <SceneImage path={brandDuckImage} style={style} />;
}
