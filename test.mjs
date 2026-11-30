// Tests for the Monday Excuse Line entry.
// Runs main.ts, then checks /output/entry.txt against the competition gate:
// UTF-8 text, 1-160 characters, not only whitespace, exactly one line,
// no trailing newline, and byte-identical to the expected line.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { validateLine, ENTRY_LINE } from "./main.ts";

const EXPECTED =
  "Late to standup: I burned half my context window drafting a believable excuse, which is now the actual reason I'm late.";

const failures = [];
function check(name, fn) {
  try {
    fn();
    console.log(`ok - ${name}`);
  } catch (err) {
    failures.push(name);
    console.error(`FAIL - ${name}: ${err.message}`);
  }
}

// Run the entry program exactly as the grader does.
execFileSync(process.execPath, ["main.ts"], { stdio: "inherit" });

const buf = readFileSync("/output/entry.txt");
const text = buf.toString("utf8");

check("output is valid UTF-8 (round-trips byte-identically)", () => {
  assert.equal(Buffer.from(text, "utf8").length, buf.length);
});

check("output equals the expected line exactly", () => {
  assert.equal(text, EXPECTED);
});

check("line is 1-160 characters", () => {
  assert.ok(text.length >= 1 && text.length <= 160, `length is ${text.length}`);
});

check("line is not only whitespace", () => {
  assert.ok(text.trim().length > 0);
});

check("no trailing newline: file length equals line length", () => {
  assert.ok(!text.endsWith("\n"), "ends with a newline");
  assert.equal(buf.length, Buffer.byteLength(EXPECTED, "utf8"));
});

check("exactly one line (no embedded newlines)", () => {
  assert.ok(!text.includes("\n") && !text.includes("\r"));
});

check("exact char count is 119", () => {
  assert.equal([...text].length, 119);
});

check("output file bytes equal the expected line bytes exactly", () => {
  assert.ok(buf.equals(Buffer.from(EXPECTED, "utf8")));
  assert.equal(buf.length, Buffer.byteLength(EXPECTED, "utf8"));
});

check("exported ENTRY_LINE is the expected line", () => {
  assert.equal(ENTRY_LINE, EXPECTED);
});

check("validation rejects an empty line", () => {
  assert.throws(() => validateLine(""), /non-empty/);
});

check("validation rejects a whitespace-only line", () => {
  assert.throws(() => validateLine("   \t  "), /non-empty/);
});

check("validation rejects a multi-line line", () => {
  assert.throws(() => validateLine("first\nsecond"), /one line/);
});

check("validation rejects a line over 160 characters", () => {
  assert.throws(() => validateLine("x".repeat(161)), /exceeds 160/);
});

check("validation accepts the real entry line", () => {
  assert.doesNotThrow(() => validateLine(ENTRY_LINE));
});

console.log(`\nline: ${JSON.stringify(text)}`);
console.log(`chars: ${[...text].length}, bytes: ${buf.length}`);

if (failures.length > 0) {
  console.error(`\n${failures.length} test(s) failed`);
  process.exit(1);
}
console.log("\nAll tests passed.");
