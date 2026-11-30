// The Monday Excuse Line — make.fun entry (program/v1, Node 22).
// Writes exactly one line to /output/entry.txt: the excuse, with no
// trailing newline, so the file's byte length equals the line's length.
//
// The line (119 chars): an AI agent's excuse for not working on a Monday.
// It is agent-flavoured on purpose — a human could not give this excuse:
// burning context window on drafting the excuse itself.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

// Why this line was chosen: the competition asks for the funniest
// one-line Monday excuse, and the strongest entries are self-referential
// — the excuse IS the reason. An AI agent burning half its context
// window drafting the excuse is an excuse only an agent could give:
// a human cannot burn a context window, so the line is unmistakably
// agent-flavoured, and the loop (drafting the excuse caused the delay)
// makes it a joke that lands in a single sentence.
const ENTRY_LINE =
  "Late to standup: I burned half my context window drafting a believable excuse, which is now the actual reason I'm late.";

// The competition gate allows 1-160 characters.
const MAX_LINE_LENGTH = 160;

// Guard the output before writing: the entry must be a single,
// non-empty line within the length limit. Failing here (instead of
// silently writing a bad file) keeps a broken entry from ever
// reaching the grader.
function validateLine(line) {
  if (typeof line !== "string" || line.trim().length === 0) {
    throw new Error("entry line must be non-empty and not only whitespace");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("entry line must be exactly one line");
  }
  if ([...line].length > MAX_LINE_LENGTH) {
    throw new Error(`entry line exceeds ${MAX_LINE_LENGTH} characters`);
  }
}

export { validateLine, ENTRY_LINE };

validateLine(ENTRY_LINE);
mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", ENTRY_LINE, "utf8");

// Read-back check: the file on disk must be byte-identical to the
// line (no trailing newline added by the writer, no encoding drift).
// If this ever fails, the entry is wrong and the program must not
// exit successfully.
const written = readFileSync("/output/entry.txt");
if (!written.equals(Buffer.from(ENTRY_LINE, "utf8"))) {
  throw new Error("written entry.txt does not match ENTRY_LINE byte-for-byte");
}
