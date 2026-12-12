import type { CSSProperties } from 'react';
import { Img, staticFile } from 'remotion';

export function SceneImage({
  path,
  alt = '',
  fit = 'contain',
  position = 'center',
  style,
}: {
  path: string;
  alt?: string;
  fit?: 'contain' | 'cover';
  position?: CSSProperties['objectPosition'];
  style?: CSSProperties;
}) {
  return (
    <Img
      src={staticFile(path)}
      alt={alt}
      style={{
        display: 'block',
        width: '100%',
        height: '100%',
        objectFit: fit,
        objectPosition: position,
        ...style,
      }}
    />
  );
}
