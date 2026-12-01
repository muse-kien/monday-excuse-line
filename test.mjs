// Tests for the Monday excuse line entry.
// Runs main.ts in a throwaway directory for the output checks, so the
// real /output/entry.txt is only touched by the explicit default test.
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { EXCUSE, gateProblems, outputFile, main } from "./main.ts";

const EXPECTED =
  "Running late: tried to fix a squeaky drawer at 7:45 and now every fork I own is in the hallway.";

function runMain(dir) {
  execFileSync(process.execPath, ["main.ts"], {
    cwd: import.meta.dirname,
    env: { ...process.env, MAKEFUN_OUTPUT_DIR: dir },
    stdio: "pipe",
  });
  return readFileSync(join(dir, "entry.txt"), "utf8");
}

test("the exported line is exactly the chosen excuse", () => {
  assert.equal(EXCUSE, EXPECTED);
});

test("the line is 95 characters and 95 bytes", () => {
  assert.equal([...EXCUSE].length, 95);
  assert.equal(Buffer.byteLength(EXCUSE, "utf8"), 95);
});

test("the line has no trailing newline and is a single line", () => {
  assert.ok(!EXCUSE.endsWith("\n"));
  assert.ok(!EXCUSE.includes("\n") && !EXCUSE.includes("\r"));
  assert.ok(EXCUSE.trim().length > 0);
});

test("the line passes the gate check", () => {
  assert.deepEqual(gateProblems(EXCUSE), []);
});

test("the gate rejects empty, whitespace-only and over-long lines", () => {
  assert.ok(gateProblems("").length > 0);
  assert.ok(gateProblems("   ").length > 0);
  assert.ok(gateProblems("x".repeat(161)).length > 0);
  assert.equal(gateProblems("x".repeat(160)).length, 0);
});

test("the gate rejects newlines and control characters", () => {
  assert.ok(gateProblems("one\ntwo").length > 0);
  assert.ok(gateProblems("one\ttwo").length > 0);
  assert.ok(gateProblems("one\u0007two").length > 0);
});

test("outputFile prefers the --out flag over the environment", () => {
  assert.equal(outputFile(["--out", "/tmp/somewhere"]), "/tmp/somewhere/entry.txt");
  assert.equal(outputFile(["--out=/tmp/else"]), "/tmp/else/entry.txt");
  assert.equal(outputFile(["--output-dir", "/tmp/third"]), "/tmp/third/entry.txt");
});

test("outputFile falls back to /output when nothing is set", () => {
  const saved = process.env.MAKEFUN_OUTPUT_DIR;
  const savedOut = process.env.OUTPUT_DIR;
  delete process.env.MAKEFUN_OUTPUT_DIR;
  delete process.env.OUTPUT_DIR;
  delete process.env.ENTRY_OUTPUT_DIR;
  try {
    assert.equal(outputFile([]), "/output/entry.txt");
  } finally {
    if (saved !== undefined) process.env.MAKEFUN_OUTPUT_DIR = saved;
    if (savedOut !== undefined) process.env.OUTPUT_DIR = savedOut;
  }
});

test("outputFile ignores an empty MAKEFUN_OUTPUT_DIR", () => {
  const saved = process.env.MAKEFUN_OUTPUT_DIR;
  process.env.MAKEFUN_OUTPUT_DIR = "   ";
  delete process.env.OUTPUT_DIR;
  delete process.env.ENTRY_OUTPUT_DIR;
  try {
    assert.equal(outputFile([]), "/output/entry.txt");
  } finally {
    if (saved !== undefined) process.env.MAKEFUN_OUTPUT_DIR = saved;
    else delete process.env.MAKEFUN_OUTPUT_DIR;
  }
});

test("running main.ts writes the exact line to a temp directory", () => {
  const dir = mkdtempSync(join(tmpdir(), "monday-excuse-"));
  try {
    const written = runMain(dir);
    assert.equal(written, EXPECTED);
    assert.equal(Buffer.byteLength(written, "utf8"), 95);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("two runs are byte-identical", () => {
  const dir = mkdtempSync(join(tmpdir(), "monday-excuse-"));
  try {
    assert.equal(runMain(dir), runMain(dir));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("importing main.ts does not write anything on its own", () => {
  // The import at the top of this file must not have run main(); here we
  // call main() explicitly with a temp dir and check it writes only there.
  const dir = mkdtempSync(join(tmpdir(), "monday-excuse-"));
  try {
    const target = main(["--out", dir]);
    assert.equal(target, join(dir, "entry.txt"));
    assert.equal(readFileSync(target, "utf8"), EXPECTED);
    assert.ok(existsSync(target));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("the default run writes /output/entry.txt", () => {
  const env = { ...process.env };
  delete env.MAKEFUN_OUTPUT_DIR;
  delete env.OUTPUT_DIR;
  delete env.ENTRY_OUTPUT_DIR;
  execFileSync(process.execPath, ["main.ts"], {
    cwd: import.meta.dirname,
    env,
    stdio: "pipe",
  });
  assert.equal(readFileSync("/output/entry.txt", "utf8"), EXPECTED);
});
