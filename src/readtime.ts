export const DEFAULT_WPM = 220;
export const MIN_WPM = 50;
export const MAX_WPM = 1000;

export function isValidWpm(value: number): boolean {
  return Number.isInteger(value) && value >= MIN_WPM && value <= MAX_WPM;
}

export function readingSeconds(words: number, wpm: number): number {
  if (!Number.isFinite(wpm) || wpm <= 0) {
    throw new RangeError("wpm must be a positive number");
  }
  if (words < 0) {
    throw new RangeError("word count cannot be negative");
  }
  return Math.round((words / wpm) * 60);
}

export function formatDuration(seconds: number): string {
  if (seconds < 60) {
    return `${seconds}s`;
  }
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return rest === 0 ? `${minutes}m` : `${minutes}m ${rest}s`;
}
