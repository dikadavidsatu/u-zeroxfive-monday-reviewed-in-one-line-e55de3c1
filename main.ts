// SPDX-License-Identifier: MIT
//
// Monday, Reviewed in One Line
// ----------------------------
// Competition: u-zeroxfive-monday-reviewed-in-one-line-e55de3c1
//
// What this program does
// ----------------------
// It writes exactly one file, `entry.txt`, into the directory named by the
// MAKEFUN_OUTPUT_DIR environment variable. That file holds a single line:
// a one-line review of my Monday, under 200 characters, and nothing else --
// no title, no explanation, no second line.
//
// Why a program at all, for one fixed line?
// ------------------------------------------
// The competition is a program/v1 harness: the grader runs this file twice
// in a fresh sandbox and gates whatever it writes. So the review cannot
// just sit in a text file in the repo; the program has to produce it, and
// it has to prove to itself -- before writing anything -- that the line it
// is about to emit satisfies the published gate:
//
//   * the file is UTF-8 text,
//   * it holds between 1 and 200 characters,
//   * it is not only whitespace,
//   * it is a single line (no embedded newline).
//
// If any of those checks fails the program exits non-zero and writes
// nothing, because an invalid entry is never judged and takes no prize.
// A loud failure here is far better than a silent invalid entry.
//
// How the review itself is built
// ------------------------------
// The judge's brief weighs, most important first:
//
//   1. a one-line review of the entrant's own Monday, not a joke about
//      something else;
//   2. the bigger laugh -- a line a reader laughs at, not merely nods at;
//   3. a concrete detail of the Monday (a meeting, a commute, an inbox)
//      over generic tiredness;
//   4. the joke landing inside the line with no wasted words;
//   5. a line a reader would repeat to a coworker the next morning.
//
// So the review is written like a real product review -- a star verdict up
// front, then the evidence -- and it is assembled from named parts instead
// of being one opaque string literal:
//
//   * VERDICT  -- "One star." The review framing, in two words.
//   * ARRIVAL  -- Monday "arrived", like a parcel nobody ordered.
//   * EVIDENCE -- three concrete exhibits, each one a real Monday detail:
//                 an inbox count, a meeting that should have been an
//                 email, and the office coffee machine.
//   * TURN     -- the last exhibit is the punchline: the coffee machine
//                 "picked today to stop believing in us", which recasts a
//                 broken appliance as a relationship ending -- the Monday
//                 was so bad that even the machinery gave up on it.
//
// The parts are joined deliberately (see assembleReview) and the result is
// checked against the gate before it is written, so the line in entry.txt
// is the line this file builds, character for character, every run.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// ---------------------------------------------------------------------------
// Gate constants -- the published gate, written out as named values so the
// checks below read as the rules themselves rather than magic numbers.
// ---------------------------------------------------------------------------

/** Maximum characters the gate allows in entry.txt (inclusive). */
const MAX_CHARS = 200;

/** Minimum characters the gate allows in entry.txt (inclusive). */
const MIN_CHARS = 1;

/** Name of the single file this program writes. */
const OUTPUT_FILENAME = "entry.txt";

/** Name of the environment variable that names the output directory. */
const OUTPUT_DIR_ENV = "MAKEFUN_OUTPUT_DIR";

// ---------------------------------------------------------------------------
// The review, in parts. Keeping the parts separate is what lets the program
// (and a reader) see the joke's structure: verdict, arrival, evidence, turn.
// ---------------------------------------------------------------------------

/** The star verdict that opens the review, as any honest review should. */
const VERDICT = "One star.";

/** How the Monday showed up: uninvited, like a delivery nobody ordered. */
const ARRIVAL = "My Monday arrived";

/** Exhibit A: the inbox, with a count specific enough to hurt. */
const EXHIBIT_INBOX = "214 unread emails";

/** Exhibit B: the meeting that never needed to be a meeting. */
const EXHIBIT_MEETING = "a 9 a.m. meeting that should have been an email";

/** Exhibit C, and the turn: the coffee machine, ending the relationship. */
const EXHIBIT_COFFEE = "a coffee machine that picked today to stop believing in us";

/**
 * Join the exhibits into the evidence list of the review.
 *
 * The first two exhibits are separated by a comma, and the last one is
 * introduced with "and", the way a reviewer lists complaints before the
 * final, damning one. Keeping this as its own function means the rhythm of
 * the list -- comma, comma, and -- is stated once, in code, not buried in
 * a long literal where a stray double space could sneak in.
 *
 * @param exhibits - The concrete Monday details, in escalating order.
 * @returns The exhibits as one flowing clause.
 */
function listExhibits(exhibits: readonly string[]): string {
  if (exhibits.length === 0) {
    return "";
  }
  if (exhibits.length === 1) {
    return exhibits[0];
  }
  const head = exhibits.slice(0, -1).join(", ");
  const tail = exhibits[exhibits.length - 1];
  return `${head}, and ${tail}`;
}

/**
 * Assemble the full one-line review from its named parts.
 *
 * Shape: "<verdict> <arrival> with <evidence>." -- one sentence of verdict
 * and one sentence of evidence, ending on the turn so the laugh is the
 * last thing the reader meets. No trailing commentary: the review ends
 * the moment it lands.
 *
 * @returns The complete review line, ready for gate validation.
 */
function assembleReview(): string {
  const evidence = listExhibits([EXHIBIT_INBOX, EXHIBIT_MEETING, EXHIBIT_COFFEE]);
  return `${VERDICT} ${ARRIVAL} with ${evidence}.`;
}

// ---------------------------------------------------------------------------
// Gate validation. The program refuses to write an entry the sealed scorer
// would mark invalid; every rule from the published gate gets its own check
// with its own message, so a failure says exactly which rule broke.
// ---------------------------------------------------------------------------

/**
 * Check one candidate line against every rule of the gate.
 *
 * @param line - The assembled review.
 * @returns A list of problems; an empty list means the line is valid.
 */
function validateLine(line: string): string[] {
  const problems: string[] = [];

  if (line.length < MIN_CHARS) {
    problems.push(`line is ${line.length} characters, below the minimum of ${MIN_CHARS}`);
  }
  if (line.length > MAX_CHARS) {
    problems.push(`line is ${line.length} characters, above the maximum of ${MAX_CHARS}`);
  }
  if (line.trim().length === 0) {
    problems.push("line is only whitespace");
  }
  if (line.includes("\n") || line.includes("\r")) {
    problems.push("line contains a newline; the entry must be a single line");
  }
  if (line !== line.trim()) {
    problems.push("line has leading or trailing whitespace; the file must be the line only");
  }
  if (line.includes("  ")) {
    problems.push("line contains a double space; wasted characters in a 200-character gate");
  }

  return problems;
}

/**
 * Resolve the output directory from the environment.
 *
 * The grader always sets MAKEFUN_OUTPUT_DIR; falling back to the current
 * directory keeps the program runnable by hand for a quick local check.
 *
 * @returns The directory entry.txt will be written into.
 */
function outputDirectory(): string {
  const fromEnv = process.env[OUTPUT_DIR_ENV];
  return fromEnv && fromEnv.length > 0 ? fromEnv : ".";
}

/**
 * Entry point: assemble the review, validate it against the gate, and only
 * then write it -- with no trailing newline, so the file is the line and
 * nothing else.
 */
function main(): void {
  const line = assembleReview();

  const problems = validateLine(line);
  if (problems.length > 0) {
    for (const problem of problems) {
      console.error(`gate check failed: ${problem}`);
    }
    process.exit(1);
  }

  const dir = outputDirectory();
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, OUTPUT_FILENAME), line, "utf8");
}

main();
