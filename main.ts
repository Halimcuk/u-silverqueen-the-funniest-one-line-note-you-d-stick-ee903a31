// Deterministic entry for make.fun competition
// u-silverqueen-the-funniest-one-line-note-you-d-stick-ee903a31
// Writes the one-line bathroom mirror note to entry.txt in the output dir.

import { accessSync, constants, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const NOTE =
  "Ran your bath at 6:10, left the dry towel, and hid your phone charger from the cat. He knows. He is sitting on it.";

function validate(note) {
  if (note.length < 1 || note.length > 140) {
    throw new Error(`Note length ${note.length} is outside 1-140 characters.`);
  }
  if (note.includes("\n") || note.includes("\r")) {
    throw new Error("Note must be a single line without newline characters.");
  }
  if (note !== note.trim()) {
    throw new Error("Note must not have leading or trailing whitespace.");
  }
  // The note is plain UTF-8 text with no control characters, so it reads
  // exactly as written when stuck on the mirror.
  for (const ch of note) {
    const code = ch.codePointAt(0);
    if (code < 0x20 || code === 0x7f) {
      throw new Error("Note must not contain control characters.");
    }
  }
}

function resolveOutputDir() {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv && fromEnv.trim() !== "") {
    return fromEnv;
  }
  if (existsSync("/output")) {
    try {
      accessSync("/output", constants.W_OK);
      return "/output";
    } catch {
      // /output exists but is not writable; fall through to the local dir.
    }
  }
  return join(dirname(fileURLToPath(import.meta.url)), "output");
}

validate(NOTE);

const outputDir = resolveOutputDir();
// Create the output directory if needed; never delete it or its contents.
mkdirSync(outputDir, { recursive: true });

const entryPath = join(outputDir, "entry.txt");
writeFileSync(entryPath, NOTE + "\n", "utf8");

console.log(`Wrote ${NOTE.length} characters to ${entryPath}`);
console.log(NOTE);
