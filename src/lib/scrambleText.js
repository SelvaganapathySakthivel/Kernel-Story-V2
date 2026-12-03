const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%/';

/**
 * Deterministic scroll-driven scramble/decode string builder.
 * Resolves characters left-to-right as progress moves from 0 to 1.
 */
export function computeScrambledLine(targetText, progress, seedOffset = 0) {
  const clamped = Math.max(0, Math.min(1, progress));
  const length = targetText.length;
  const resolvedCount = Math.floor(clamped * length);
  const bucket = Math.floor(clamped * 36);

  let output = '';
  for (let i = 0; i < length; i += 1) {
    const ch = targetText[i];
    if (ch === ' ') {
      output += ' ';
      continue;
    }
    if (i < resolvedCount || clamped >= 0.999) {
      output += ch;
    } else {
      const hash = (i * 17 + bucket * 13 + seedOffset * 7) % GLYPHS.length;
      output += GLYPHS[hash];
    }
  }
  return output;
}
