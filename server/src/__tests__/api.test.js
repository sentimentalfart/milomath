import { beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../index.js';

let app;

beforeAll(() => {
  process.env.JWT_SECRET = 'test_jwt_secret_minimum_thirty_two_characters_long_123';
  ({ app } = createApp({ dbPath: ':memory:' }));
});

describe('MiloMath Hardened Backend API', () => {
  it('returns ok on /api/health', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true });
  });

  it('registers, logs in, prevents duplicate usernames, syncs progress, and serves leaderboard', async () => {
    const reg = await request(app).post('/api/auth/register').send({
      username: 'elliot_test',
      password: 'strong_password_123',
      displayName: 'Elliot',
      gradeLevel: '7th Grade',
      schoolId: 'ecms',
      activeCourseId: 'math_7_8',
      dailyGoalMinutes: 10,
      initialProgress: { totalXp: 50, weeklyXp: 50, currentStreak: 2, saveRevision: 1 },
    });

    expect(reg.status).toBe(201);
    expect(reg.body.token).toBeTruthy();
    expect(reg.body.user.username).toBe('elliot_test');

    // Duplicate registration rejected
    const dup = await request(app).post('/api/auth/register').send({
      username: 'elliot_test',
      password: 'strong_password_123',
      displayName: 'Elliot 2',
      gradeLevel: '7th Grade',
      schoolId: 'ecms',
      activeCourseId: 'math_7_8',
    });
    expect(dup.status).toBe(409);

    // Bad password rejected
    const badLogin = await request(app).post('/api/auth/login').send({
      username: 'elliot_test',
      password: 'wrong_password',
    });
    expect(badLogin.status).toBe(401);

    // Valid login succeeds
    const goodLogin = await request(app).post('/api/auth/login').send({
      username: 'elliot_test',
      password: 'strong_password_123',
    });
    expect(goodLogin.status).toBe(200);
    const token = goodLogin.body.token;

    // Unauthenticated /api/auth/me rejected
    const unauth = await request(app).get('/api/auth/me');
    expect(unauth.status).toBe(401);

    // Sync higher progress cleanly
    const put = await request(app)
      .put('/api/progress')
      .set('Authorization', `Bearer ${token}`)
      .send({
        profile: { activeCourseId: 'grade_8', dailyGoalMinutes: 15 },
        progress: {
          totalXp: 140,
          weeklyXp: 140,
          currentStreak: 3,
          saveRevision: 4,
          completedLessonStars: { g8_u1_l1: 3 },
        },
      });
    expect(put.status).toBe(200);
    expect(put.body.user.activeCourseId).toBe('grade_8');
    expect(put.body.progress.totalXp).toBe(140);

    // Leaderboard includes user
    const lb = await request(app)
      .get('/api/leaderboard')
      .set('Authorization', `Bearer ${token}`);
    expect(lb.status).toBe(200);
    expect(lb.body.entries.length).toBeGreaterThanOrEqual(1);
    expect(lb.body.entries[0].isUser).toBe(true);
    expect(lb.body.entries[0].weeklyXp).toBe(140);
  });

  it('supports 2-player online leaderboard, friend requests, Gem Shop purchase/equip, and 24/7 arcade scores', async () => {
    const regA = await request(app).post('/api/auth/register').send({
      username: 'player_alpha',
      password: 'password_alpha_1',
      displayName: 'Alpha',
      gradeLevel: '7th Grade',
      schoolId: 'ecms',
      activeCourseId: 'grade_7',
      initialProgress: { gems: 300, totalXp: 200, weeklyXp: 200 },
    });
    expect(regA.status).toBe(201);
    const tokenA = regA.body.token;

    const regB = await request(app).post('/api/auth/register').send({
      username: 'player_beta',
      password: 'password_beta_1',
      displayName: 'Beta',
      gradeLevel: '8th Grade',
      schoolId: 'ecms',
      activeCourseId: 'grade_8',
      initialProgress: { gems: 50, totalXp: 90, weeklyXp: 90 },
    });
    expect(regB.status).toBe(201);
    const tokenB = regB.body.token;

    // 2-player real leaderboard (no fake filler bots)
    const lbGlobal = await request(app)
      .get('/api/leaderboard?scope=global')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(lbGlobal.status).toBe(200);
    expect(lbGlobal.body.entries.every((e) => e.userId > 0)).toBe(true);

    // Friend search + request + accept
    const search = await request(app)
      .get('/api/friends/search?q=beta')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(search.status).toBe(200);
    expect(search.body.results.some((r) => r.username === 'player_beta')).toBe(true);

    const reqFriend = await request(app)
      .post('/api/friends/request')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ username: 'player_beta' });
    expect(reqFriend.status).toBe(201);

    const bInbox = await request(app)
      .get('/api/friends')
      .set('Authorization', `Bearer ${tokenB}`);
    expect(bInbox.status).toBe(200);
    expect(bInbox.body.incoming.length).toBe(1);
    const requestId = bInbox.body.incoming[0].requestId;

    const accept = await request(app)
      .post('/api/friends/respond')
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ requestId, action: 'accept' });
    expect(accept.status).toBe(200);

    const lbFriends = await request(app)
      .get('/api/leaderboard?scope=friends')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(lbFriends.status).toBe(200);
    expect(lbFriends.body.entries.length).toBe(2);

    // Shop purchase & equip (plus insufficient gems rejection)
    const buyTheme = await request(app)
      .post('/api/shop/purchase')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ itemId: 'neon_arcade' });
    expect(buyTheme.status).toBe(200);
    expect(buyTheme.body.progress.gems).toBe(180);
    expect(buyTheme.body.progress.equippedThemeId).toBe('neon_arcade');

    const tooExpensive = await request(app)
      .post('/api/shop/purchase')
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ itemId: 'milo_golden' });
    expect(tooExpensive.status).toBe(400);

    // Arcade overview & high score persistence (Deep Reef Daily Dive + Tower Defense)
    const scoreRes = await request(app)
      .post('/api/arcade/score')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        gameId: 'deep_reef_daily',
        score: 7450,
        revivesCompleted: 0,
        earnedXp: 35,
        earnedGems: 15,
      });
    expect(scoreRes.status).toBe(200);
    expect(scoreRes.body.bestScore).toBe(7450);

    const overview = await request(app)
      .get('/api/arcade/overview')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(overview.status).toBe(200);
    expect(overview.body.boss.name).toBeTruthy();
    expect(Array.isArray(overview.body.pufferRooms)).toBe(true);

    // Fish Skin shop unlock & equip
    const buyFish = await request(app)
      .post('/api/shop/purchase')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ itemId: 'fish_puffer' });
    expect(buyFish.status).toBe(200);
    expect(buyFish.body.progress.equippedFishId).toBe('fish_puffer');

    // Moderated Friendly Chat (blocks profanity + links; allows friendly lounge & friend DM)
    const blockedProfanity = await request(app)
      .post('/api/chat/send')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ channel: 'lounge', text: 'you are an idiot!' });
    expect(blockedProfanity.status).toBe(400);

    const blockedLink = await request(app)
      .post('/api/chat/send')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ channel: 'lounge', text: 'check out https://badlink.com' });
    expect(blockedLink.status).toBe(400);

    const goodLounge = await request(app)
      .post('/api/chat/send')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ channel: 'lounge', text: 'Good luck on the Daily Dive today!' });
    expect(goodLounge.status).toBe(201);

    const bUserRow = await request(app)
      .get('/api/friends')
      .set('Authorization', `Bearer ${tokenA}`);
    const betaId = bUserRow.body.friends[0].userId;

    const goodDm = await request(app)
      .post('/api/chat/send')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ channel: 'dm', friendUserId: betaId, text: 'Want to play Math Chess?' });
    expect(goodDm.status).toBe(201);

    const alphaId = regA.body.user.id;
    const dmHistory = await request(app)
      .get(`/api/chat/messages?channel=dm&friendUserId=${alphaId}`)
      .set('Authorization', `Bearer ${tokenB}`);
    expect(dmHistory.status).toBe(200);
    expect(dmHistory.body.messages.length).toBe(1);
    expect(dmHistory.body.messages[0].body).toBe('Want to play Math Chess?');

    // Spend gems inside game + fetch per-game leaderboard
    const spend = await request(app)
      .post('/api/arcade/spend-gems')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ amount: 25, reason: 'Sonar Hint' });
    expect(spend.status).toBe(200);
    expect(spend.body.progress.gems).toBe(30);

    const failSpend = await request(app)
      .post('/api/arcade/spend-gems')
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ amount: 150, reason: 'Too expensive' });
    expect(failSpend.status).toBe(400);

    const tdScore = await request(app)
      .post('/api/arcade/score')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        gameId: 'tower_defense',
        score: 18,
        revivesCompleted: 1,
        earnedXp: 40,
        earnedGems: 10,
      });
    expect(tdScore.status).toBe(200);

    const tdLb = await request(app)
      .get('/api/arcade/leaderboard/tower_defense')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(tdLb.status).toBe(200);
    expect(tdLb.body.entries[0].bestScore).toBe(18);
  });
});
