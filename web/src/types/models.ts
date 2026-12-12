export type Domain = 'NUMERICAL_REASONING' | 'PATTERNING_ALGEBRAIC' | 'GEOMETRIC_SPATIAL';

export type VisualToolType =
  | 'NONE'
  | 'DOT_PLOT_MEAN'
  | 'FRACTION_BAR'
  | 'RATIO_TAPE'
  | 'EXPRESSION_TILES'
  | 'BALANCE_SCALE'
  | 'NUMBER_LINE_INEQUALITY'
  | 'POLYGON_NET'
  | 'INTEGER_NUMBER_LINE'
  | 'COORDINATE_PLANE';

export type QuestionKind =
  'MULTIPLE_CHOICE' | 'NUMERIC_INPUT' | 'COORDINATE_TAP' | 'NUMBER_LINE_PICK' | 'MULTI_PART';

export type MiloMood =
  'HYPED' | 'TEACHING' | 'CELEBRATING' | 'THINKING' | 'PLEADING' | 'FROZEN' | 'SAVAGE' | 'TRIP';

export type PaceState = 'AHEAD' | 'ON_TRACK' | 'CATCH_UP';

export type GradeBand = 'ELEMENTARY' | 'MIDDLE' | 'HIGH_SCHOOL' | 'COLLEGE_MATHEMATICIAN';

export interface TeachStep {
  headline: string;
  body: string;
  highlightFormula?: string | null;
  visualType: VisualToolType;
  visualConfig: Record<string, string>;
}

export interface WatchExampleStep {
  mathLine: string;
  coachSpeech: string;
  highlightNote?: string | null;
}

export interface CourseSpec {
  id: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  band: GradeBand;
  nextCourseId?: string | null;
  isAccelerated: boolean;
  examLabel: string;
  ixlGradeSlug: string;
}

export interface EcmsCalendarEvent {
  id: string;
  title: string;
  dateRangeLabel: string;
  startEpochDay: number;
  endEpochDay: number;
  isNoSchool: boolean;
  category: string;
}

export interface SchoolProfile {
  id: string;
  name: string;
  district: string;
  shortCode: string;
  bellStartHour: number;
  bellStartMinute: number;
  dismissalHour: number;
  dismissalMinute: number;
  defaultReminderHour: number;
  defaultExamEpochDay: number;
  defaultExamTargetMillis: number;
  defaultExamName: string;
  calendarUrl: string;
  defaultCourseId: string;
  pathwayCourseIds: string[];
  calendarEvents: EcmsCalendarEvent[];
}

export interface MathQuestion {
  id: string;
  unitId: number;
  lessonId: string;
  standardCode: string;
  domain: Domain;
  prompt: string;
  kind: QuestionKind;
  choices: string[];
  correctAnswer: string;
  secondaryPrompt?: string | null;
  secondaryChoices: string[];
  secondaryCorrectAnswer?: string | null;
  hint1: string;
  hint2: string;
  stepByStepExplanation: string[];
  visualType: VisualToolType;
  visualConfig: Record<string, string>;
  points: number;
  allowCalculator: boolean;
}

export interface LessonSpec {
  id: string;
  unitId: number;
  orderIndex: number;
  title: string;
  subtitle: string;
  standardCode: string;
  estimatedMinutes: number;
  teachSteps: TeachStep[];
  guidedQuestion: MathQuestion;
  practiceQuestions: MathQuestion[];
  pretestQuestions: MathQuestion[];
  ixlSkillName: string;
  ixlUrl: string;
  watchExampleTitle: string;
  watchExampleSteps: WatchExampleStep[];
  miloTipSpeech: string;
  allowCalculator: boolean;
}

export interface UnitSpec {
  id: number;
  title: string;
  subtitle: string;
  standardCodes: string;
  domain: Domain;
  accentHex: number;
  visualType: VisualToolType;
  lessons: LessonSpec[];
  testOutQuestions: MathQuestion[];
  miniTestQuestions: MathQuestion[];
}

export interface SavedDrawing {
  id: string;
  questionPrompt: string;
  lessonTitle: string;
  savedAtMillis: number;
  dataUrl: string;
  calcNotes: string[];
}

export interface PaceSummary {
  state: PaceState;
  daysUntilExam: number;
  daysUntilTargetFinish: number;
  remainingLessons: number;
  completedLessons: number;
  totalLessons: number;
  todayGoalMinutes: number;
  todayCompletedMinutes: number;
  daysDelta: number;
  headline: string;
  detail: string;
  miloMood: MiloMood;
  isWeekendBoost: boolean;
  isMiloFrozen: boolean;
  isTripMode: boolean;
  guiltHeadline: string;
  predictedFinishEpochDay: number;
  predictedDaysToFinish: number;
  lessonsPerDayVelocity: number;
  isAutoSchoolBreakTravel: boolean;
  autoBreakReason: string | null;
}

