import test from "node:test";
import assert from "node:assert/strict";

import { countWords, stripCodeBlocks, stripLinks } from "../src/markdown.ts";
import { formatDuration, isValidWpm, readingSeconds } from "../src/readtime.ts";
import { parseArgs } from "../src/cli.ts";

test("counts plain words", () => {
  assert.equal(countWords("one two three"), 3);
});

test("ignores fenced code blocks", () => {
  const source = "keep this\n```sh\nrm -rf build\n```\ndrop nothing";
  assert.equal(countWords(source), 4);
});

test("ignores inline code", () => {
  assert.equal(countWords("run `npm test` now"), 2);
});

test("keeps link labels and image alt text", () => {
  assert.equal(countWords("see [the guide](https://docs.test/a) and ![a chart](c.png)"), 6);
});

test("drops html tags", () => {
  assert.equal(countWords("<p>hello</p> <br/> world"), 2);
});

test("stripCodeBlocks leaves prose alone", () => {
  assert.equal(stripCodeBlocks("plain words"), "plain words");
});

test("stripLinks keeps the label", () => {
  assert.equal(stripLinks("[docs](https://docs.test)"), "docs");
});

test("reading seconds round to whole numbers", () => {
  assert.equal(readingSeconds(220, 220), 60);
  assert.equal(readingSeconds(0, 220), 0);
  assert.equal(readingSeconds(1, 3), 20);
});

test("formatDuration switches to minutes", () => {
  assert.equal(formatDuration(42), "42s");
  assert.equal(formatDuration(60), "1m");
  assert.equal(formatDuration(112), "1m 52s");
});

test("wpm bounds are enforced", () => {
  assert.equal(isValidWpm(220), true);
  assert.equal(isValidWpm(49), false);
  assert.equal(isValidWpm(1001), false);
  assert.equal(isValidWpm(220.5), false);
});

test("default wpm is 220", () => {
  assert.equal(parseArgs(["post.md"]).wpm, 220);
});

test("--wpm accepts a value", () => {
  assert.equal(parseArgs(["post.md", "--wpm", "180"]).wpm, 180);
});

test("unknown flags are rejected", () => {
  assert.throws(() => parseArgs(["--fast"]), /unknown option/);
});
