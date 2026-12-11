import type { MediaMetadata } from './catalog.ts';

export type AudioSelection = {
  index: number;
  videoStartSeconds: number | null;
};

export function selectAudio(
  media: MediaMetadata,
  videoStartSeconds: number | null,
  index?: number,
): AudioSelection | null {
  const track =
    index === undefined
      ? (media.audioTracks.find((track) => track.default) ??
        media.audioTracks[0])
      : media.audioTracks.find((track) => track.index === index);
  if (!track && index !== undefined)
    throw new Error(`A faixa ${index} não é uma faixa de áudio deste vídeo.`);
  return track ? { index: track.index, videoStartSeconds } : null;
}

export function audioAlignment({ videoStartSeconds }: AudioSelection): string {
  return `asetpts=PTS-(${videoStartSeconds ?? 0})/TB,aresample=16000:async=1:first_pts=0`;
}
