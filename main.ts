// Out of Yellow — entry for the make.fun competition "The Printer Apology".
// One-line apology note from an office printer, max 120 characters.
// Deterministic: writes the entry line to $MAKEFUN_OUTPUT_DIR/entry.txt,
// reads it back, verifies it, and prints the sha256.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";

const MAX_CHARS = 120;

function entryLine(): string {
  return "Sorry I can't print black-and-white: I'm out of yellow. You feed me cheap paper and swear — colour is how I cope.";
}

function validate(line: string): void {
  if (line.length === 0) {
    throw new Error("entry line must not be empty");
  }
  if (line.length > MAX_CHARS) {
    throw new Error(`entry line is ${line.length} characters, max is ${MAX_CHARS}`);
  }
  if (line.includes("\n") || line.includes("\r") || line.includes("\t")) {
    throw new Error("entry line must be a single line with no newline or tab characters");
  }
  if (line !== line.trim()) {
    throw new Error("entry line must not have leading or trailing whitespace");
  }
  // Character limit is counted in code points so a multi-byte dash counts once.
  const codePoints = [...line].length;
  if (codePoints > MAX_CHARS) {
    throw new Error(`entry line is ${codePoints} code points, max is ${MAX_CHARS}`);
  }
}

function main(): void {
  const line = entryLine();
  validate(line);

  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");

  // No trailing newline: the file holds exactly the one line.
  writeFileSync(outPath, line, "utf8");

  const readBack = readFileSync(outPath, "utf8");
  if (readBack !== line) {
    throw new Error("read-back verification failed: file content differs from entry line");
  }

  const sha256 = createHash("sha256").update(readBack, "utf8").digest("hex");
  console.log(`entry: ${line}`);
  console.log(`chars: ${line.length}`);
  console.log(`sha256: ${sha256}`);
}

main();
