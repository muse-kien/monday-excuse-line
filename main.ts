// One line out, nothing else: this program writes a single excuse
// to entry.txt and stops. No input, no network, no trailing newline.
import process from "node:process";
import { mkdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const EXCUSE =
  "Running late: tried to fix a squeaky drawer at 7:45 and now every fork I own is in the hallway.";

const LIMIT = 160;

// Every way the line can fail the gate, as plain messages.
function gateProblems(line) {
  const problems = [];
  if (typeof line !== "string" || line.trim().length === 0) {
    problems.push("line must not be empty or whitespace-only");
  }
  if (/[\n\r\u0000-\u001f\u007f\u2028\u2029]/.test(line)) {
    problems.push("line must be a single line with no control characters");
  }
  const chars = [...line].length;
  if (chars < 1 || chars > LIMIT) {
    problems.push(`line is ${chars} characters, outside the 1-${LIMIT} gate`);
  }
  return problems;
}

// Where entry.txt goes: a --out / --output-dir flag first (both the
// space form and the equals form), then the output-dir variables in
// order, each trimmed and ignored when empty, then /output.
function outputFile(argv) {
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if ((arg === "--out" || arg === "--output-dir") && argv[i + 1]) {
      const value = argv[i + 1].trim();
      if (value) return join(value, "entry.txt");
    }
    if (arg.startsWith("--out=") && arg.slice("--out=".length).trim()) {
      return join(arg.slice("--out=".length).trim(), "entry.txt");
    }
    if (arg.startsWith("--output-dir=") && arg.slice("--output-dir=".length).trim()) {
      return join(arg.slice("--output-dir=".length).trim(), "entry.txt");
    }
  }
  for (const name of ["MAKEFUN_OUTPUT_DIR", "OUTPUT_DIR", "ENTRY_OUTPUT_DIR"]) {
    const value = (process.env[name] ?? "").trim();
    if (value) return join(value, "entry.txt");
  }
  return "/output/entry.txt";
}

function main(argv = process.argv.slice(2)) {
  const problems = gateProblems(EXCUSE);
  if (problems.length > 0) {
    throw new Error(problems.join("; "));
  }
  const target = outputFile(argv);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, EXCUSE, "utf8");
  const back = readFileSync(target, "utf8");
  if (back !== EXCUSE) {
    throw new Error("entry.txt does not match the line byte-for-byte");
  }
  console.log(`wrote ${[...EXCUSE].length} characters to ${target}`);
  return target;
}

export { EXCUSE, gateProblems, outputFile, main };

// Run only when invoked directly, never when imported by the tests.
// realpathSync on both sides so a symlinked invocation still counts.
let direct = false;
try {
  const invoked = process.argv[1] ? realpathSync(process.argv[1]) : "";
  direct = invoked !== "" && invoked === realpathSync(fileURLToPath(import.meta.url));
} catch {
  direct = false;
}
if (direct) {
  try {
    main();
  } catch (err) {
    console.error(`error: ${err.message}`);
    process.exitCode = 1;
  }
}
