import { describe, expect, it } from 'vitest';
import {
  ARCADE_CATALOG,
  TOTAL_ARCADE_GAMES,
  getCatalogEntry,
  recommendGamesFromQuiz,
} from '../arcadeCatalog';

describe('arcadeCatalog', () => {
  it('contains at least 116 total playable games with valid unique slugs and iframe paths', () => {
    expect(TOTAL_ARCADE_GAMES).toBeGreaterThanOrEqual(116);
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

    // Verify Agar.io & Slither.io support live_arena, and bot games have online_rival_lobby
    expect(getCatalogEntry('agar_io')?.multiplayerMode).toBe('live_arena');
    expect(getCatalogEntry('slither_io')?.multiplayerMode).toBe('live_arena');
    expect(getCatalogEntry('ljs_pong')?.hasBots).toBe(true);
    expect(getCatalogEntry('ljs_pong')?.multiplayerMode).toBe('online_rival_lobby');
  });

  it('recommends 6 personalized games from Game Finder Quiz answers', () => {
    const onlineAction = recommendGamesFromQuiz({
      mood: 'action',
      social: 'online_bots',
      pace: 'fast_reflex',
      style: 'modern_arena',
    });
    expect(onlineAction).toHaveLength(6);
    expect(onlineAction[0].matchPercent).toBeGreaterThanOrEqual(80);
    expect(onlineAction.some((r) => r.id === 'agar_io' || r.id === 'slither_io')).toBe(true);

    const puzzleRelaxed = recommendGamesFromQuiz({
      mood: 'puzzle',
      social: 'either',
      pace: 'chill_brain',
      style: 'number_logic',
    });
    expect(puzzleRelaxed).toHaveLength(6);
    expect(new Set(puzzleRelaxed.map((r) => r.id)).size).toBe(6);
  });
});
