import type { CSSProperties, ReactNode } from 'react';
import palette from '../../../brand/colors/palette.json' with { type: 'json' };
import type { CharacterPath, CharacterView } from './types.ts';
import { characterViews } from './views/index.ts';

export const characterWidth = 450;
export const characterHeight = 620;

export type CharacterSvgProps = {
  view: CharacterView;
  style?: CSSProperties;
  label?: string;
};

export function CharacterSvg({
  view,
  style,
  label,
  children,
}: CharacterSvgProps & { children: ReactNode }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${characterWidth} ${characterHeight}`}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      data-character-view={view}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={style}
    >
      {children}
    </svg>
  );
}

export function CharacterPaths({ paths }: { paths: readonly CharacterPath[] }) {
  return paths.map(({ d, fill, strokeWidth }) => (
    <path
      key={d}
      d={d}
      fill={fill ? palette[fill] : 'none'}
      stroke={strokeWidth ? palette.ink : undefined}
      strokeWidth={strokeWidth}
    />
  ));
}

export function DuckCharacter(props: CharacterSvgProps) {
  return (
    <CharacterSvg {...props}>
      {characterViews[props.view].map(({ name, pivot, paths }) => (
        <g key={name} data-part={name} data-pivot={pivot?.join(' ')}>
          <CharacterPaths paths={paths} />
        </g>
      ))}
    </CharacterSvg>
  );
}
