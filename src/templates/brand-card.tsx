import type { ReactNode } from 'react';
import { AbsoluteFill, useVideoConfig } from 'remotion';
import palette from '../../brand/colors/palette.json' with { type: 'json' };
import { useBrandFonts } from '../components/brand-fonts.ts';

type BrandCardProps = {
  language: string;
  title: string;
  description: string;
  note: string;
  children: ReactNode;
};

export function BrandCard({
  language,
  title,
  description,
  note,
  children,
}: BrandCardProps) {
  const { width, height } = useVideoConfig();
  const portrait = height > width;
  useBrandFonts();

  return (
    <AbsoluteFill
      lang={language}
      style={{
        backgroundColor: palette.paper,
        color: palette.ink,
        display: 'grid',
        gridTemplateColumns: portrait ? '1fr' : '0.95fr 1.05fr',
        gridTemplateRows: portrait ? 'auto 850px' : '1fr',
        alignContent: 'center',
        alignItems: 'center',
        justifyItems: portrait ? 'center' : 'stretch',
        gap: portrait ? 72 : 64,
        padding: portrait ? 100 : 116,
      }}
    >
      <div style={{ textAlign: portrait ? 'center' : 'left' }}>
        <h1
          style={{
            fontFamily: 'Bangers, sans-serif',
            fontSize: portrait ? 108 : 128,
            fontWeight: 400,
            lineHeight: 0.95,
            margin: 0,
          }}
        >
          {title}
        </h1>
        <p
          style={{
            fontFamily: 'Inter, sans-serif',
            fontSize: 44,
            margin: '32px 0 22px',
          }}
        >
          {description}
        </p>
        <p
          style={{
            display: 'inline-block',
            backgroundColor: palette.primary,
            fontFamily: 'Kalam, cursive',
            fontSize: 38,
            margin: 0,
            padding: '8px 22px 0',
          }}
        >
          {note}
        </p>
      </div>
      {children}
    </AbsoluteFill>
  );
}
