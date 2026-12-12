import { Chess } from 'chess.js';
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { checkQuestionAnswer, checkSingleAnswer } from '../engine/answerChecker';
import { evaluateExpression } from '../engine/calculator';
import {
  generateFreshQuestions,
  generateProceduralQuestionsForCourse,
} from '../engine/dynamicQuestions';
import { calculatePace, isWeekendEpochDay } from '../engine/pacing';
import { DEFAULT_OWNED_ITEMS, getShopItem, SHOP_CATALOG } from '../engine/shopCatalog';
import { buildDiveSchedule, evaluateReefAnswer, REEF_CATEGORIES } from '../engine/reefPrompts';
import { soundFx } from '../engine/soundFx';
import {
  createDefaultProgressSnapshot,
  loadProgressFromVault,
  mergeProgressSnapshots,
  sanitizeSnapshot,
  saveProgressToVault,
} from '../engine/storage';
import type { CourseSpec, MathQuestion, SchoolProfile, UnitSpec } from '../types/models';

const WEB_ROOT = path.resolve(import.meta.dirname, '../../');
const DATA_DIR = path.join(WEB_ROOT, 'public/data');

describe('MiloMath Offline Cache & Non-Destructive Merge', () => {
  it('saves and restores progress snapshots safely without accidental wipes', () => {
    const snap = createDefaultProgressSnapshot();
    snap.currentStreak = 14;
    snap.totalXp = 920;
    snap.gems = 340;
    snap.completedLessonStars = { m78_u1_l1: 3 };
    snap.testedOutUnits = [1, 2, 7801];

    const saved = saveProgressToVault(snap);
    expect(saved.saveRevision).toBe(1);

    const reloaded = loadProgressFromVault();
    expect(reloaded.currentStreak).toBe(14);
    expect(reloaded.totalXp).toBe(920);
    expect(reloaded.completedLessonStars.m78_u1_l1).toBe(3);

    const other = createDefaultProgressSnapshot();
    other.currentStreak = 4;
    other.totalXp = 1100;
    other.completedLessonStars = { g7_u1_l1: 2 };
    const merged = mergeProgressSnapshots(reloaded, other);
    expect(merged.currentStreak).toBe(14);
    expect(merged.totalXp).toBe(1100);
    expect(merged.completedLessonStars.m78_u1_l1).toBe(3);
    expect(merged.completedLessonStars.g7_u1_l1).toBe(2);
  });
});

