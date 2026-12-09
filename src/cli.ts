#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { basename } from "node:path";
import { pathToFileURL } from "node:url";

import { countWords } from "./markdown.ts";
import {
  DEFAULT_WPM,
  MAX_WPM,
  MIN_WPM,
  formatDuration,
  isValidWpm,
  readingSeconds,
} from "./readtime.ts";

export interface CliOptions {
  files: string[];
  wpm: number;
  json: boolean;
  help: boolean;
}

export interface FileReport {
  file: string;
  words: number;
  seconds: number;
  duration: string;
  wpm: number;
}

const USAGE = [
  "Usage: readtime <file.md> [more.md ...] [options]",
  "",
  "Options:",
  "  --wpm <number>   reading speed, whole number from 50 to 1000 (default 220)",
  "  --json           print a JSON array instead of plain lines",
  "  -h, --help       show this message",
].join("\n");

export function parseArgs(argv: string[]): CliOptions {
  const options: CliOptions = { files: [], wpm: DEFAULT_WPM, json: false, help: false };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];

    if (arg === "-h" || arg === "--help") {
      options.help = true;
      continue;
    }

    if (arg === "--json") {
      options.json = true;
      continue;
    }

    if (arg === "--wpm" || arg.startsWith("--wpm=")) {
      const raw = arg === "--wpm" ? argv[index + 1] : arg.slice("--wpm=".length);
      if (raw === undefined) {
        throw new Error("--wpm needs a number");
      }
      const wpm = Number(raw);
      if (!isValidWpm(wpm)) {
        throw new Error(`--wpm must be a whole number between ${MIN_WPM} and ${MAX_WPM}`);
      }
      options.wpm = wpm;
      if (arg === "--wpm") {
        index += 1;
      }
      continue;
    }

    if (arg.startsWith("-")) {
      throw new Error(`unknown option: ${arg}`);
    }

    options.files.push(arg);
  }

  return options;
}

export function buildReport(path: string, wpm: number): FileReport {
  const source = readFileSync(path, "utf8");
  const words = countWords(source);
  const seconds = readingSeconds(words, wpm);
  return { file: basename(path), words, seconds, duration: formatDuration(seconds), wpm };
}

export function renderPlain(reports: FileReport[]): string {
  return reports
    .map((report) => `${report.file}: ${report.words} words, ${report.duration} at ${report.wpm} wpm`)
    .join("\n");
}

export function main(argv: string[]): number {
  let options: CliOptions;
  try {
    options = parseArgs(argv);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`error: ${message}`);
    console.error(USAGE);
    return 2;
  }

  if (options.help) {
    console.log(USAGE);
    return 0;
  }

  if (options.files.length === 0) {
    console.error("error: no Markdown files given");
    console.error(USAGE);
    return 2;
  }

  const reports: FileReport[] = [];
  for (const file of options.files) {
    try {
      reports.push(buildReport(file, options.wpm));
    } catch {
      console.error(`error: cannot read ${file}`);
      return 1;
    }
  }

  if (options.json) {
    const rows = reports.map(({ file, words, seconds, duration }) => ({ file, words, seconds, duration }));
    console.log(JSON.stringify(rows, null, 2));
  } else {
    console.log(renderPlain(reports));
  }

  return 0;
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = main(process.argv.slice(2));
}