export interface BotRival {
  id: string;
  userId?: number;
  username?: string;
  name: string;
  badgeTag: string;
  weeklyXp: number;
  totalXp?: number;
  currentStreak?: number;
  equippedCharacterId?: string;
  isOnline?: boolean;
  isFriend?: boolean;
  isUser: boolean;
  personality: string;
}

export interface FriendProfile {
  requestId: number;
  userId: number;
  username: string;
  displayName: string;
  gradeLevel: string;
  weeklyXp: number;
  currentStreak: number;
  characterId: string;
  isOnline: boolean;
}

export interface FriendRequestItem {
  requestId: number;
  userId: number;
  username: string;
  displayName: string;
  gradeLevel: string;
  characterId: string;
}

export interface FriendsOverview {
  friends: FriendProfile[];
  incoming: FriendRequestItem[];
  outgoing: FriendRequestItem[];
}

export interface UserSearchResult {
  userId: number;
  username: string;
  displayName: string;
  gradeLevel: string;
  weeklyXp: number;
  relation: 'none' | 'friends' | 'incoming' | 'outgoing';
}

export interface BossRaidState {
  level: number;
  name: string;
  emoji: string;
  motto: string;
  maxHp: number;
  hp: number;
  defeatedCount: number;
  recentHits: { id: string; userId: number; displayName: string; damage: number; at: number }[];
  topContributors: { userId: number; displayName: string; characterId: string; damage: number }[];
}

export interface GoldRushState {
  roundId: number;
  endsAt: number;
  secondsRemaining: number;
  leaderboard: {
    userId: number;
    username: string;
    displayName: string;
    characterId: string;
    gold: number;
    revives: number;
  }[];
  lastWinners: { userId: number; displayName: string; gold: number }[];
}

export interface SnowSlopeState {
  activeRiders: { userId: number; displayName: string; distance: number; sledId: string }[];
  topScores: {
    userId: number;
    username: string;
    displayName: string;
    bestScore: number;
    totalRuns: number;
  }[];
}

export interface MultiplayerRoomSummary {
  code: string;
  hostUserId: number;
  hostName: string;
  courseId: string;
  topicLabel: string;
  questionCount: number;
  isPublic: boolean;
  status: 'lobby' | 'playing' | 'finished';
  playerCount: number;
}

export interface MultiplayerRoomPlayer {
  userId: number;
  username: string;
  displayName: string;
  characterId: string;
  answered: number;
  correct: number;
  score: number;
  finished: boolean;
}

export interface MultiplayerRoomState {
  code: string;
  hostUserId: number;
  hostName: string;
  courseId: string;
  topicLabel: string;
  isPublic: boolean;
  status: 'lobby' | 'playing' | 'finished';
  startedAt: number | null;
  questionCount: number;
  questions: MathQuestion[];
  players: MultiplayerRoomPlayer[];
  reactions: { id: string; displayName: string; reaction: string }[];
}

export type ArcadeGameId = string;

export interface ChatMessageItem {
  id: string | number;
  channel: 'lounge' | 'dm' | 'group' | 'friends';
  channelKey: string;
  senderId: number;
  recipientId: number | null;
  groupId?: number | null;
  senderUsername: string;
  senderName: string;
  senderChar: string;
  body: string;
  createdAt: number;
  expiresAt?: number;
}

export interface ChatGroupMember {
  userId: number;
  username: string;
  displayName: string;
  isOnline: boolean;
}

export interface ChatGroupItem {
  id: number;
  name: string;
  createdBy: number;
  createdAt: number;
  members: ChatGroupMember[];
}

export interface PufferRoomSummary {
  code: string;
  hostName: string;
  status: 'waiting' | 'playing' | 'finished';
  isPublic: boolean;
  playerCount: number;
}

export interface PufferRoomState {
  code: string;
  hostUserId: number;
  isPublic: boolean;
  status: 'waiting' | 'playing' | 'finished';
  roundIndex: number;
  passCount: number;
  activeUserId: number;
  fuseEndsAt: number;
  usedAnswers: string[];
  winnerUserId: number | null;
  lastEvent: string;
  players: {
    userId: number;
    displayName: string;
    fishId: string;
    lives: number;
    rarityMeter: number;
  }[];
}

export interface ChessRoomSummary {
  code: string;
  whiteName: string;
  blackName: string | null;
  timeControlSec: number;
  status: 'waiting' | 'playing' | 'finished';
  isPublic: boolean;
  turn: 'w' | 'b';
  moveCount: number;
}

export interface ChessRoomState {
  code: string;
  whiteUserId: number;
  whiteName: string;
  whiteChar: string;
  blackUserId: number | null;
  blackName: string | null;
  blackChar: string | null;
  fen: string;
  turn: 'w' | 'b';
  moveCount: number;
  lastMove: { from: string; to: string } | null;
  moves: string[];
  isCheck: boolean;
  isCheckmate: boolean;
  isDraw: boolean;
  winner: 'w' | 'b' | 'draw' | null;
  status: 'waiting' | 'playing' | 'finished';
  timeControlSec: number;
  whiteMs: number;
  blackMs: number;
  isPublic: boolean;
  reactions: { id: string; displayName: string; reaction: string }[];
}

