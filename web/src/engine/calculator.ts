export interface CalcResult {
  decimal: number;
  formattedDecimal: string;
  exactFraction: string | null;
  isError: boolean;
  errorMessage?: string;
}

function formatNumber(n: number): string {
  if (!Number.isFinite(n)) return 'Error';
  if (Math.abs(n - Math.round(n)) < 1e-10) {
    return String(Math.round(n));
  }
  const fixed = Number(n.toFixed(8));
  return String(fixed);
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function toExactFraction(val: number): string | null {
  if (!Number.isFinite(val)) return null;
  if (Math.abs(val - Math.round(val)) < 1e-9) return null;

  const sign = val < 0 ? '-' : '';
  const abs = Math.abs(val);
  for (let den = 2; den <= 1000; den++) {
    const num = Math.round(abs * den);
    if (Math.abs(abs - num / den) < 1e-7) {
      const g = gcd(num, den);
      return `${sign}${num / g}/${den / g}`;
    }
  }
  return null;
}

export function evaluateExpression(rawInput: string, lastAns = 0): CalcResult {
  const expr = rawInput
    .replaceAll('×', '*')
    .replaceAll('·', '*')
    .replaceAll('÷', '/')
    .replaceAll('−', '-')
    .replaceAll('π', 'pi')
    .replace(/√\(/g, 'sqrt(')
    .replace(/\|([^|]+)\|/g, 'abs($1)')
    .replace(/\bans\b/gi, `(${lastAns})`)
    .trim();

  if (!expr) {
    return { decimal: 0, formattedDecimal: '0', exactFraction: null, isError: false };
  }

  let pos = 0;
  const peek = () => expr[pos] ?? '';
  const skipWs = () => {
    while (pos < expr.length && /\s/.test(expr[pos])) pos++;
  };

  function parseExpression(): number {
    let val = parseTerm();
    while (true) {
      skipWs();
      const ch = peek();
      if (ch === '+') {
        pos++;
        val += parseTerm();
      } else if (ch === '-') {
        pos++;
        val -= parseTerm();
      } else {
        break;
      }
    }
    return val;
  }

  function parseTerm(): number {
    let val = parsePower();
    while (true) {
      skipWs();
      const ch = peek();
      if (ch === '*') {
        pos++;
        val *= parsePower();
      } else if (ch === '/') {
        pos++;
        const rhs = parsePower();
        if (Math.abs(rhs) < 1e-12) throw new Error('Cannot divide by 0');
        val /= rhs;
      } else if (ch === '(' || /[a-zA-Z]/.test(ch)) {
        // Implicit multiplication like 2(3+4)
        val *= parsePower();
      } else {
        break;
      }
    }
    return val;
  }

  function parsePower(): number {
    const base = parseUnary();
    skipWs();
    if (peek() === '^') {
      pos++;
      const exp = parsePower();
      return Math.pow(base, exp);
    }
    return base;
  }

  function parseUnary(): number {
    skipWs();
    if (peek() === '-') {
      pos++;
      return -parseUnary();
    }
    if (peek() === '+') {
      pos++;
      return parseUnary();
    }
    return parsePostfix();
  }

  function parsePostfix(): number {
    let val = parsePrimary();
    skipWs();
    while (peek() === '%') {
      pos++;
      val /= 100;
      skipWs();
    }
    return val;
  }

  function parsePrimary(): number {
    skipWs();
    const ch = peek();
    if (ch === '(') {
      pos++;
      const inner = parseExpression();
      skipWs();
      if (peek() !== ')') throw new Error('Missing )');
      pos++;
      return inner;
    }

    if (/[0-9.]/.test(ch)) {
      const start = pos;
      while (pos < expr.length && /[0-9.]/.test(expr[pos])) pos++;
      const num = Number(expr.slice(start, pos));
      if (!Number.isFinite(num)) throw new Error('Invalid number');
      return num;
    }

    if (/[a-zA-Z]/.test(ch)) {
      const start = pos;
      while (pos < expr.length && /[a-zA-Z0-9]/.test(expr[pos])) pos++;
      const ident = expr.slice(start, pos).toLowerCase();
      if (ident === 'pi') return Math.PI;
      if (ident === 'e') return Math.E;

      skipWs();
      if (peek() !== '(') throw new Error(`Expected '(' after ${ident}`);
      pos++;
      const arg = parseExpression();
      skipWs();
      if (peek() !== ')') throw new Error('Missing )');
      pos++;

      switch (ident) {
        case 'sqrt':
          if (arg < 0) throw new Error('Negative root');
          return Math.sqrt(arg);
        case 'abs':
          return Math.abs(arg);
        case 'sin':
          return Math.sin((arg * Math.PI) / 180);
        case 'cos':
          return Math.cos((arg * Math.PI) / 180);
        case 'tan':
          return Math.tan((arg * Math.PI) / 180);
        case 'ln':
          if (arg <= 0) throw new Error('Domain error');
          return Math.log(arg);
        case 'log':
          if (arg <= 0) throw new Error('Domain error');
          return Math.log10(arg);
        default:
          throw new Error(`Unknown function: ${ident}`);
      }
    }

    throw new Error('Unexpected character');
  }

  try {
    const val = parseExpression();
    skipWs();
    if (pos < expr.length) {
      return {
        decimal: 0,
        formattedDecimal: 'Error',
        exactFraction: null,
        isError: true,
        errorMessage: 'Check syntax',
      };
    }
    return {
      decimal: val,
      formattedDecimal: formatNumber(val),
      exactFraction: toExactFraction(val),
      isError: false,
    };
  } catch (err) {
    return {
      decimal: 0,
      formattedDecimal: 'Error',
      exactFraction: null,
      isError: true,
      errorMessage: err instanceof Error ? err.message : 'Error',
    };
  }
}
