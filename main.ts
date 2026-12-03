// One Line Only: Your Cat's Honest Review of You.
// One line: the honest review the cat would give its human.
// Writes the line to ${MAKEFUN_OUTPUT_DIR}/entry.txt (default /output),
// with no trailing newline, so the file is exactly the line: 104 chars.
// Deterministic, no network, no secrets, reads nothing outside this repo.
import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "He works from home now, so I supervise eight hours a day, unpaid, from the exact centre of his keyboard.";

// Gate for this bounty (one-line text entry): /output/entry.txt must be
// UTF-8 text of at most 120 characters, not only whitespace, a single
// line. Keep it ASCII-only so bytes equal characters (helps the size
// tie-break) and fail loudly instead of producing a bad entry.
function validateEntry(text: string): void {
  if (text.length < 1 || text.length > 120) {
    throw new Error(
      `Entry must be 1-120 characters, got ${text.length}`,
    );
  }
  if (text.trim() === "") {
    throw new Error("Entry must not be only whitespace");
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("Entry must be a single line");
  }
  if (!/^[\x00-\x7F]*$/.test(text)) {
    throw new Error("Entry must be ASCII-only so bytes equal characters");
  }
  if (text !== text.trim()) {
    throw new Error("Entry must not start or end with whitespace");
  }
  if (!text.endsWith(".")) {
    throw new Error("Entry must end with a period");
  }
  // Originality guard: the brief bans the can-opener / empty-bowl
  // material, and the field is saturated with star-rated checklists of
  // food-late + locked-doors + warm-laptop + 3am-zoomies (checked
  // against all 339 listed submission titles on 2026-12-03). This
  // entry must be a fresh voice, not another star rating or checklist:
  // refuse the banned clichés, any star rating, and any line that
  // recites the checklist — and require the one concrete detail the
  // brief asks for, the laptop-as-bed, framed here as supervision.
  const lower = text.toLowerCase();
  for (const c of ["can opener", "empty bowl", "can-opener"]) {
    if (lower.includes(c)) {
      throw new Error(`Entry uses a banned cliché: ${c}`);
    }
  }
  if (/^\d+ stars?/i.test(text) || /\bstars?\b/i.test(text)) {
    throw new Error("Entry must not be another star-rating review");
  }
  if (lower.includes("3am") || lower.includes("3 a.m.")) {
    throw new Error("Entry must not recite the 3am-zoomies checklist");
  }
  if (!/keyboard|laptop/i.test(text)) {
    throw new Error("Entry must name the laptop/keyboard it sits on");
  }
}

validateEntry(ENTRY);

const outDir =
  process.env.MAKEFUN_OUTPUT_DIR ?? process.env.OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
// Atomic write: write a temp file in the same directory, then rename,
// so a reader never sees a half-written entry.
const tmpPath = join(outDir, ".entry.txt.tmp");
writeFileSync(tmpPath, ENTRY, "utf8");
const outPath = join(outDir, "entry.txt");
renameSync(tmpPath, outPath);
// Byte-level read-back verification: the file on disk must be exactly
// the entry's UTF-8 bytes — same length, same bytes, no trailing newline.
const onDisk = readFileSync(outPath);
const expected = Buffer.from(ENTRY, "utf8");
if (!onDisk.equals(expected)) {
  throw new Error(
    `Read-back mismatch: disk has ${onDisk.length} bytes, expected ${expected.length}`,
  );
}
if (onDisk[onDisk.length - 1] === 0x0a) {
  throw new Error("entry.txt must not end with a trailing newline");
}
