# readtime-cli

Small command line tool that estimates reading time for Markdown files. Give it a
words-per-minute rate and it prints how long each document takes.

## Quick start

```sh
node --experimental-strip-types src/cli.ts post.md --wpm 220
```

```
post.md: 412 words, 1m 52s at 220 wpm
```

Several files, JSON output:

```sh
node --experimental-strip-types src/cli.ts docs/intro.md docs/guide.md --wpm 180 --json
```

```json
[
  {
    "file": "intro.md",
    "words": 180,
    "seconds": 60,
    "duration": "1m"
  }
]
```

## How it works

1. Front matter, fenced code blocks and inline code are removed first, because
   nobody reads source snippets at prose speed.
2. Image markup is replaced by its alt text and links by their label, so the
   visible words still count.
3. The remaining words are counted with a small token regex, divided by the
   chosen wpm and rounded to whole seconds.

## Options

| Flag | Default | Meaning |
| --- | --- | --- |
| `--wpm <n>` | `220` | Reading speed, whole number from 50 to 1000 |
| `--json` | off | Emit a JSON array instead of plain lines |
| `-h`, `--help` | off | Print usage |

Exit codes: `0` success, `1` a file could not be read, `2` bad arguments.

## Project layout

```
src/cli.ts       argument parsing and output
src/markdown.ts  text cleaning and word counting
src/readtime.ts  wpm validation and duration formatting
tests/           node:test suites
```

## Development

```sh
git clone https://github.com/al1569777/readtime-cli.git
cd readtime-cli
npm test
```

Tests use the built-in `node --test` runner, so there is nothing to install
beyond Node 22.

## Limitations

The counter is language agnostic only in the loosest sense: it splits on Latin
word boundaries, so CJK text is undercounted. Headings and tables count as prose.
