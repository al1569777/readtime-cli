const FRONT_MATTER = /^---\r?\n[\s\S]*?\r?\n---\r?\n/;
const FENCED_BACKTICKS = /```[\s\S]*?```/g;
const FENCED_TILDES = /~~~[\s\S]*?~~~/g;
const INLINE_CODE = /`[^`\n]*`/g;
const IMAGE = /!\[([^\]]*)\]\([^)]*\)/g;
const LINK = /\[([^\]]*)\]\([^)]*\)/g;
const HTML_TAG = /<[^>]+>/g;
const WORD = /[A-Za-z0-9]+(?:['\u2019-][A-Za-z0-9]+)*/g;

export interface TextStats {
  words: number;
  characters: number;
}

export function stripFrontMatter(source: string): string {
  return source.replace(FRONT_MATTER, "");
}

export function stripCodeBlocks(source: string): string {
  return source
    .replace(FENCED_BACKTICKS, " ")
    .replace(FENCED_TILDES, " ")
    .replace(INLINE_CODE, " ");
}

export function stripImages(source: string): string {
  return source.replace(IMAGE, "$1");
}

export function stripLinks(source: string): string {
  return source.replace(LINK, "$1");
}

export function stripHtml(source: string): string {
  return source.replace(HTML_TAG, " ");
}

export function countWords(source: string): number {
  const text = stripHtml(stripLinks(stripImages(stripCodeBlocks(stripFrontMatter(source)))));
  const matches = text.match(WORD);
  return matches === null ? 0 : matches.length;
}

export function textStats(source: string): TextStats {
  return { words: countWords(source), characters: source.length };
}