export interface WaygroundGameProgress {
  level: number;
  wins: number;
  bestScore: number;
  totalSolved: number;
  bestStreak: number;
  tierLabel: string;
  updatedAt: number;
}

export interface OthelloRoomSummary {
  code: string;
  blackName: string;
  whiteName: string | null;
  status: 'waiting' | 'playing' | 'finished';
  isPublic: boolean;
  turn: 1 | 2;
  moveCount: number;
}

export interface OthelloRoomState {
  code: string;
  blackUserId: number;
  blackName: string;
  whiteUserId: number | null;
  whiteName: string | null;
  board: number[]; // 64 cells: 0 empty, 1 black, 2 white
  turn: 1 | 2;
  moveCount: number;
  lastMove: number | null;
  status: 'waiting' | 'playing' | 'finished';
  winner: 1 | 2 | 'draw' | null;
  isPublic: boolean;
  lastEvent: string;
}

export interface DuelRoomSummary {
  code: string;
  hostName: string;
  topicLabel: string;
  status: 'waiting' | 'playing' | 'finished';
  isPublic: boolean;
  playerCount: number;
}

export interface DuelRoomState {
  code: string;
  topicLabel: string;
  isPublic: boolean;
  status: 'waiting' | 'playing' | 'finished';
  turnUserId: number;
  winnerUserId: number | null;
  players: {
    userId: number;
    displayName: string;
    characterId: string;
    hp: number;
    maxHp: number;
    shield: number;
  }[];
  log: string[];
}

export interface GameLeaderboardEntry {
  userId: number;
  username: string;
  displayName: string;
  bestScore: number;
  totalRuns: number;
}

export interface TrendingGameStat {
  gameId: string;
  players: number;
  totalRuns: number;
  livePlayers: number;
}

export interface ArcadeOverview {
  onlineCount: number;
  boss: BossRaidState;
  goldRush: GoldRushState;
  publicRooms: MultiplayerRoomSummary[];
  chessRooms?: ChessRoomSummary[];
  duelRooms?: DuelRoomSummary[];
  pufferRooms?: PufferRoomSummary[];
  othelloRooms?: OthelloRoomSummary[];
  liveArenaCounts?: Record<string, number>;
  trendingGames?: TrendingGameStat[];
}

export interface BadgeSpec {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
}

export interface UserAccount {
  id: number;
  username: string;
  displayName: string;
  gradeLevel: string;
  schoolId: string;
  activeCourseId: string;
  dailyGoalMinutes: number;
  isAdmin?: boolean;
}

export interface AdminInviteItem {
  id: number;
  codePreview: string;
  note: string;
  maxUses: number;
  usesCount: number;
  expiresAt: number | null;
  revokedAt: number | null;
  createdAt: number;
  usedByUsername: string | null;
}

export interface AdminMemberSummary {
  id: number;
  username: string;
  displayName: string;
  gradeLevel: string;
  isAdmin: boolean;
  createdAt: number;
}

export interface AdminInvitesOverview {
  invites: AdminInviteItem[];
  users: AdminMemberSummary[];
}

export interface UserProgressSnapshot {
  totalXp: number;
  weeklyXp: number;
  weeklyEpochWeek: number;
  currentStreak: number;
  longestStreak: number;
  streakFreezes: number;
  lastCompletedEpochDay: number | null;
  todayCompletedMinutes: number;
  todayEpochDay: number;
  examEpochDay: number;
  examTargetEpochMillis: number;
  darkThemePref: boolean | null;
  completedLessonStars: Record<string, number>;
  testedOutUnits: number[];
  unitAccuracy: Record<number, number>;
  lessonAttemptAccuracy: Record<string, number>;
  unlockedBadges: string[];
  focusUnitIds: number[];
  focusLessonIds: string[];
  bestMilestonesPercent: number | null;
  lastPlacementPercent: number | null;
  hasCompletedPlacement: boolean;
  gems: number;
  tripModeEnabled: boolean;
  tripModeEndEpochDay: number | null;
  isMiloFrozen: boolean;
  activeCourseId: string;
  selectedSchoolId: string;
  autoSchoolBreakTravelEnabled: boolean;
  activeStudyEpochDays: number[];
  savedDrawings: SavedDrawing[];
  saveRevision: number;
  lastSavedEpochMillis: number;
  displayName?: string;
  gradeLevelLabel?: string;
  dailyGoalMinutes?: number;
  hasCompletedOnboarding?: boolean;
  accountUsername?: string | null;
  gamerUsername?: string | null;
  learnerAge?: number | null;
  arcadeMathSolvedToday?: number;
  arcadeMathStreakEpochDay?: number;
  waygroundStats?: Record<string, WaygroundGameProgress>;
  ownedItems: string[];
  equippedThemeId: string;
  equippedCharacterId: string;
  equippedFishId: string;
  claimedChestIds: string[];
}
