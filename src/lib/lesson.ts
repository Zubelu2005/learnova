// Small helpers for showing a topic's lesson.

import type { PackVideo } from '@/content';

// 75 -> "1:15"
export function clock(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

// 45 -> "45 sec", 760 -> "13 min"
export function howLong(seconds: number): string {
  return seconds < 60 ? `${Math.round(seconds)} sec` : `${Math.round(seconds / 60)} min`;
}

// A video bundled with the app plays without data; a linked one is streamed.
export function isOnPhone(video: PackVideo): boolean {
  return !video.youtube && typeof video.file === 'number';
}

// The 11-character code that names a YouTube video, taken from any of the
// usual links (youtu.be/CODE, youtube.com/watch?v=CODE, /embed/CODE,
// /shorts/CODE, /live/CODE) or from the code on its own. Anything else in
// the link, such as the "si" share tag, is dropped.
export function youtubeId(video: PackVideo): string | null {
  const link = video.youtube?.trim();
  if (!link) return null;
  if (/^[\w-]{11}$/.test(link)) return link;
  const found = /(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/|\/live\/)([\w-]{11})(?![\w-])/.exec(link);
  return found ? found[1] : null;
}

export function megabytes(bytes: number): string {
  const mb = bytes / (1024 * 1024);
  return mb < 10 ? `${Math.max(0.1, Math.round(mb * 10) / 10)} MB` : `${Math.round(mb)} MB`;
}

// One line on what watching costs: "On this phone, no data needed" or
// "Needs data, about 9 MB".
export function dataLine(video: PackVideo): string {
  if (video.youtube) return 'On YouTube, needs data';
  if (isOnPhone(video)) return 'On this phone, no data needed';
  return video.sizeBytes ? `Needs data, about ${megabytes(video.sizeBytes)}` : 'Needs data';
}

// "13 min · on YouTube, needs data". The length is left out when it isn't known.
export function videoSummary(video: PackVideo): string {
  const cost = dataLine(video);
  return video.durationSec ? `${howLong(video.durationSec)} · ${cost.charAt(0).toLowerCase()}${cost.slice(1)}` : cost;
}
