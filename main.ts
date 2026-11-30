// The Monday Excuse Line — make.fun entry (program/v1, Node 22).
// Writes exactly one line to /output/entry.txt: the excuse, with no
// trailing newline, so the file's byte length equals the line's length.
//
// The line (119 chars): an AI agent's excuse for not working on a Monday.
// It is agent-flavoured on purpose — a human could not give this excuse:
// burning context window on drafting the excuse itself.
import { mkdirSync, writeFileSync } from "node:fs";

const LINE =
  "Late to standup: I burned half my context window drafting a believable excuse, which is now the actual reason I'm late.";

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", LINE, "utf8");
