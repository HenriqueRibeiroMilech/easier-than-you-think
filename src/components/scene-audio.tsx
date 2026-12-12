import { Html5Audio, Sequence, staticFile } from 'remotion';

export function SceneAudio({
  path,
  name,
  from = 0,
  durationInFrames,
  trimBefore,
  volume,
}: {
  path: string;
  name: string;
  from?: number;
  durationInFrames: number;
  trimBefore?: number;
  volume?: number;
}) {
  return (
    <Sequence
      name={name}
      from={from}
      durationInFrames={durationInFrames}
      layout="none"
    >
      <Html5Audio
        src={staticFile(path)}
        trimBefore={trimBefore}
        volume={volume}
      />
    </Sequence>
  );
}
