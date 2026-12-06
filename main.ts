// One Line, 2027 — a single bold prediction for the year ahead.
// Writes exactly one sentence, plus one trailing newline, to entry.txt.

import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

// The entry itself: one sentence, no hedging, a number with a spine.
const SENTENCE =
  "Bitcoin bottoms at $42,000 in December 2026, then smashes through $250,000 in 2027 while every expert who declared it dead scrambles to buy back at triple the price.";

const MAX_TOTAL_CHARS = 200;
const FALLBACK_OUTPUT_DIR = "/output";

// A bold prediction cannot hedge: any of these words would soften the
// claim into a guess, so the validator rejects them outright.
const HEDGING_WORDS = [
  "maybe",
  "perhaps",
  "possibly",
  "probably",
  "might",
  "could",
  "likely",
  "unlikely",
  "hopefully",
  "arguably",
] as const;

function resolveOutputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (typeof fromEnv === "string" && fromEnv.trim().length > 0) {
    return fromEnv.trim();
  }
  return FALLBACK_OUTPUT_DIR;
}

function validateSentence(sentence: string): string {
  const trimmed = sentence.trim();
  if (trimmed.length === 0) {
    throw new Error("Sentence must not be blank.");
  }
  if (trimmed !== sentence) {
    throw new Error("Sentence must not carry leading or trailing spaces.");
  }
  // The file holds the sentence plus exactly one trailing newline,
  // and that whole payload must fit inside the limit.
  const totalChars = sentence.length + 1;
  if (totalChars < 1 || totalChars > MAX_TOTAL_CHARS) {
    throw new Error(
      `Payload must be 1-${MAX_TOTAL_CHARS} characters, got ${totalChars}.`,
    );
  }
  const sentenceEndings = sentence.match(/[.!?]/g) ?? [];
  if (sentenceEndings.length !== 1 || !sentence.endsWith(".")) {
    throw new Error("Entry must be exactly one sentence ending in a period.");
  }
  if (/[\r\n]/.test(sentence)) {
    throw new Error("Entry must fit on a single line with no line breaks.");
  }
  const words = sentence.toLowerCase().match(/[a-z]+/g) ?? [];
  const hedgingWord = HEDGING_WORDS.find((word) => words.includes(word));
  if (hedgingWord !== undefined) {
    throw new Error(
      `Entry must not hedge: found "${hedgingWord}", state the prediction plainly.`,
    );
  }
  return sentence;
}

async function main(): Promise<void> {
  const sentence = validateSentence(SENTENCE);
  const outputDir = resolveOutputDir();
  await mkdir(outputDir, { recursive: true });
  const targetPath = join(outputDir, "entry.txt");
  await writeFile(targetPath, `${sentence}\n`, "utf8");
  console.log(`Wrote ${sentence.length + 1} characters to ${targetPath}`);
}

await main();
