import type {
  CourseSpec,
  MathQuestion,
  SchoolProfile,
  UnitSpec,
  LessonSpec,
  UserProgressSnapshot,
} from '../types/models';
import { isCapstoneUnit } from './pacing';
import { generateProceduralQuestionsForCourse } from './dynamicQuestions';

const courseCache = new Map<string, UnitSpec[]>();
let catalogCache: CourseSpec[] | null = null;
let schoolsCache: SchoolProfile[] | null = null;

function dataUrl(relPath: string): string {
  const base = import.meta.env.BASE_URL || './';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}data/${relPath}`;
}

export async function fetchCatalogAndSchools(): Promise<{
  courses: CourseSpec[];
  schools: SchoolProfile[];
}> {
  if (catalogCache && schoolsCache) {
    return { courses: catalogCache, schools: schoolsCache };
  }
  const [catRes, schRes] = await Promise.all([
    fetch(dataUrl('catalog.json')),
    fetch(dataUrl('schools.json')),
  ]);
  if (!catRes.ok || !schRes.ok) {
    throw new Error('Failed to load MiloMath curriculum data.');
  }
  catalogCache = (await catRes.json()) as CourseSpec[];
  schoolsCache = (await schRes.json()) as SchoolProfile[];
  return { courses: catalogCache, schools: schoolsCache };
}

export async function fetchCourseUnits(courseId: string): Promise<UnitSpec[]> {
  const cached = courseCache.get(courseId);
  if (cached) return cached;

  const res = await fetch(dataUrl(`courses/${encodeURIComponent(courseId)}.json`));
  if (!res.ok) {
    throw new Error(`Failed to load course units for ${courseId}.`);
  }
  const units = (await res.json()) as UnitSpec[];
  courseCache.set(courseId, units);
  return units;
}

export function buildDailyLessons(
  units: UnitSpec[],
  progress: UserProgressSnapshot,
  maxLessons = 2
): LessonSpec[] {
  const ordered = units
    .filter((u) => !progress.testedOutUnits.includes(u.id))
    .flatMap((u) => u.lessons);
  const focusFirst = ordered.filter(
    (l) => progress.focusLessonIds.includes(l.id) && (progress.completedLessonStars[l.id] || 0) < 3
  );
  const incomplete = ordered.filter((l) => (progress.completedLessonStars[l.id] || 0) === 0);
  const pool = [...focusFirst, ...incomplete.filter((l) => !focusFirst.some((f) => f.id === l.id))];

  if (pool.length > 0) return pool.slice(0, maxLessons);
  return units.flatMap((u) => u.lessons).slice(0, maxLessons);
}

export function buildPlacementQuestions(units: UnitSpec[]): MathQuestion[] {
  const picked: MathQuestion[] = [];
  for (const unit of units) {
    if (isCapstoneUnit(unit)) continue;
    const candidate = unit.testOutQuestions[0] || unit.lessons[0]?.guidedQuestion;
    if (candidate) picked.push(candidate);
  }
  return picked.slice(0, 12);
}

export function buildWeeklyCumulativeQuestions(
  units: UnitSpec[],
  progress: UserProgressSnapshot,
  courseId?: string
): MathQuestion[] {
  const core = units.filter((u) => !isCapstoneUnit(u));
  const completedLessons = core
    .flatMap((u) => u.lessons)
    .filter(
      (l) =>
        (progress.completedLessonStars[l.id] || 0) > 0 || progress.testedOutUnits.includes(l.unitId)
    );
  const sourceLessons =
    completedLessons.length > 0 ? completedLessons : core.flatMap((u) => u.lessons).slice(0, 4);

  const questions: MathQuestion[] = [];
  for (const lesson of sourceLessons) {
    if (lesson.practiceQuestions[0]) questions.push(lesson.practiceQuestions[0]);
    if (questions.length >= 10) break;
  }
  if (courseId) {
    questions.push(...generateProceduralQuestionsForCourse(courseId, 5));
  }
  return questions.slice(0, 14);
}

export function buildFinalExamQuestions(units: UnitSpec[], courseId?: string): MathQuestion[] {
  const questions: MathQuestion[] = [];
  for (const unit of units) {
    for (const q of unit.miniTestQuestions.slice(0, 2)) {
      questions.push(q);
      if (questions.length >= 14) break;
    }
    if (questions.length >= 14) break;
  }
  if (courseId) {
    questions.push(...generateProceduralQuestionsForCourse(courseId, 6));
  }
  return questions.slice(0, 20);
}

export function buildWeakSpotLessons(
  units: UnitSpec[],
  progress: UserProgressSnapshot
): LessonSpec[] {
  const allLessons = units.flatMap((u) => u.lessons);
  return allLessons.filter((l) => {
    const acc = progress.lessonAttemptAccuracy[l.id];
    const inFocus = progress.focusLessonIds.includes(l.id);
    return inFocus || (acc !== undefined && acc < 0.78);
  });
}

export function buildUnlimitedPool(
  units: UnitSpec[],
  unitIdFilter: number | null,
  courseId?: string
): MathQuestion[] {
  const filteredUnits = unitIdFilter ? units.filter((u) => u.id === unitIdFilter) : units;
  const pool: MathQuestion[] = [];
  for (const u of filteredUnits) {
    for (const l of u.lessons) {
      pool.push(l.guidedQuestion, ...l.practiceQuestions, ...l.pretestQuestions);
    }
  }
  if (courseId) {
    pool.push(...generateProceduralQuestionsForCourse(courseId, 28));
  }
  return pool.sort(() => Math.random() - 0.5);
}
