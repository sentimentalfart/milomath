import type { MathQuestion } from '../types/models';

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function rebuildQuestion(
  base: MathQuestion,
  idSuffix: string,
  prompt: string,
  correct: string,
  distractors: string[],
  steps: string[]
): MathQuestion {
  const unique = Array.from(new Set([correct, ...distractors]));
  let bump = 1;
  while (unique.length < 4 && base.choices.length > 0) {
    const asNum = Number(correct);
    const cand = Number.isFinite(asNum) ? String(asNum + bump * 4) : `${correct} (${bump})`;
    if (!unique.includes(cand)) unique.push(cand);
    bump++;
  }

  return {
    ...base,
    id: `${base.id}${idSuffix}`,
    prompt,
    correctAnswer: correct,
    choices: base.choices.length > 0 ? shuffle(unique.slice(0, 4)) : [],
    stepByStepExplanation: steps,
  };
}

function mutateQuestion(q: MathQuestion, idx: number): MathQuestion {
  const idSuffix = `_dyn_${Math.floor(10000 + Math.random() * 89999)}_${idx}`;
  const lower = q.prompt.toLowerCase();

  if (q.kind === 'MULTI_PART') {
    return {
      ...q,
      id: `${q.id}${idSuffix}`,
      choices: shuffle(q.choices),
      secondaryChoices: shuffle(q.secondaryChoices),
    };
  }

  // Pattern 1: Two-step or one-step equation Solve for x: ax ± b = c
  const eqMatch = q.prompt.match(/solve[^:]*:\s*(\d+)x\s*([+-])\s*(\d+)\s*=\s*(-?\d+)/i);
  if (eqMatch) {
    const a = randInt(2, 7);
    const x = randInt(2, 11);
    const sign = eqMatch[2];
    const b = randInt(2, 16);
    const rhs = sign === '+' ? a * x + b : a * x - b;
    const opWord = sign === '+' ? `Subtract ${b} from` : `Add ${b} to`;
    return rebuildQuestion(
      q,
      idSuffix,
      `Solve for x: ${a}x ${sign} ${b} = ${rhs}`,
      String(x),
      [String(x + 2), String(Math.max(1, Math.round(rhs / a))), String(Math.max(1, x - 1))],
      [
        `Start with ${a}x ${sign} ${b} = ${rhs}.`,
        `${opWord} both sides to get ${a}x = ${a * x}.`,
        `Divide both sides by ${a}: x = ${a * x} ÷ ${a}.`,
        `Solution: x = ${x}.`,
      ]
    );
  }

  // Pattern 2: Slope between two points
  if (lower.includes('slope') && (lower.includes('(') || lower.includes('y ='))) {
    const m = pick([-4, -3, -2, 2, 3, 4, 5]);
    const x1 = randInt(1, 5);
    const y1 = randInt(1, 9);
    const dx = randInt(2, 5);
    const x2 = x1 + dx;
    const y2 = y1 + m * dx;
    return rebuildQuestion(
      q,
      idSuffix,
      `Find the slope of the line passing through (${x1}, ${y1}) and (${x2}, ${y2}).`,
      String(m),
      [String(-m), String(m + 1), `${dx}/${m * dx}`],
      [
        'Use the slope formula m = (y₂ − y₁) / (x₂ − x₁).',
        `Compute rise: ${y2} − ${y1} = ${y2 - y1}.`,
        `Compute run: ${x2} − ${x1} = ${dx}.`,
        `Divide: ${y2 - y1} ÷ ${dx} = ${m}.`,
      ]
    );
  }

  // Pattern 3: Percent of a whole
  if (lower.includes('% of')) {
    const pct = pick([10, 15, 20, 25, 30, 40, 60, 75]);
    const whole = pick([40, 60, 80, 120, 160, 200, 240]);
    const ans = (pct * whole) / 100;
    return rebuildQuestion(
      q,
      idSuffix,
      `What is ${pct}% of ${whole}?`,
      String(ans),
      [String(ans + 10), String(whole - ans), String(Math.max(2, Math.floor(ans / 2)))],
      [
        `Convert ${pct}% to a decimal: ${(pct / 100).toFixed(2)}.`,
        `Multiply ${(pct / 100).toFixed(2)} × ${whole}.`,
        `Compute (${pct} × ${whole}) ÷ 100 = ${(pct * whole) / 100}.`,
        `Answer: ${ans}.`,
      ]
    );
  }

  // Pattern 4: Signed integer arithmetic (No-Calc)
  if (
    !q.allowCalculator &&
    (lower.includes('compute −') || lower.includes('compute -') || lower.includes('evaluate −')) &&
    !lower.includes('/')
  ) {
    const a = -randInt(4, 19);
    const b = randInt(3, 18);
    const ans = a + b;
    const isSubNeg = Math.random() > 0.5;
    const prompt = isSubNeg ? `Compute ${a} − (−${b}).` : `Compute ${a} + ${b}.`;
    return rebuildQuestion(
      q,
      idSuffix,
      prompt,
      String(ans),
      [String(-ans), String(a - b), String(ans + 2)],
      [
        isSubNeg
          ? `Keep-Change-Change: ${a} − (−${b}) = ${a} + ${b}.`
          : `Start at ${a} on the number line.`,
        `Move ${b} units right.`,
        `Take difference of magnitudes and keep sign of larger magnitude.`,
        `Answer: ${ans}.`,
      ]
    );
  }

  // Pattern 5: Long division (No-Calc exact)
  if (
    !q.allowCalculator &&
    (lower.includes('long division') ||
      (lower.includes('÷') && !lower.includes('/') && !lower.includes('.')))
  ) {
    const divisor = randInt(12, 26);
    const quotient = randInt(22, 65);
    const dividend = divisor * quotient;
    return rebuildQuestion(
      q,
      idSuffix,
      `Divide using long division (no calculator): ${dividend} ÷ ${divisor}`,
      String(quotient),
      [String(quotient + 3), String(quotient - 4), String(quotient + 10)],
      [
        `Place ${dividend} under the bracket and ${divisor} outside.`,
        'Divide digit by digit from left to right.',
        `Check: ${quotient} × ${divisor} = ${dividend}.`,
        `Quotient: ${quotient}.`,
      ]
    );
  }

  // Pattern 6: Prime factorization MCQs
  if (lower.includes('prime factorization')) {
    const picked = pick([
      { n: 24, ans: '2³ × 3', bad: ['4 × 6', '2² × 3', '2 × 3²'] },
      { n: 36, ans: '2² × 3²', bad: ['4 × 9', '2³ × 3', '2 × 3²'] },
      { n: 45, ans: '3² × 5', bad: ['9 × 5', '3 × 5²', '3³ × 5'] },
      { n: 48, ans: '2⁴ × 3', bad: ['6 × 8', '2³ × 3', '2² × 3²'] },
      { n: 54, ans: '2 × 3³', bad: ['6 × 9', '2² × 3²', '2 × 3²'] },
      { n: 72, ans: '2³ × 3²', bad: ['8 × 9', '2² × 3³', '2⁴ × 3'] },
    ]);
    return rebuildQuestion(
      q,
      idSuffix,
      `What is the prime factorization of ${picked.n}?`,
      picked.ans,
      picked.bad,
      [
        `Factor ${picked.n} down into prime branches only.`,
        'Group matching prime factors with exponents.',
        'Ensure no composite numbers (4, 6, 8, 9) remain.',
        `Prime factorization: ${picked.ans}.`,
      ]
    );
  }

  // Fallback: always shuffle choices so answer letters move every attempt
  const distinct = Array.from(new Set(q.choices));
  return {
    ...q,
    id: `${q.id}${idSuffix}`,
    choices: distinct.length >= 2 ? shuffle(distinct) : q.choices,
  };
}

export function generateFreshQuestions(questions: MathQuestion[]): MathQuestion[] {
  return questions.map((q, idx) => mutateQuestion(q, idx));
}
