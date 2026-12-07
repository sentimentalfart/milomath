import type { BadgeSpec, BotRival, UserProgressSnapshot } from '../types/models';

export const LEAGUE_TIERS = [
  'Bronze Circuit',
  'Silver Compass',
  'Gold Theorem',
  'Cobalt Vector',
  'Diamond Olympiad',
];

export function buildWeeklyLeaderboard(snapshot: UserProgressSnapshot): {
  tierName: string;
  entries: BotRival[];
} {
  const tierIdx = Math.min(LEAGUE_TIERS.length - 1, Math.floor(snapshot.totalXp / 350));
  const scale = 1 + tierIdx * 0.45;

  const bots: BotRival[] = [
    {
      id: 'bot_maya',
      name: 'Maya_ECMS',
      badgeTag: '7/8 Ace',
      weeklyXp: Math.round(165 * scale),
      isUser: false,
      personality: 'Never misses a ratio drill',
    },
    {
      id: 'bot_leo',
      name: 'LeoCalcul8r',
      badgeTag: 'Speedster',
      weeklyXp: Math.round(130 * scale),
      isUser: false,
      personality: 'Mental math specialist',
    },
    {
      id: 'bot_priya',
      name: 'PriyaPi',
      badgeTag: 'Wildcat',
      weeklyXp: Math.round(105 * scale),
      isUser: false,
      personality: 'Wheeler STEM bound',
    },
    {
      id: 'bot_omar',
      name: 'OmarVectors',
      badgeTag: 'Focused',
      weeklyXp: Math.round(80 * scale),
      isUser: false,
      personality: 'Nightly scratchpad drawer',
    },
    {
      id: 'bot_chloe',
      name: 'ChloeSteps',
      badgeTag: 'Steady',
      weeklyXp: Math.round(55 * scale),
      isUser: false,
      personality: 'Always watches worked examples',
    },
  ];

  const userRow: BotRival = {
    id: 'user_self',
    name: 'You (Milo Scholar)',
    badgeTag: `${snapshot.currentStreak}d Streak`,
    weeklyXp: snapshot.weeklyXp,
    isUser: true,
    personality: 'Your live weekly score',
  };

  const entries = [...bots, userRow].sort((a, b) => b.weeklyXp - a.weeklyXp);
  return {
    tierName: LEAGUE_TIERS[tierIdx],
    entries,
  };
}

export function evaluateBadges(snapshot: UserProgressSnapshot): BadgeSpec[] {
  const completedCount = Object.keys(snapshot.completedLessonStars).length;
  const threeStarCount = Object.values(snapshot.completedLessonStars).filter((s) => s >= 3).length;

  return [
    {
      id: 'first_spark',
      title: 'First Spark',
      description: 'Complete your first math lesson.',
      unlocked: completedCount >= 1 || snapshot.totalXp > 0,
    },
    {
      id: 'streak_3',
      title: '3-Day Momentum',
      description: 'Keep a 3-day learning streak alive.',
      unlocked: snapshot.longestStreak >= 3 || snapshot.currentStreak >= 3,
    },
    {
      id: 'streak_7',
      title: 'Full Week Warrior',
      description: 'Reach a 7-day unbroken streak.',
      unlocked: snapshot.longestStreak >= 7 || snapshot.currentStreak >= 7,
    },
    {
      id: 'perfectionist',
      title: 'Three-Star Craft',
      description: 'Earn 3 stars on at least 5 lessons.',
      unlocked: threeStarCount >= 5,
    },
    {
      id: 'unit_skipper',
      title: 'Fast-Track Master',
      description: 'Test out of an entire unit at 80%+.',
      unlocked: snapshot.testedOutUnits.length >= 1,
    },
    {
      id: 'artist_scratch',
      title: 'Scratchpad Architect',
      description: 'Save a worked math drawing to your gallery.',
      unlocked: snapshot.savedDrawings.length >= 1,
    },
    {
      id: 'xp_500',
      title: 'Half-K Scholar',
      description: 'Collect 500 lifetime XP.',
      unlocked: snapshot.totalXp >= 500,
    },
    {
      id: 'exam_Ace',
      title: 'Exam Ready',
      description: 'Score 90%+ on a full Cumulative or Milestones exam.',
      unlocked: (snapshot.bestMilestonesPercent ?? 0) >= 90,
    },
  ];
}
