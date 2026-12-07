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
  name: string;
  badgeTag: string;
  weeklyXp: number;
  isUser: boolean;
  personality: string;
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
}
