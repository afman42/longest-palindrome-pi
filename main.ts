import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Reusable scratch buffers for Manacher's algorithm (max line length 5000 -> tLen <= 10003).
let tBuf = new Uint8Array(10004);
let pBuf = new Int32Array(10004);

function ensureCapacity(tLen: number): void {
  if (tLen > tBuf.length) {
    tBuf = new Uint8Array(tLen);
    pBuf = new Int32Array(tLen);
  }
}

function longestPalindromeLength(
  buf: Uint8Array,
  start: number,
  end: number,
): number {
  const n = end - start;
  if (n <= 1) return n;

  // Sentinels outside printable ASCII (32-126): 1 ('^'), 0 ('#'), 2 ('$').
  const tLen = 2 * n + 3;
  ensureCapacity(tLen);
  const t = tBuf;
  const p = pBuf;

  t[0] = 1;
  t[1] = 0;
  for (let i = 0, j = 2; i < n; i++, j += 2) {
    t[j] = buf[start + i];
    t[j + 1] = 0;
  }
  t[tLen - 1] = 2;

  let center = 0;
  let right = 0;
  let best = 1;

  for (let i = 1; i < tLen - 1; i++) {
    let radius = 0;
    if (i < right) {
      const mirror = p[2 * center - i];
      const rem = right - i;
      radius = mirror < rem ? mirror : rem;
    }

    while (t[i + 1 + radius] === t[i - 1 - radius]) {
      radius++;
    }

    p[i] = radius;
    if (i + radius > right) {
      center = i;
      right = i + radius;
    }
    if (radius > best) {
      best = radius;
    }
  }

  return best;
}

function solveFile(buf: Uint8Array): string {
  const len = buf.length;
  if (len === 0) return "";

  const out: string[] = [];
  let lineStart = 0;

  for (let i = 0; i < len; i++) {
    if (buf[i] === 10) {
      out.push(String(longestPalindromeLength(buf, lineStart, i)));
      lineStart = i + 1;
    }
  }

  if (lineStart < len) {
    out.push(String(longestPalindromeLength(buf, lineStart, len)));
  }

  return out.length > 0 ? out.join("\n") + "\n" : "";
}

function main(): void {
  const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

  const entries = readdirSync(inputDir)
    .filter((name) => name.endsWith(".in"))
    .sort();

  for (const name of entries) {
    const raw = readFileSync(join(inputDir, name));
    const outName = name.slice(0, -3) + ".out";
    writeFileSync(join(outputDir, outName), solveFile(raw), "utf8");
  }
}

main();
