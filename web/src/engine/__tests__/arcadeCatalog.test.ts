import { describe, expect, it } from 'vitest';
import {
  ARCADE_CATALOG,
  TOTAL_ARCADE_GAMES,
  getCatalogEntry,
  recommendGamesFromQuiz,
} from '../arcadeCatalog';
import { ageDifficultyLabel, courseIdForAge } from '../storage';

describe('arcadeCatalog', () => {
  it('contains at least 122 total playable games with valid unique slugs and iframe paths', () => {
    expect(TOTAL_ARCADE_GAMES).toBeGreaterThanOrEqual(122);
    expect(ARCADE_CATALOG.length).toBeGreaterThanOrEqual(114);

    const seenIds = new Set<string>();
    const seenSrc = new Set<string>();

    for (const game of ARCADE_CATALOG) {
      expect(game.id).toMatch(/^[a-z0-9_]{2,40}$/);
      expect(seenIds.has(game.id)).toBe(false);
      seenIds.add(game.id);

      expect(game.iframeSrc.startsWith('./games/')).toBe(true);
      expect(seenSrc.has(game.iframeSrc)).toBe(false);
      seenSrc.add(game.iframeSrc);

      expect(getCatalogEntry(game.id)?.title).toBe(game.title);
    }

    expect(getCatalogEntry('agar_io')?.multiplayerMode).toBe('live_arena');
    expect(getCatalogEntry('slither_io')?.multiplayerMode).toBe('live_arena');
    expect(getCatalogEntry('ljs_pong')?.hasBots).toBe(true);
    expect(getCatalogEntry('ljs_pong')?.multiplayerMode).toBe('online_rival_lobby');
  });

  it('maps ages accurately across kindergarten to college math courses', () => {
    expect(courseIdForAge(5)).toBe('kindergarten');
    expect(courseIdForAge(13)).toBe('grade_7');
    expect(courseIdForAge(16)).toBe('wheeler_geometry');
    expect(courseIdForAge(19)).toBe('wheeler_ap_calc');
    expect(courseIdForAge(23)).toBe('mathematician_analysis');
    expect(ageDifficultyLabel(13)).toContain('7th Grade');
  });

  it('recommends 6 personalized games from Game Finder Quiz answers including Wayground & Othello', () => {
    const onlineAction = recommendGamesFromQuiz({
      mood: 'action',
      social: 'online_bots',
      pace: 'fast_reflex',
      style: 'modern_arena',
    });
    expect(onlineAction).toHaveLength(6);
    expect(onlineAction[0].matchPercent).toBeGreaterThanOrEqual(80);
    expect(
      onlineAction.some(
        (r) => r.id === 'agar_io' || r.id === 'slither_io' || r.id === 'wg_wayarena'
      )
    ).toBe(true);

    const strategyBoard = recommendGamesFromQuiz({
      mood: 'strategy_board',
      social: 'online_bots',
      pace: 'chill_brain',
      style: 'modern_arena',
    });
    expect(strategyBoard).toHaveLength(6);
    expect(strategyBoard.some((r) => r.id === 'math_othello' || r.id === 'math_chess')).toBe(true);
  });
});