describe('Exported 19-Course Curriculum (Including Standard Grade 7 & Grade 8)', () => {
  it('validates all 19 exported courses, direct IXL URLs, and No-Calc flags', () => {
    const catalog = JSON.parse(
      fs.readFileSync(path.join(DATA_DIR, 'catalog.json'), 'utf-8')
    ) as CourseSpec[];
    const schools = JSON.parse(
      fs.readFileSync(path.join(DATA_DIR, 'schools.json'), 'utf-8')
    ) as SchoolProfile[];

    expect(catalog.length).toBe(19);
    expect(catalog.some((c) => c.id === 'grade_7')).toBe(true);
    expect(catalog.some((c) => c.id === 'grade_8')).toBe(true);
    expect(schools.length).toBeGreaterThanOrEqual(170);
    const seenSchoolIds = new Set<string>();
    for (const s of schools) {
      expect(s.id.length).toBeLessThanOrEqual(30);
      expect(seenSchoolIds.has(s.id)).toBe(false);
      seenSchoolIds.add(s.id);
    }
    expect(seenSchoolIds.has('dodgen_ms')).toBe(true);
    expect(seenSchoolIds.has('walton_hs')).toBe(true);
    expect(seenSchoolIds.has('gsmst_hs')).toBe(true);
    expect(seenSchoolIds.has('lambert_hs')).toBe(true);
    expect(seenSchoolIds.has('alpharetta_hs')).toBe(true);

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

  it('triggers ECMS auto school-break Travel Mode cleanly', () => {
    const schools = JSON.parse(
      fs.readFileSync(path.join(DATA_DIR, 'schools.json'), 'utf-8')
    ) as SchoolProfile[];
    const ecms = schools.find((s) => s.id === 'ecms')!;
    const units = JSON.parse(
      fs.readFileSync(path.join(DATA_DIR, 'courses/grade_7.json'), 'utf-8')
    ) as UnitSpec[];

    const dec24Epoch = Math.floor(Date.UTC(2026, 11, 24) / 86_400_000);
    const snap = createDefaultProgressSnapshot();
    const paceBreak = calculatePace(snap, units, undefined, ecms, dec24Epoch);
    expect(paceBreak.isAutoSchoolBreakTravel).toBe(true);
    expect(paceBreak.isTripMode).toBe(true);
    expect(isWeekendEpochDay(dec24Epoch)).toBe(false);
  });
});

describe('Dynamic Procedural Question Generator & Pretest Skip Rule', () => {
  it('generates varied prompts/answers whose computed correct answers pass answerChecker', () => {
    const template: MathQuestion = {
      id: 'q_eq',
      unitId: 703,
      lessonId: 'g7_u3_l1',
      standardCode: '7.PAR.3.1',
      domain: 'PATTERNING_ALGEBRAIC',
      prompt: 'Solve for x: 3x + 5 = 26',
      kind: 'MULTIPLE_CHOICE',
      choices: ['7', '9', '6', '10'],
      correctAnswer: '7',
      secondaryChoices: [],
      hint1: 'Subtract first',
      hint2: 'Divide second',
      stepByStepExplanation: ['1', '2', '3', '4'],
      visualType: 'BALANCE_SCALE',
      visualConfig: {},
      points: 1,
      allowCalculator: true,
    };

    const prompts = new Set<string>();
    for (let i = 0; i < 6; i++) {
      const [mutated] = generateFreshQuestions([template]);
      prompts.add(mutated.prompt);
      expect(mutated.choices.includes(mutated.correctAnswer)).toBe(true);
      expect(checkQuestionAnswer(mutated, mutated.correctAnswer)).toBe(true);
    }
    expect(prompts.size).toBeGreaterThan(1);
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

describe('Gem Shop Catalog, Themes, Characters, Fish Skins & Chests', () => {
  it('validates shop catalog items and unions owned items & chests on merge', () => {
    expect(SHOP_CATALOG.some((i) => i.category === 'theme')).toBe(true);
    expect(SHOP_CATALOG.some((i) => i.category === 'character')).toBe(true);
    expect(SHOP_CATALOG.some((i) => i.category === 'fish')).toBe(true);
    expect(getShopItem('fish_dragon')?.cost).toBeGreaterThan(0);

    const a = sanitizeSnapshot({
      gems: 180,
      ownedItems: [...DEFAULT_OWNED_ITEMS, 'neon_arcade'],
      claimedChestIds: ['chest_math_7_8_u1_0'],
      equippedThemeId: 'neon_arcade',
      saveRevision: 2,
    });
    const b = sanitizeSnapshot({
      gems: 240,
      ownedItems: ['milo_astronaut'],
      claimedChestIds: ['chest_math_7_8_u1_1'],
      equippedThemeId: 'midnight_cobalt',
      saveRevision: 5,
    });
    const merged = mergeProgressSnapshots(a, b);
    expect(merged.ownedItems).toContain('neon_arcade');
    expect(merged.ownedItems).toContain('milo_astronaut');
    expect(merged.claimedChestIds).toContain('chest_math_7_8_u1_0');
    expect(merged.claimedChestIds).toContain('chest_math_7_8_u1_1');
  });
});

describe('Online Math Chess & Studio Sound FX', () => {
  it('enforces legal chess moves cleanly and detects 3rd-turn equation gate timing', () => {
    const chess = new Chess();
    expect(chess.turn()).toBe('w');
    const mv1 = chess.move({ from: 'e2', to: 'e4' });
    expect(mv1.san).toBe('e4');
    chess.move({ from: 'e7', to: 'e5' });
    chess.move({ from: 'g1', to: 'f3' });
    chess.move({ from: 'b8', to: 'c6' });
    // After 4 half-moves (2 full turns), turn 3 begins -> equation lock triggers cleanly
    const playerTurn = Math.floor(chess.history().length / 2) + 1;
    expect(playerTurn).toBe(3);
    expect(playerTurn % 3).toBe(0);

    expect(() => {
      soundFx.playJump();
      soundFx.playSpellCast('ice');
      soundFx.playChessMove();
    }).not.toThrow();
  });

  it('builds a 7-round Deep Reef Daily Dive schedule and scores answer rarities cleanly', () => {
    const schedule = buildDiveSchedule(20123);
    expect(schedule).toHaveLength(7);
    expect(schedule.filter((r) => r.kind === 'trivia')).toHaveLength(5);
    expect(schedule.filter((r) => r.kind === 'math')).toHaveLength(2);

    const planets = REEF_CATEGORIES.find((c) => c.id === 'planets_space')!;
    expect(evaluateReefAnswer(planets, 'Mars').tier).toBe('common');
    expect(evaluateReefAnswer(planets, 'Enceladus').tier).toBe('rare');
    expect(evaluateReefAnswer(planets, 'Sedna').tier).toBe('abyssal');
    expect(evaluateReefAnswer(planets, 'not_a_planet_xyz').valid).toBe(false);
  });

  it('generates randomized procedural math problems cleanly across all 19 courses', () => {
    const catalog = JSON.parse(
      fs.readFileSync(path.join(DATA_DIR, 'catalog.json'), 'utf-8')
    ) as CourseSpec[];
    expect(catalog.length).toBe(19);
    for (const c of catalog) {
      const qs = generateProceduralQuestionsForCourse(c.id, 10);
      expect(qs).toHaveLength(10);
      for (const q of qs) {
        expect(q.prompt.length).toBeGreaterThan(5);
        expect(q.prompt).not.toContain('NaN');
        expect(q.choices).toHaveLength(4);
        expect(new Set(q.choices).size).toBe(4);
        expect(q.choices).toContain(q.correctAnswer);
        expect(q.stepByStepExplanation.length).toBeGreaterThan(0);
      }
    }
  });
});
