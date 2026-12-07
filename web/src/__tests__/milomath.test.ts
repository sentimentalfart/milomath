import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { checkSingleAnswer } from '../engine/answerChecker';
import { evaluateExpression } from '../engine/calculator';
import { calculatePace, isWeekendEpochDay } from '../engine/pacing';
import {
  createDefaultProgressSnapshot,
  generateRestoreCode,
  loadProgressFromVault,
  mergeProgressSnapshots,
  parseRestoreCode,
  saveProgressToVault,
} from '../engine/storage';
import type { CourseSpec, SchoolProfile, UnitSpec } from '../types/models';

const WEB_ROOT = path.resolve(import.meta.dirname, '../../');
const DATA_DIR = path.join(WEB_ROOT, 'public/data');

describe('MiloMath Cookie Vault & Cross-Device Restore Code', () => {
  it('saves and loads large multi-course progress via chunked cookies and mirrors safely', () => {
    const snap = createDefaultProgressSnapshot();
    const bigStars: Record<string, number> = {};
    for (let i = 0; i < 85; i++) {
      bigStars[`course_unit_lesson_${i}`] = (i % 3) + 1;
    }
    snap.currentStreak = 14;
    snap.totalXp = 920;
    snap.gems = 340;
    snap.completedLessonStars = bigStars;
    snap.testedOutUnits = [1, 2, 7801];

    const { saved, cookieChunks } = saveProgressToVault(snap);
    expect(cookieChunks).toBeGreaterThanOrEqual(1);
    expect(saved.saveRevision).toBe(1);

    // Clear localStorage temporarily to prove chunked cookie assembly works on its own
    localStorage.clear();
    const reloadedFromCookie = loadProgressFromVault();
    expect(reloadedFromCookie.currentStreak).toBe(14);
    expect(reloadedFromCookie.totalXp).toBe(920);
    expect(reloadedFromCookie.gems).toBe(340);
    expect(reloadedFromCookie.completedLessonStars['course_unit_lesson_42']).toBe(1);
  });

  it('round-trips Restore Codes, rejects corrupted codes, and merges cleanly', () => {
    const base = createDefaultProgressSnapshot();
    base.currentStreak = 9;
    base.totalXp = 450;
    base.activeCourseId = 'math_7_8';
    base.completedLessonStars = { m78_u1_l1: 3 };

    const code = generateRestoreCode(base);
    expect(code.startsWith('MILO1-')).toBe(true);

    // Whitespace tolerance (e.g. wrapped across lines on phone)
    const parsed = parseRestoreCode(`  ${code.slice(0, 12)}\n${code.slice(12)}  `);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.snapshot.currentStreak).toBe(9);
      expect(parsed.snapshot.totalXp).toBe(450);
    }

    // Tamper 1 character -> CRC mismatch rejection
    const corrupted = `${code.slice(0, -1)}${code.endsWith('A') ? 'B' : 'A'}`;
    const bad = parseRestoreCode(corrupted);
    expect(bad.ok).toBe(false);

    // Non-destructive merge keeps higher progress from both devices
    const otherDevice = createDefaultProgressSnapshot();
    otherDevice.currentStreak = 4;
    otherDevice.totalXp = 600;
    otherDevice.completedLessonStars = { m78_u1_l2: 2 };
    const merged = mergeProgressSnapshots(base, otherDevice);
    expect(merged.currentStreak).toBe(9);
    expect(merged.totalXp).toBe(600);
    expect(merged.completedLessonStars.m78_u1_l1).toBe(3);
    expect(merged.completedLessonStars.m78_u1_l2).toBe(2);
  });
});

describe('Exported 17-Course Curriculum & School Profiles', () => {
  it('validates all 17 exported courses, direct IXL URLs, and No-Calc flags', () => {
    const catalog = JSON.parse(
      fs.readFileSync(path.join(DATA_DIR, 'catalog.json'), 'utf-8')
    ) as CourseSpec[];
    const schools = JSON.parse(
      fs.readFileSync(path.join(DATA_DIR, 'schools.json'), 'utf-8')
    ) as SchoolProfile[];

    expect(catalog.length).toBe(17);
    expect(schools.length).toBe(6);

    const seenUnitIds = new Set<number>();
    for (const c of catalog) {
      const units = JSON.parse(
        fs.readFileSync(path.join(DATA_DIR, `courses/${c.id}.json`), 'utf-8')
      ) as UnitSpec[];
      expect(units.length).toBeGreaterThan(0);

      for (const u of units) {
        expect(seenUnitIds.has(u.id)).toBe(false);
        seenUnitIds.add(u.id);
        for (const l of u.lessons) {
          expect(l.ixlUrl).not.toContain('/search?q=');
          expect(l.ixlUrl.startsWith('https://')).toBe(true);
          expect(l.pretestQuestions.length).toBe(3);
        }
      }
    }

    const grade6 = JSON.parse(
      fs.readFileSync(path.join(DATA_DIR, 'courses/grade_6.json'), 'utf-8')
    ) as UnitSpec[];
    const u1l1 = grade6.flatMap((u) => u.lessons).find((l) => l.id === 'u1_l1');
    expect(u1l1?.allowCalculator).toBe(false);
  });

  it('triggers ECMS auto school-break Travel Mode and dynamic finish prediction', () => {
    const schools = JSON.parse(
      fs.readFileSync(path.join(DATA_DIR, 'schools.json'), 'utf-8')
    ) as SchoolProfile[];
    const ecms = schools.find((s) => s.id === 'ecms')!;
    const units = JSON.parse(
      fs.readFileSync(path.join(DATA_DIR, 'courses/math_7_8.json'), 'utf-8')
    ) as UnitSpec[];

    const dec24Epoch = Math.floor(Date.UTC(2026, 11, 24) / 86_400_000);
    const snap = createDefaultProgressSnapshot();
    const paceBreak = calculatePace(snap, units, undefined, ecms, dec24Epoch);
    expect(paceBreak.isAutoSchoolBreakTravel).toBe(true);
    expect(paceBreak.isTripMode).toBe(true);
    expect(isWeekendEpochDay(dec24Epoch)).toBe(false);
  });
});

describe('Calculator & Math Answer Equivalence', () => {
  it('evaluates scientific expressions and checks math equivalences', () => {
    expect(evaluateExpression('2(3+4) + sqrt(81)').formattedDecimal).toBe('23');
    expect(evaluateExpression('sin(30) + cos(60)').formattedDecimal).toBe('1');
    expect(evaluateExpression('3/4').exactFraction).toBe('3/4');

    expect(checkSingleAnswer('1/2', '0.5')).toBe(true);
    expect(checkSingleAnswer('(-3, 4)', '-3,4')).toBe(true);
    expect(checkSingleAnswer('-2 >= x', 'x <= -2')).toBe(true);
    expect(checkSingleAnswer('x = 5', '5')).toBe(true);
  });
});
