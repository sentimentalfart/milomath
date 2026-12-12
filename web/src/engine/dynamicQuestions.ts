import type { Domain, MathQuestion } from '../types/models';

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

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x || 1;
}

function lcm(a: number, b: number): number {
  return Math.abs(a * b) / gcd(a, b);
}

function formatFrac(num: number, den: number): string {
  if (den === 0) return '0';
  const sign = num < 0 !== den < 0 ? -1 : 1;
  const an = Math.abs(num);
  const ad = Math.abs(den);
  const g = gcd(an, ad);
  const sn = (an / g) * sign;
  const sd = ad / g;
  return sd === 1 ? String(sn) : `${sn}/${sd}`;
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

function buildProcQuestion({
  id,
  courseId,
  domain,
  standardCode,
  prompt,
  correct,
  distractors,
  hint1,
  hint2,
  steps,
  allowCalculator,
}: {
  id: string;
  courseId: string;
  domain: Domain;
  standardCode: string;
  prompt: string;
  correct: string;
  distractors: string[];
  hint1: string;
  hint2: string;
  steps: string[];
  allowCalculator: boolean;
}): MathQuestion {
  const unique = Array.from(new Set([correct, ...distractors.filter((d) => d && d !== correct)]));
  let bump = 1;
  while (unique.length < 4) {
    const numVal = Number(correct);
    const cand = Number.isFinite(numVal)
      ? String(Math.round((numVal + bump * (numVal >= 0 ? 3 : -3)) * 100) / 100)
      : `${correct} (alt ${bump})`;
    if (!unique.includes(cand)) unique.push(cand);
    bump += 1;
  }

  return {
    id,
    unitId: 1,
    lessonId: `proc_${courseId}`,
    standardCode,
    domain,
    prompt,
    kind: 'MULTIPLE_CHOICE',
    choices: shuffle(unique.slice(0, 4)),
    correctAnswer: correct,
    secondaryChoices: [],
    hint1,
    hint2,
    stepByStepExplanation: steps,
    visualType: 'NONE',
    visualConfig: {},
    points: 20,
    allowCalculator,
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

  // Pattern 7: Rectangle area
  if (lower.includes('area') && lower.includes('rectangle') && q.choices.length > 0) {
    const w = randInt(4, 14);
    const h = randInt(3, 12);
    const ans = w * h;
    return rebuildQuestion(
      q,
      idSuffix,
      `What is the area of a rectangle with length ${w} cm and width ${h} cm?`,
      String(ans),
      [String(2 * (w + h)), String(ans + w), String(Math.max(2, ans - h))],
      [`Use Area = length × width.`, `Multiply ${w} × ${h} = ${ans}.`, `Answer: ${ans}.`]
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

function genOneForCourse(courseId: string, idx: number): MathQuestion {
  const id = `proc_${courseId}_${Date.now()}_${idx}_${randInt(100, 999)}`;
  const variant = idx % 5;

  switch (courseId) {
    case 'kindergarten': {
      if (variant === 0) {
        const a = randInt(1, 9);
        const ans = 10 - a;
        return buildProcQuestion({
          id,
          courseId,
          domain: 'NUMERICAL_REASONING',
          standardCode: 'K.NR.4',
          prompt: `Make 10! What number goes in the blank? ${a} + ___ = 10`,
          correct: String(ans),
          distractors: [String(ans + 1), String(Math.max(1, ans - 1)), String(10 + a)],
          hint1: 'Count up from the number until you reach 10.',
          hint2: `10 minus ${a} equals your answer.`,
          steps: [`Start at ${a}.`, `Count ${ans} more steps to land on 10.`, `Answer: ${ans}.`],
          allowCalculator: false,
        });
      }
      if (variant === 1) {
        const a = randInt(1, 5);
        const b = randInt(1, 5);
        return buildProcQuestion({
          id,
          courseId,
          domain: 'NUMERICAL_REASONING',
          standardCode: 'K.NR.5',
          prompt: `Milo has ${a} apples and finds ${b} more. How many apples in total?`,
          correct: String(a + b),
          distractors: [String(a + b + 1), String(Math.max(1, a + b - 1)), String(a + b + 2)],
          hint1: 'Add the two small groups together.',
          hint2: `Count on ${b} starting from ${a}.`,
          steps: [`${a} + ${b} = ${a + b}.`],
          allowCalculator: false,
        });
      }
      const shapes = [
        { name: 'Triangle', sides: '3' },
        { name: 'Square', sides: '4' },
        { name: 'Pentagon', sides: '5' },
        { name: 'Hexagon', sides: '6' },
      ];
      const sh = pick(shapes);
      return buildProcQuestion({
        id,
        courseId,
        domain: 'GEOMETRIC_SPATIAL',
        standardCode: 'K.GSR.8',
        prompt: `How many straight sides does a ${sh.name} have?`,
        correct: sh.sides,
        distractors: ['3', '4', '5', '6', '8'].filter((x) => x !== sh.sides),
        hint1: 'Trace around the outside edges of the shape.',
        hint2: `Count the corners of a ${sh.name}.`,
        steps: [`A ${sh.name} has ${sh.sides} sides.`],
        allowCalculator: false,
      });
    }

    case 'grade_1_2': {
      if (variant <= 1) {
        const a = randInt(14, 58);
        const b = randInt(11, 39);
        return buildProcQuestion({
          id,
          courseId,
          domain: 'NUMERICAL_REASONING',
          standardCode: '2.NR.2',
          prompt: `Add carefully: ${a} + ${b} = ?`,
          correct: String(a + b),
          distractors: [String(a + b + 10), String(a + b - 1), String(a + b + 2)],
          hint1: 'Add the ones digits first, then the tens.',
          hint2: `${a} + ${b} is close to ${Math.round((a + b) / 10) * 10}.`,
          steps: [`Ones + Tens give ${a + b}.`],
          allowCalculator: false,
        });
      }
      if (variant === 2) {
        const a = randInt(45, 95);
        const b = randInt(12, 34);
        return buildProcQuestion({
          id,
          courseId,
          domain: 'NUMERICAL_REASONING',
          standardCode: '2.NR.2',
          prompt: `Subtract: ${a} − ${b} = ?`,
          correct: String(a - b),
          distractors: [String(a - b + 10), String(a - b - 2), String(a + b)],
          hint1: 'Subtract the ones digit, then tens.',
          hint2: `Check by adding ${b} back.`,
          steps: [`${a} − ${b} = ${a - b}.`],
          allowCalculator: false,
        });
      }
      const qtrs = randInt(1, 3);
      const dimes = randInt(1, 4);
      const totalCents = qtrs * 25 + dimes * 10;
      return buildProcQuestion({
        id,
        courseId,
        domain: 'NUMERICAL_REASONING',
        standardCode: '2.MDR.6',
        prompt: `How many cents is ${qtrs} quarter(s) + ${dimes} dime(s)?`,
        correct: `${totalCents}¢`,
        distractors: [`${totalCents + 10}¢`, `${totalCents - 5}¢`, `${totalCents + 25}¢`],
        hint1: 'Quarters are 25¢ and dimes are 10¢.',
        hint2: `${qtrs * 25}¢ + ${dimes * 10}¢.`,
        steps: [`${qtrs}×25 + ${dimes}×10 = ${totalCents}¢.`],
        allowCalculator: false,
      });
    }

    case 'grade_3_4': {
      if (variant <= 1) {
        const a = randInt(4, 12);
        const b = randInt(3, 12);
        return buildProcQuestion({
          id,
          courseId,
          domain: 'NUMERICAL_REASONING',
          standardCode: '3.PAR.3',
          prompt: `Multiply: ${a} × ${b} = ?`,
          correct: String(a * b),
          distractors: [String(a * b + a), String(a * b - b), String(a + b)],
          hint1: `Think of ${a} equal groups of ${b}.`,
          hint2: `Close to ${(a - 1) * b}.`,
          steps: [`${a} × ${b} = ${a * b}.`],
          allowCalculator: false,
        });
      }
      if (variant === 2) {
        const div = randInt(4, 14);
        const quo = randInt(11, 29);
        const top = div * quo;
        return buildProcQuestion({
          id,
          courseId,
          domain: 'NUMERICAL_REASONING',
          standardCode: '4.NR.2',
          prompt: `Long division (no calculator): ${top} ÷ ${div} = ?`,
          correct: String(quo),
          distractors: [String(quo + 2), String(quo - 3), String(quo + 10)],
          hint1: 'Divide from left to right digit by digit.',
          hint2: `What times ${div} equals ${top}?`,
          steps: [`${quo} × ${div} = ${top}.`, `Answer: ${quo}.`],
          allowCalculator: false,
        });
      }
      const w = randInt(5, 13);
      const h = randInt(4, 11);
      return buildProcQuestion({
        id,
        courseId,
        domain: 'GEOMETRIC_SPATIAL',
        standardCode: '4.GSR.8',
        prompt: `What is the perimeter of a ${w} × ${h} rectangle?`,
        correct: String(2 * (w + h)),
        distractors: [String(w * h), String(w + h), String(2 * (w + h) + 4)],
        hint1: 'Add all four sides: 2×length + 2×width.',
        hint2: `2 × (${w} + ${h}).`,
        steps: [`Perimeter = 2(${w} + ${h}) = ${2 * (w + h)}.`],
        allowCalculator: false,
      });
    }

    case 'grade_5': {
      if (variant <= 1) {
        const l = randInt(3, 8);
        const w = randInt(2, 6);
        const h = randInt(2, 5);
        return buildProcQuestion({
          id,
          courseId,
          domain: 'GEOMETRIC_SPATIAL',
          standardCode: '5.GSR.8',
          prompt: `Find the volume of a rectangular prism measuring ${l} × ${w} × ${h} units.`,
          correct: String(l * w * h),
          distractors: [String(l + w + h), String(l * w + h), String(2 * (l * w + w * h))],
          hint1: 'Volume = length × width × height.',
          hint2: `Multiply ${l * w} × ${h}.`,
          steps: [`V = ${l} × ${w} × ${h} = ${l * w * h}.`],
          allowCalculator: false,
        });
      }
      if (variant === 2) {
        const a = randInt(2, 7);
        const b = randInt(2, 6);
        const c = randInt(3, 12);
        const ans = a * b + c;
        return buildProcQuestion({
          id,
          courseId,
          domain: 'PATTERNING_ALGEBRAIC',
          standardCode: '5.NR.5',
          prompt: `Evaluate using order of operations: ${c} + ${a} × ${b}`,
          correct: String(ans),
          distractors: [String((c + a) * b), String(ans + b), String(a + b + c)],
          hint1: 'Multiply before you add (PEMDAS).',
          hint2: `First find ${a} × ${b} = ${a * b}.`,
          steps: [`Multiply first: ${a}×${b} = ${a * b}.`, `Add: ${c} + ${a * b} = ${ans}.`],
          allowCalculator: false,
        });
      }
      const d1 = pick([2, 3, 4, 5]);
      const d2 = pick([3, 4, 6]);
      const ansFrac = formatFrac(d2 + d1, d1 * d2);
      return buildProcQuestion({
        id,
        courseId,
        domain: 'NUMERICAL_REASONING',
        standardCode: '5.NR.3',
        prompt: `Add the fractions in simplest form: 1/${d1} + 1/${d2}`,
        correct: ansFrac,
        distractors: [`2/${d1 + d2}`, formatFrac(d2 + d1 + 1, d1 * d2), `1/${d1 + d2}`],
        hint1: `Use common denominator ${d1 * d2}.`,
        hint2: `Rewrite as ${d2}/${d1 * d2} + ${d1}/${d1 * d2}.`,
        steps: [`${d2}/${d1 * d2} + ${d1}/${d1 * d2} = ${d1 + d2}/${d1 * d2} -> ${ansFrac}.`],
        allowCalculator: false,
      });
    }

    case 'grade_6':
    case 'math_6_7': {
      if (variant === 0) {
        const g = pick([4, 6, 8, 9, 12]);
        const p1 = pick([2, 3, 5]);
        const p2 = pick([3, 4, 7].filter((x) => gcd(x, p1) === 1));
        const n1 = g * p1;
        const n2 = g * p2;
        return buildProcQuestion({
          id,
          courseId,
          domain: 'NUMERICAL_REASONING',
          standardCode: '6.NR.1',
          prompt: `Find the Greatest Common Factor (GCF) of ${n1} and ${n2}.`,
          correct: String(g),
          distractors: [String(lcm(n1, n2)), String(Math.max(1, Math.floor(g / 2))), String(g * 2)],
          hint1: 'List factors shared by both numbers.',
          hint2: `Divide both by common factors until coprime (${p1} and ${p2}).`,
          steps: [`Both ${n1} and ${n2} divide evenly by ${g}.`, `GCF = ${g}.`],
          allowCalculator: false,
        });
      }
      if (variant === 1) {
        const pct = pick([15, 20, 25, 30, 40, 60]);
        const base = pick([40, 60, 80, 100, 120, 200]);
        const ans = (pct * base) / 100;
        return buildProcQuestion({
          id,
          courseId,
          domain: 'NUMERICAL_REASONING',
          standardCode: '6.NR.4',
          prompt: `What is ${pct}% of ${base}?`,
          correct: String(ans),
          distractors: [String(ans + 10), String(base - ans), String(Math.max(2, ans - 5))],
          hint1: `Multiply ${pct / 100} × ${base}.`,
          hint2: `10% of ${base} is ${base / 10}.`,
          steps: [`${pct}% of ${base} = (${pct} × ${base}) / 100 = ${ans}.`],
          allowCalculator: false,
        });
      }
      if (variant === 2) {
        const count = pick([4, 5, 6, 8]);
        const unitCost = randInt(3, 9);
        const total = count * unitCost;
        return buildProcQuestion({
          id,
          courseId,
          domain: 'NUMERICAL_REASONING',
          standardCode: '6.NR.4',
          prompt: `${count} notebooks cost $${total}. What is the unit price per notebook?`,
          correct: `$${unitCost}`,
          distractors: [`$${unitCost + 2}`, `$${Math.max(1, unitCost - 1)}`, `$${total}`],
          hint1: 'Divide total price by the number of items.',
          hint2: `$${total} ÷ ${count}.`,
          steps: [`$${total} ÷ ${count} = $${unitCost} per notebook.`],
          allowCalculator: false,
        });
      }
      if (courseId === 'math_6_7' && variant === 3) {
        const a = -randInt(5, 16);
        const b = randInt(4, 19);
        const ans = a + b;
        return buildProcQuestion({
          id,
          courseId,
          domain: 'NUMERICAL_REASONING',
          standardCode: '7.NR.1',
          prompt: `Compute without a calculator: ${a} + ${b}`,
          correct: String(ans),
          distractors: [String(-ans), String(a - b), String(ans + 3)],
          hint1: 'Subtract the smaller magnitude from the larger magnitude.',
          hint2: 'Keep the sign of whichever number is farther from 0.',
          steps: [`${a} + ${b} = ${ans}.`],
          allowCalculator: false,
        });
      }
      const x = randInt(3, 15);
      const c = randInt(4, 14);
      const a = randInt(2, 6);
      const b = a * x;
      return buildProcQuestion({
        id,
        courseId,
        domain: 'PATTERNING_ALGEBRAIC',
        standardCode: '6.PAR.7',
        prompt: `If ${a}n = ${b}, what is n + ${c}?`,
        correct: String(x + c),
        distractors: [String(x), String(x + c + 3), String(b + c)],
        hint1: `First divide both sides by ${a} to find n.`,
        hint2: `n = ${b} ÷ ${a} = ${x}, then add ${c}.`,
        steps: [`n = ${x}.`, `n + ${c} = ${x} + ${c} = ${x + c}.`],
        allowCalculator: false,
      });
    }

    case 'grade_7':
    case 'math_7_8': {
      if (variant <= 1) {
        const a = randInt(2, 8);
        const x = randInt(2, 12);
        const b = randInt(3, 18);
        const add = Math.random() > 0.5;
        const rhs = add ? a * x + b : a * x - b;
        return buildProcQuestion({
          id,
          courseId,
          domain: 'PATTERNING_ALGEBRAIC',
          standardCode: '7.PAR.3',
          prompt: `Solve for x: ${a}x ${add ? '+' : '−'} ${b} = ${rhs}`,
          correct: String(x),
          distractors: [String(x + 2), String(Math.max(1, x - 1)), String(Math.round(rhs / a) + 1)],
          hint1: `${add ? `Subtract ${b}` : `Add ${b}`} on both sides first.`,
          hint2: `Then divide by ${a}.`,
          steps: [`${a}x = ${a * x}`, `x = ${a * x} ÷ ${a} = ${x}.`],
          allowCalculator: false,
        });
      }
      if (variant === 2) {
        const k = randInt(3, 9);
        const x1 = randInt(2, 7);
        const x2 = randInt(8, 15);
        return buildProcQuestion({
          id,
          courseId,
          domain: 'PATTERNING_ALGEBRAIC',
          standardCode: '7.PAR.4',
          prompt: `y is proportional to x. When x = ${x1}, y = ${k * x1}. Find y when x = ${x2}.`,
          correct: String(k * x2),
          distractors: [String(k * x2 + k), String(k + x2), String(k * x1 + x2)],
          hint1: `First find the constant of proportionality k = y / x.`,
          hint2: `k = ${k}, now multiply k × ${x2}.`,
          steps: [`k = ${k * x1}/${x1} = ${k}.`, `y = ${k} × ${x2} = ${k * x2}.`],
          allowCalculator: false,
        });
      }
      const r = randInt(3, 10);
      return buildProcQuestion({
        id,
        courseId,
        domain: 'GEOMETRIC_SPATIAL',
        standardCode: '7.GSR.5',
        prompt: `What is the exact area of a circle with radius ${r}? (in terms of π)`,
        correct: `${r * r}π`,
        distractors: [`${2 * r}π`, `${r}π`, `${r * r * 2}π`],
        hint1: 'Use A = πr² (not 2πr).',
        hint2: `Square the radius ${r}.`,
        steps: [`A = π × ${r}² = ${r * r}π.`],
        allowCalculator: false,
      });
    }

    case 'grade_8': {
      if (variant === 0) {
        const m = pick([-4, -3, -2, 2, 3, 4, 5]);
        const x1 = randInt(1, 5);
        const y1 = randInt(1, 8);
        const dx = randInt(2, 5);
        return buildProcQuestion({
          id,
          courseId,
          domain: 'PATTERNING_ALGEBRAIC',
          standardCode: '8.FGR.5',
          prompt: `Find the slope between (${x1}, ${y1}) and (${x1 + dx}, ${y1 + m * dx}).`,
          correct: String(m),
          distractors: [String(-m), String(m + 1), String(m - 2)],
          hint1: 'Slope m = (y₂ − y₁) / (x₂ − x₁).',
          hint2: `Rise is ${m * dx} and run is ${dx}.`,
          steps: [`m = ${m * dx} ÷ ${dx} = ${m}.`],
          allowCalculator: false,
        });
      }
      if (variant === 1) {
        const k = randInt(1, 4);
        const a = 3 * k;
        const b = 4 * k;
        const c = 5 * k;
        return buildProcQuestion({
          id,
          courseId,
          domain: 'GEOMETRIC_SPATIAL',
          standardCode: '8.GSR.8',
          prompt: `A right triangle has legs ${a} and ${b}. What is the hypotenuse c?`,
          correct: String(c),
          distractors: [String(c + 2), String(a + b), String(Math.max(2, c - 2))],
          hint1: 'Apply the Pythagorean Theorem: a² + b² = c².',
          hint2: `${a * a} + ${b * b} = ${c * c}.`,
          steps: [`c = √(${a * a + b * b}) = ${c}.`],
          allowCalculator: false,
        });
      }
      const p1 = randInt(2, 6);
      const p2 = randInt(2, 7);
      return buildProcQuestion({
        id,
        courseId,
        domain: 'PATTERNING_ALGEBRAIC',
        standardCode: '8.NR.2',
        prompt: `Simplify using exponent rules: x^${p1} · x^${p2}`,
        correct: `x^${p1 + p2}`,
        distractors: [`x^${p1 * p2}`, `2x^${p1 + p2}`, `x^${Math.abs(p1 - p2) + 1}`],
        hint1: 'When multiplying matching bases, add exponents.',
        hint2: `${p1} + ${p2}.`,
        steps: [`x^${p1} · x^${p2} = x^(${p1}+${p2}) = x^${p1 + p2}.`],
        allowCalculator: false,
      });
    }

    case 'enhanced_algebra': {
      if (variant <= 1) {
        const h = randInt(1, 6);
        const k = randInt(-5, 9);
        return buildProcQuestion({
          id,
          courseId,
          domain: 'PATTERNING_ALGEBRAIC',
          standardCode: 'A.FGR.7',
          prompt: `What is the vertex of f(x) = (x − ${h})² ${k >= 0 ? `+ ${k}` : `− ${Math.abs(k)}`}?`,
          correct: `(${h}, ${k})`,
          distractors: [`(${-h}, ${k})`, `(${h}, ${-k})`, `(${k}, ${h})`],
          hint1: 'Vertex form is a(x − h)² + k with vertex (h, k).',
          hint2: 'Watch the minus sign inside the parentheses!',
          steps: [`Comparing to (x − h)² + k gives h = ${h}, k = ${k} -> (${h}, ${k}).`],
          allowCalculator: false,
        });
      }
      const x = randInt(2, 7);
      const y = randInt(1, 6);
      const sum = x + y;
      const diff = x - y;
      return buildProcQuestion({
        id,
        courseId,
        domain: 'PATTERNING_ALGEBRAIC',
        standardCode: 'A.PAR.4',
        prompt: `Solve the system: x + y = ${sum} and x − y = ${diff}. What is x?`,
        correct: String(x),
        distractors: [String(y), String(x + 2), String(sum)],
        hint1: 'Add the two equations vertically to eliminate y.',
        hint2: `2x = ${sum + diff}.`,
        steps: [`Adding gives 2x = ${sum + diff}, so x = ${x}.`],
        allowCalculator: false,
      });
    }

    case 'wheeler_geometry': {
      if (variant <= 1) {
        const a1 = randInt(32, 75);
        const a2 = randInt(35, 78);
        const a3 = 180 - a1 - a2;
        return buildProcQuestion({
          id,
          courseId,
          domain: 'GEOMETRIC_SPATIAL',
          standardCode: 'G.GSR.4',
          prompt: `A triangle has interior angles ${a1}° and ${a2}°. What is the third angle?`,
          correct: `${a3}°`,
          distractors: [`${a3 + 10}°`, `${Math.max(5, a3 - 10)}°`, `${180 - a1}°`],
          hint1: 'Angles in a triangle always sum to 180°.',
          hint2: `180 − (${a1} + ${a2}).`,
          steps: [`180 − ${a1 + a2} = ${a3}°.`],
          allowCalculator: false,
        });
      }
      const k = pick([1, 2, 3]);
      return buildProcQuestion({
        id,
        courseId,
        domain: 'GEOMETRIC_SPATIAL',
        standardCode: 'G.GSR.6',
        prompt: `In right triangle ABC, legs opposite θ and adjacent to θ are ${3 * k} and ${4 * k} (hypotenuse ${5 * k}). What is sin(θ)?`,
        correct: '3/5',
        distractors: ['4/5', '3/4', '5/3'],
        hint1: 'SOH-CAH-TOA: sin(θ) = Opposite / Hypotenuse.',
        hint2: `${3 * k} / ${5 * k} reduces cleanly.`,
        steps: [`sin(θ) = ${3 * k}/${5 * k} = 3/5.`],
        allowCalculator: false,
      });
    }

    case 'wheeler_adv_algebra': {
      if (variant <= 1) {
        const b = pick([2, 3, 5]);
        const e = randInt(2, 4);
        const val = Math.pow(b, e);
        return buildProcQuestion({
          id,
          courseId,
          domain: 'PATTERNING_ALGEBRAIC',
          standardCode: 'AA.FGR.5',
          prompt: `Evaluate log_${b}(${val}) = ?`,
          correct: String(e),
          distractors: [String(e + 1), String(Math.max(1, e - 1)), String(b)],
          hint1: `Ask: ${b} raised to what power equals ${val}?`,
          hint2: `${b}^${e} = ${val}.`,
          steps: [`Since ${b}^${e} = ${val}, log_${b}(${val}) = ${e}.`],
          allowCalculator: false,
        });
      }
      const a = randInt(2, 6);
      const b = randInt(1, 5);
      const ans = a * a + b * b;
      return buildProcQuestion({
        id,
        courseId,
        domain: 'NUMERICAL_REASONING',
        standardCode: 'AA.NR.2',
        prompt: `Multiply complex conjugates: (${a} + ${b}i)(${a} − ${b}i) = ?`,
        correct: String(ans),
        distractors: [String(a * a - b * b), String(ans + 2), `${ans}i`],
        hint1: 'Use (a + bi)(a − bi) = a² − b²i², and remember i² = −1.',
        hint2: `${a * a} + ${b * b}.`,
        steps: [`= ${a * a} − ${b * b}i² = ${a * a} + ${b * b} = ${ans}.`],
        allowCalculator: false,
      });
    }

    case 'wheeler_precalc': {
      const items = [
        { q: 'What is sin(π/6)?', a: '1/2', bad: ['√3/2', '√2/2', '0'] },
        { q: 'What is cos(π/3)?', a: '1/2', bad: ['√3/2', '√2/2', '1'] },
        { q: 'What is tan(π/4)?', a: '1', bad: ['0', '√3', '1/2'] },
        { q: 'What is cos(π)?', a: '-1', bad: ['0', '1', '-1/2'] },
        { q: 'Convert 5π/6 radians to degrees.', a: '150°', bad: ['120°', '135°', '210°'] },
      ];
      const chosen = pick(items);
      return buildProcQuestion({
        id,
        courseId,
        domain: 'PATTERNING_ALGEBRAIC',
        standardCode: 'PC.GSR.3',
        prompt: chosen.q,
        correct: chosen.a,
        distractors: chosen.bad,
        hint1: 'Check the special right triangles / Unit Circle coordinates.',
        hint2: 'π radians = 180°.',
        steps: [`Evaluating on the Unit Circle yields ${chosen.a}.`],
        allowCalculator: false,
      });
    }

    case 'wheeler_ap_calc': {
      if (variant <= 1) {
        const a = randInt(2, 5);
        const n = randInt(2, 3);
        const x = randInt(1, 3);
        const ans = a * n * Math.pow(x, n - 1);
        return buildProcQuestion({
          id,
          courseId,
          domain: 'PATTERNING_ALGEBRAIC',
          standardCode: 'CALC.LIM.2',
          prompt: `Let f(x) = ${a}x^${n} + 7. Find f'(${x}).`,
          correct: String(ans),
          distractors: [String(ans + 7), String(a * Math.pow(x, n)), String(ans + a)],
          hint1: 'Use the Power Rule: d/dx [ax^n] = a·n·x^(n−1).',
          hint2: 'The derivative of constant +7 is 0.',
          steps: [`f'(x) = ${a * n}x^${n - 1}.`, `f'(${x}) = ${ans}.`],
          allowCalculator: true,
        });
      }
      const k = pick([2, 4, 6]);
      const upper = randInt(2, 4);
      const ans = (k / 2) * upper * upper;
      return buildProcQuestion({
        id,
        courseId,
        domain: 'PATTERNING_ALGEBRAIC',
        standardCode: 'CALC.INT.1',
        prompt: `Evaluate the definite integral: ∫₀^${upper} ${k}x dx`,
        correct: String(ans),
        distractors: [String(k * upper), String(ans + k), String(ans * 2)],
        hint1: `Antiderivative of ${k}x is ${k / 2}x².`,
        hint2: `Evaluate ${k / 2}(${upper})² − 0.`,
        steps: [`F(x) = ${k / 2}x².`, `F(${upper}) − F(0) = ${ans}.`],
        allowCalculator: true,
      });
    }

    case 'ap_stats': {
      if (variant <= 1) {
        const mean = randInt(70, 82);
        const sd = pick([4, 5, 8]);
        const z = pick([-2, -1, 1, 2]);
        const x = mean + z * sd;
        return buildProcQuestion({
          id,
          courseId,
          domain: 'NUMERICAL_REASONING',
          standardCode: 'STAT.VAR.1',
          prompt: `Scores have mean μ = ${mean} and SD σ = ${sd}. Find the z-score for x = ${x}.`,
          correct: String(z),
          distractors: [String(-z), String(z + 1), String(z * 2)],
          hint1: 'z = (x − μ) / σ.',
          hint2: `(${x} − ${mean}) / ${sd}.`,
          steps: [`z = (${x} − ${mean}) / ${sd} = ${z}.`],
          allowCalculator: true,
        });
      }
      const n = pick([20, 40, 50, 80]);
      const p = pick([0.2, 0.25, 0.5]);
      const expVal = n * p;
      return buildProcQuestion({
        id,
        courseId,
        domain: 'NUMERICAL_REASONING',
        standardCode: 'STAT.PROB.2',
        prompt: `In a Binomial distribution with n = ${n} trials and p = ${p}, find E(X).`,
        correct: String(expVal),
        distractors: [String(expVal + 5), String(n - expVal), String(p)],
        hint1: 'Binomial expected value is μ = n · p.',
        hint2: `Multiply ${n} × ${p}.`,
        steps: [`E(X) = ${n} × ${p} = ${expVal}.`],
        allowCalculator: true,
      });
    }

    case 'college_linear_alg': {
      if (variant <= 1) {
        const a = randInt(2, 6);
        const b = randInt(1, 5);
        const c = randInt(1, 4);
        const d = randInt(2, 6);
        const det = a * d - b * c;
        return buildProcQuestion({
          id,
          courseId,
          domain: 'PATTERNING_ALGEBRAIC',
          standardCode: 'LIN.DET.1',
          prompt: `Compute the determinant of 2×2 matrix [[${a}, ${b}], [${c}, ${d}]].`,
          correct: String(det),
          distractors: [String(a * d + b * c), String(det + 4), String(-det)],
          hint1: 'For [[a, b], [c, d]], det = ad − bc.',
          hint2: `${a * d} − ${b * c}.`,
          steps: [`det = (${a})(${d}) − (${b})(${c}) = ${det}.`],
          allowCalculator: false,
        });
      }
      const v1 = randInt(1, 4);
      const v2 = randInt(1, 4);
      const w1 = randInt(2, 5);
      const w2 = randInt(-3, 4);
      const dot = v1 * w1 + v2 * w2;
      return buildProcQuestion({
        id,
        courseId,
        domain: 'GEOMETRIC_SPATIAL',
        standardCode: 'LIN.VEC.1',
        prompt: `Compute the dot product u · v for u = (${v1}, ${v2}) and v = (${w1}, ${w2}).`,
        correct: String(dot),
        distractors: [String(dot + 3), String(v1 * w2 + v2 * w1), String(-dot)],
        hint1: 'Multiply corresponding components and add them.',
        hint2: `${v1 * w1} + ${v2 * w2}.`,
        steps: [`u · v = (${v1})(${w1}) + (${v2})(${w2}) = ${dot}.`],
        allowCalculator: false,
      });
    }

    case 'college_multivar_calc': {
      if (variant <= 1) {
        const a = randInt(2, 5);
        const b = randInt(2, 4);
        const x = randInt(1, 3);
        const y = randInt(1, 3);
        const ans = a * 2 * x * y;
        return buildProcQuestion({
          id,
          courseId,
          domain: 'PATTERNING_ALGEBRAIC',
          standardCode: 'MVC.PART.1',
          prompt: `For f(x, y) = ${a}x²y + ${b}y², find ∂f/∂x evaluated at (${x}, ${y}).`,
          correct: String(ans),
          distractors: [String(a * x * x + 2 * b * y), String(ans + 2 * b * y), String(ans + 4)],
          hint1: 'Treat y as a constant when differentiating with respect to x.',
          hint2: `∂f/∂x = ${2 * a}xy.`,
          steps: [`∂f/∂x = ${2 * a}xy.`, `At (${x}, ${y}): ${2 * a}(${x})(${y}) = ${ans}.`],
          allowCalculator: true,
        });
      }
      const k = randInt(2, 6);
      const w = randInt(2, 5);
      const h = randInt(2, 4);
      const dbl = k * w * h;
      return buildProcQuestion({
        id,
        courseId,
        domain: 'PATTERNING_ALGEBRAIC',
        standardCode: 'MVC.INT.2',
        prompt: `Evaluate the double integral ∫₀^${h} ∫₀^${w} ${k} dx dy.`,
        correct: String(dbl),
        distractors: [String(k * (w + h)), String(dbl + k), String(w * h)],
        hint1: 'Integrating a constant k over rectangle [0, w]×[0, h] equals k · area.',
        hint2: `${k} × ${w} × ${h}.`,
        steps: [`∫₀^${w} ${k} dx = ${k * w}.`, `∫₀^${h} ${k * w} dy = ${dbl}.`],
        allowCalculator: false,
      });
    }

    case 'college_diff_eq': {
      if (variant <= 1) {
        const r1 = randInt(1, 4);
        const r2 = randInt(2, 6);
        const sumCoeff = r1 + r2;
        const prodCoeff = r1 * r2;
        return buildProcQuestion({
          id,
          courseId,
          domain: 'PATTERNING_ALGEBRAIC',
          standardCode: 'ODE.CHR.2',
          prompt: `For y'' + ${sumCoeff}y' + ${prodCoeff}y = 0, one characteristic root is −${r1}. What is the other root?`,
          correct: String(-r2),
          distractors: [String(r2), String(-r1), String(sumCoeff)],
          hint1: `Factor r² + ${sumCoeff}r + ${prodCoeff} = 0 into (r + ${r1})(r + ${r2}).`,
          hint2: 'Set each factor equal to 0.',
          steps: [`(r + ${r1})(r + ${r2}) = 0 -> roots are −${r1} and −${r2}.`],
          allowCalculator: false,
        });
      }
      const n = randInt(5, 8);
      const k = randInt(2, 3);
      const comb = k === 2 ? (n * (n - 1)) / 2 : (n * (n - 1) * (n - 2)) / 6;
      return buildProcQuestion({
        id,
        courseId,
        domain: 'NUMERICAL_REASONING',
        standardCode: 'COMB.1',
        prompt: `How many ways can you choose ${k} students from a group of ${n}? (C(${n}, ${k}))`,
        correct: String(comb),
        distractors: [String(comb + n), String(n * k), String(Math.max(1, comb - 3))],
        hint1: `Use C(n, k) = n! / (k!(n − k)!).`,
        hint2: `Divide ${k === 2 ? `${n}×${n - 1} by 2` : `${n}×${n - 1}×${n - 2} by 6`}.`,
        steps: [`C(${n}, ${k}) = ${comb}.`],
        allowCalculator: false,
      });
    }

    default: {
      // mathematician_analysis
      if (variant <= 1) {
        const p = pick([5, 7, 11]);
        return buildProcQuestion({
          id,
          courseId,
          domain: 'PATTERNING_ALGEBRAIC',
          standardCode: 'ANA.NUM.1',
          prompt: `By Fermat's Little Theorem, what is 2^${p - 1} mod ${p}?`,
          correct: '1',
          distractors: ['0', '2', String(p - 1)],
          hint1: `For any prime p and gcd(a, p) = 1, a^(p−1) ≡ 1 (mod p).`,
          hint2: `Since ${p} is prime, apply the theorem directly.`,
          steps: [`Since gcd(2, ${p}) = 1 and ${p} is prime, 2^${p - 1} ≡ 1 (mod ${p}).`],
          allowCalculator: false,
        });
      }
      const n = randInt(2, 6);
      const supVal = '1';
      return buildProcQuestion({
        id,
        courseId,
        domain: 'PATTERNING_ALGEBRAIC',
        standardCode: 'ANA.REAL.2',
        prompt: `What is the supremum (least upper bound) of S = { 1 − ${n}/k : k ∈ ℕ, k ≥ ${n} }?`,
        correct: supVal,
        distractors: ['0', String(n), 'Does not exist'],
        hint1: `As k -> ∞, the term ${n}/k -> 0 from above.`,
        hint2: 'Every element stays strictly less than 1, getting arbitrarily close to 1.',
        steps: [`Since lim_{k→∞} (1 − ${n}/k) = 1 and 1 − ${n}/k < 1, sup(S) = 1.`],
        allowCalculator: false,
      });
    }
  }
}

export function generateProceduralQuestionsForCourse(courseId: string, count = 24): MathQuestion[] {
  const out: MathQuestion[] = [];
  for (let i = 0; i < count; i += 1) {
    out.push(genOneForCourse(courseId, i));
  }
  return out;
}
