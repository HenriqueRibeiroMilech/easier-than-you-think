import type { CSSProperties, ReactNode } from 'react';
import palette from '../../brand/colors/palette.json' with { type: 'json' };

export function EvidencePanel({
  title,
  source,
  children,
  tone = 'paper',
  style,
}: {
  title: string;
  source: string;
  children: ReactNode;
  tone?: 'paper' | 'ink';
  style?: CSSProperties;
}) {
  const dark = tone === 'ink';
  return (
    <figure
      style={{
        width: '100%',
        boxSizing: 'border-box',
        margin: 0,
        padding: '42px 50px',
        color: dark ? palette.white : palette.ink,
        backgroundColor: dark ? palette.ink : palette.white,
        border: `3px solid ${dark ? palette.gray : palette.ink}`,
        borderRadius: 24,
        fontFamily: 'Inter, sans-serif',
        ...style,
      }}
    >
      <header style={{ fontWeight: 700, fontSize: 46, lineHeight: 1.1 }}>
        {title}
      </header>
      <div style={{ margin: '28px 0', position: 'relative' }}>{children}</div>
      <figcaption style={{ fontSize: 30, lineHeight: 1.25 }}>
        {source}
      </figcaption>
    </figure>
  );
}
