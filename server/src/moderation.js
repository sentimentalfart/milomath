const BLOCKED_EXACT_WORDS = new Set([
  'fuck',
  'fucking',
  'fucked',
  'fucker',
  'shit',
  'shitty',
  'bullshit',
  'bitch',
  'bitches',
  'ass',
  'asshole',
  'bastard',
  'damn',
  'crap',
  'dick',
  'cock',
  'pussy',
  'cunt',
  'whore',
  'slut',
  'fag',
  'faggot',
  'retard',
  'retarded',
  'nigger',
  'nigga',
  'chink',
  'spic',
  'kike',
  'tranny',
  'kys',
  'stfu',
  'gtfo',
  'wtf',
  'lmfao',
  'porn',
  'porno',
  'nsfw',
  'nude',
  'nudes',
  'sex',
  'sexy',
  'boobs',
  'tits',
  'penis',
  'vagina',
  'kill',
  'murder',
  'suicide',
  'rape',
  'meth',
  'cocaine',
  'weed',
  'heroin',
  'idiot',
  'idiots',
  'moron',
  'stupid',
  'dumbass',
  'loser',
  'losers',
  'pathetic',
  'ugly',
  'fatass',
  'sucks',
]);

const BLOCKED_PHRASES = [
  'kill yourself',
  'go die',
  'shut up',
  'you suck',
  'ur trash',
  'you are trash',
  'nobody likes you',
  'hate you',
  'get lost',
  'discord.gg',
  'snapchat',
  'instagram',
  'tiktok',
];

const MASKED_PROFANITY_PATTERNS = [
  /\bf[*!@#$%^&?_.-]{1,2}ck\b/i,
  /\bs[*!@#$%^&?_.-]{1,2}it\b/i,
  /\bsh[*!@#$%^&?_.-]t\b/i,
  /\bb[*!@#$%^&?_.-]tch\b/i,
  /\bd[*!@#$%^&?_.-]ck\b/i,
  /\bc[*!@#$%^&?_.-]nt\b/i,
  /\bp[*!@#$%^&?_.-]ssy\b/i,
  /\ba[*$]{2}\b/i,
];

function normalizeLeetspeak(input) {
  return input
    .normalize('NFKD')
    .replace(/[\u0300-\u036f\u200B-\u200D\uFEFF]/g, '')
    .toLowerCase()
    .replace(/([a-z0-9])[!*]+([a-z0-9])/g, '$1i$2')
    .replace(/@/g, 'a')
    .replace(/4/g, 'a')
    .replace(/3/g, 'e')
    .replace(/1/g, 'i')
    .replace(/0/g, 'o')
    .replace(/\$/g, 's')
    .replace(/7/g, 't')
    .replace(/(.)\1{2,}/g, '$1$1');
}

export function moderateChatMessage(rawText) {
  if (typeof rawText !== 'string') {
    return { ok: false, reason: 'Message must be text.' };
  }
  const cleanText = rawText.replace(/\s+/g, ' ').trim();
  if (!cleanText) {
    return { ok: false, reason: 'Type a message before sending.' };
  }
  if (cleanText.length > 240) {
    return { ok: false, reason: 'Keep messages under 240 characters.' };
  }

  const lower = cleanText
    .normalize('NFKD')
    .replace(/[\u0300-\u036f\u200B-\u200D\uFEFF]/g, '')
    .toLowerCase();
  const normalized = normalizeLeetspeak(cleanText);

  // Block URLs, emails, and phone-number patterns to keep student accounts safe
  if (
    /https?:\/\/|www\.|\.(com|net|org|io|gg|xyz|tv|me|ly|co|app|dev|info|biz|site|online|uk|ru)\b/i.test(
      lower
    ) ||
    /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(lower) ||
    /\b\d{3}[-.\s]?\d{3}[-.\s]?\d{4}\b/.test(lower)
  ) {
    return {
      ok: false,
      reason: 'Links, emails, and phone numbers are blocked in MiloMath.',
    };
  }

  for (const pat of MASKED_PROFANITY_PATTERNS) {
    if (pat.test(lower)) {
      return {
        ok: false,
        reason: 'Keep MiloMath friendly! Bad words and mean language are blocked.',
      };
    }
  }

  for (const phrase of BLOCKED_PHRASES) {
    if (lower.includes(phrase) || normalized.includes(phrase)) {
      return {
        ok: false,
        reason: 'Keep MiloMath friendly! That message was blocked by the safety filter.',
      };
    }
  }

  const rawTokens = lower
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  const tokens = normalized
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

  for (const tok of [...rawTokens, ...tokens]) {
    const squashed = tok.replace(/(.)\1+/g, '$1');
    if (BLOCKED_EXACT_WORDS.has(tok) || BLOCKED_EXACT_WORDS.has(squashed)) {
      return {
        ok: false,
        reason: 'Keep MiloMath friendly! Bad words and mean language are blocked.',
      };
    }
  }

  const collapsedAll = normalized.replace(/[^a-z]/g, '');
  for (const bad of [
    'fuck',
    'shit',
    'bitch',
    'nigger',
    'nigga',
    'faggot',
    'cunt',
    'killyourself',
  ]) {
    if (collapsedAll.includes(bad)) {
      return {
        ok: false,
        reason: 'Keep MiloMath friendly! Bad words and mean language are blocked.',
      };
    }
  }

  return { ok: true, cleanText };
}
