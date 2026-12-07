import type { MathQuestion } from '../types/models';

function parseNumericOrFraction(raw: string): number | null {
  const cleaned = raw
    .trim()
    .replace(/^[a-zA-Z]\s*=\s*/i, '')
    .replace(/,/g, '')
    .replace(/−/g, '-')
    .replace(/%$/, '')
    .replace(/^\$/, '')
    .trim();

  if (!cleaned) return null;

  // Mixed number: e.g. "1 1/2"
  const mixedMatch = cleaned.match(/^(-?\d+)\s+(\d+)\/(\d+)$/);
  if (mixedMatch) {
    const whole = Number(mixedMatch[1]);
    const num = Number(mixedMatch[2]);
    const den = Number(mixedMatch[3]);
    if (den === 0) return null;
    const sign = whole < 0 ? -1 : 1;
    return whole + sign * (num / den);
  }

  // Simple fraction: e.g. "3/4"
  const fracMatch = cleaned.match(/^(-?\d+(?:\.\d+)?)\s*\/\s*(-?\d+(?:\.\d+)?)$/);
  if (fracMatch) {
    const num = Number(fracMatch[1]);
    const den = Number(fracMatch[2]);
    if (den === 0) return null;
    return num / den;
  }

  const num = Number(cleaned);
  return Number.isFinite(num) ? num : null;
}

function normalizeCoord(raw: string): [number, number] | null {
  const stripped = raw.replace(/[()\s]/g, '').replace(/−/g, '-');
  const parts = stripped.split(',');
  if (parts.length !== 2) return null;
  const x = parseNumericOrFraction(parts[0]);
  const y = parseNumericOrFraction(parts[1]);
  if (x === null || y === null) return null;
  return [x, y];
}

function normalizeInequality(raw: string): string | null {
  const cleaned = raw
    .replace(/\s+/g, '')
    .replace(/≤/g, '<=')
    .replace(/≥/g, '>=')
    .replace(/−/g, '-')
    .toLowerCase();

  // Direct form: var op val (e.g. x<=-2)
  let m = cleaned.match(/^([a-z])(<=|>=|<|>)(-?\d+(?:\.\d+)?)$/);
  if (m) {
    return `${m[1]}${m[2]}${Number(m[3])}`;
  }

  // Reversed form: val op var (e.g. -2>=x -> x<=-2)
  m = cleaned.match(/^(-?\d+(?:\.\d+)?)(<=|>=|<|>)([a-z])$/);
  if (m) {
    const flip: Record<string, string> = {
      '<=': '>=',
      '>=': '<=',
      '<': '>',
      '>': '<',
    };
    return `${m[3]}${flip[m[2]]}${Number(m[1])}`;
  }
  return null;
}

export function checkSingleAnswer(submittedRaw: string, expectedRaw: string): boolean {
  const sub = submittedRaw.trim();
  const exp = expectedRaw.trim();
  if (!sub) return false;
  if (sub.toLowerCase() === exp.toLowerCase()) return true;

  const coordSub = normalizeCoord(sub);
  const coordExp = normalizeCoord(exp);
  if (coordSub && coordExp) {
    return Math.abs(coordSub[0] - coordExp[0]) < 1e-4 && Math.abs(coordSub[1] - coordExp[1]) < 1e-4;
  }

  const ineqSub = normalizeInequality(sub);
  const ineqExp = normalizeInequality(exp);
  if (ineqSub && ineqExp) {
    return ineqSub === ineqExp;
  }

  const numSub = parseNumericOrFraction(sub);
  const numExp = parseNumericOrFraction(exp);
  if (numSub !== null && numExp !== null) {
    return Math.abs(numSub - numExp) < 1e-3;
  }

  const normText = (s: string) => s.toLowerCase().replace(/−/g, '-').replace(/\s+/g, ' ').trim();
  return normText(sub) === normText(exp);
}

export function checkQuestionAnswer(
  question: MathQuestion,
  primary: string,
  secondary?: string
): boolean {
  const firstOk = checkSingleAnswer(primary, question.correctAnswer);
  if (question.kind === 'MULTI_PART' && question.secondaryCorrectAnswer) {
    return firstOk && checkSingleAnswer(secondary || '', question.secondaryCorrectAnswer);
  }
  return firstOk;
}
