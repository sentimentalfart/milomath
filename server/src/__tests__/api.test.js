import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../index.js';

let app;
let db;
let realtimeHub;

const BOOTSTRAP_CODE = 'TEST_ADMIN_BOOTSTRAP_MINIMUM_32_CHARS_999';

beforeAll(() => {
  process.env.JWT_SECRET = 'test_jwt_secret_minimum_thirty_two_characters_long_123';
  process.env.ADMIN_BOOTSTRAP_CODE = BOOTSTRAP_CODE;
  ({ app, db, realtimeHub } = createApp({ dbPath: ':memory:' }));
});

afterAll(() => {
  realtimeHub?.close();
  db?.close();
});

describe('MiloMath Hardened Backend API', () => {
  it('returns ok and cross-origin CORP header on /api/health', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.headers['cross-origin-resource-policy']).toBe('cross-origin');
    expect(res.body).toEqual({ ok: true });
  });

  it('bootstraps single admin, issues invite codes, registers invited learners, syncs bounded progress, and supports ephemeral chat', async () => {
    // 1. Bootstrap first and only admin
    const regAdmin = await request(app).post('/api/auth/register').send({
      username: 'scholar_admin',
      password: 'StrongPassword!123',
      inviteCode: BOOTSTRAP_CODE,
      displayName: 'Admin Scholar',
      gradeLevel: '7th Grade',
      schoolId: 'ecms',
      activeCourseId: 'math_7_8',
      dailyGoalMinutes: 10,
    });

    expect(regAdmin.status).toBe(201);
    expect(regAdmin.body.user.isAdmin).toBe(true);
    expect(regAdmin.body.user.username).toBe('scholar_admin');
    const adminToken = regAdmin.body.token;

    // Duplicate registration rejected even with invite check
    const inv1Res = await request(app)
      .post('/api/admin/invites')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ note: 'Alpha buddy', maxUses: 1, expiresInHours: 24 });
    expect(inv1Res.status).toBe(201);
    const codeAlpha = inv1Res.body.code;
    expect(codeAlpha).toMatch(/^MILO-/);

    const dup = await request(app).post('/api/auth/register').send({
      username: 'scholar_admin',
      password: 'StrongPassword!123',
      inviteCode: codeAlpha,
      displayName: 'Dup',
      gradeLevel: '7th Grade',
      schoolId: 'ecms',
      activeCourseId: 'math_7_8',
    });
    expect(dup.status).toBe(409);

    // Register Scholar Alpha using invite code (non-admin)
    const regAlpha = await request(app).post('/api/auth/register').send({
      username: 'scholar_alpha',
      password: 'AlphaPassword!123',
      inviteCode: codeAlpha,
      displayName: 'Alpha',
      gradeLevel: '7th Grade',
      schoolId: 'ecms',
      activeCourseId: 'math_7_8',
    });
    expect(regAlpha.status).toBe(201);
    expect(regAlpha.body.user.isAdmin).toBe(false);
    const alphaToken = regAlpha.body.token;

    // Second invite for Beta
    const inv2Res = await request(app)
      .post('/api/admin/invites')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ note: 'Beta buddy', maxUses: 1, expiresInHours: 24 });
    expect(inv2Res.status).toBe(201);

    const regBeta = await request(app).post('/api/auth/register').send({
      username: 'scholar_beta',
      password: 'BetaPassword!123',
      inviteCode: inv2Res.body.code,
      displayName: 'Beta',
      gradeLevel: '8th Grade',
      schoolId: 'ecms',
      activeCourseId: 'grade_8',
    });
    expect(regBeta.status).toBe(201);
    const betaToken = regBeta.body.token;

    // Login succeeds for Alpha
    const loginAlpha = await request(app).post('/api/auth/login').send({
      username: 'scholar_alpha',
      password: 'AlphaPassword!123',
    });
    expect(loginAlpha.status).toBe(200);

    // Sync bounded progress cleanly
    const put = await request(app)
      .put('/api/progress')
      .set('Authorization', `Bearer ${alphaToken}`)
      .send({
        profile: { activeCourseId: 'grade_8', dailyGoalMinutes: 15 },
        progress: {
          totalXp: 140,
          weeklyXp: 140,
          gems: 160,
          currentStreak: 1,
          saveRevision: 2,
          completedLessonStars: { g8_u1_l1: 3 },
          gamerUsername: 'ProFox99',
          learnerAge: 13,
          waygroundStats: {
            wg_wayarena: {
              level: 3,
              wins: 2,
              bestScore: 1450,
              totalSolved: 18,
              bestStreak: 6,
              tierLabel: 'Mage',
              updatedAt: 1700000000000,
            },
          },
        },
      });
    expect(put.status).toBe(200);
    expect(put.body.user.activeCourseId).toBe('grade_8');
    expect(put.body.progress.totalXp).toBe(140);
    expect(put.body.progress.gems).toBe(160);
    expect(put.body.progress.gamerUsername).toBe('ProFox99');
    expect(put.body.progress.learnerAge).toBe(13);
    expect(put.body.progress.waygroundStats.wg_wayarena.bestScore).toBe(1450);

    // Friend search + request + accept
    const search = await request(app)
      .get('/api/friends/search?q=beta')
      .set('Authorization', `Bearer ${alphaToken}`);
    expect(search.status).toBe(200);
    expect(search.body.results.some((r) => r.username === 'scholar_beta')).toBe(true);

    const reqFriend = await request(app)
      .post('/api/friends/request')
      .set('Authorization', `Bearer ${alphaToken}`)
      .send({ username: 'scholar_beta' });
    expect(reqFriend.status).toBe(201);

    const betaInbox = await request(app)
      .get('/api/friends')
      .set('Authorization', `Bearer ${betaToken}`);
    const requestId = betaInbox.body.incoming[0].requestId;

    const accept = await request(app)
      .post('/api/friends/respond')
      .set('Authorization', `Bearer ${betaToken}`)
      .send({ requestId, action: 'accept' });
    expect(accept.status).toBe(200);

    // Leaderboard friends scope shows 2 players
    const lbFriends = await request(app)
      .get('/api/leaderboard?scope=friends')
      .set('Authorization', `Bearer ${alphaToken}`);
    expect(lbFriends.status).toBe(200);
    expect(lbFriends.body.entries.length).toBe(2);

    // Deep Reef score + shop fish purchase
    const scoreRes = await request(app)
      .post('/api/arcade/score')
      .set('Authorization', `Bearer ${alphaToken}`)
      .send({
        gameId: 'deep_reef_daily',
        score: 7450,
        revivesCompleted: 0,
        earnedXp: 35,
        earnedGems: 50,
      });
    expect(scoreRes.status).toBe(200);
    expect(scoreRes.body.bestScore).toBe(7450);

    const swarmScoreRes = await request(app)
      .post('/api/arcade/score')
      .set('Authorization', `Bearer ${alphaToken}`)
      .send({
        gameId: 'neon_survivors',
        score: 3250,
        revivesCompleted: 1,
        earnedXp: 25,
        earnedGems: 15,
      });
    expect(swarmScoreRes.status).toBe(200);
    expect(swarmScoreRes.body.bestScore).toBe(3250);

    const ossScoreRes = await request(app)
      .post('/api/arcade/score')
      .set('Authorization', `Bearer ${alphaToken}`)
      .send({
        gameId: 'radius_raid',
        score: 4800,
        revivesCompleted: 1,
        earnedXp: 30,
        earnedGems: 12,
      });
    expect(ossScoreRes.status).toBe(200);
    expect(ossScoreRes.body.bestScore).toBe(4800);

    const rrLb = await request(app)
      .get('/api/arcade/leaderboard/radius_raid')
      .set('Authorization', `Bearer ${alphaToken}`);
    expect(rrLb.status).toBe(200);
    expect(rrLb.body.entries.length).toBeGreaterThanOrEqual(1);
    expect(rrLb.body.entries[0].bestScore).toBe(4800);

    const agarScoreRes = await request(app)
      .post('/api/arcade/score')
      .set('Authorization', `Bearer ${alphaToken}`)
      .send({
        gameId: 'agar_io',
        score: 920,
        revivesCompleted: 1,
        earnedXp: 20,
        earnedGems: 8,
      });
    expect(agarScoreRes.status).toBe(200);
    expect(agarScoreRes.body.bestScore).toBe(920);

    const dinoScoreRes = await request(app)
      .post('/api/arcade/score')
      .set('Authorization', `Bearer ${alphaToken}`)
      .send({
        gameId: 'dino_run',
        score: 1450,
        revivesCompleted: 1,
        earnedXp: 25,
        earnedGems: 10,
      });
    expect(dinoScoreRes.status).toBe(200);
    expect(dinoScoreRes.body.bestScore).toBe(1450);

    // Expanded open-source catalog slugs (LittleJS, Simon Tatham Puzzles, 3D Shorts) + invalid slug rejection
    const ljsScoreRes = await request(app)
      .post('/api/arcade/score')
      .set('Authorization', `Bearer ${alphaToken}`)
      .send({
        gameId: 'ljs_astroblast',
        score: 2100,
        revivesCompleted: 0,
        earnedXp: 30,
        earnedGems: 12,
      });
    expect(ljsScoreRes.status).toBe(200);
    expect(ljsScoreRes.body.bestScore).toBe(2100);

    const puzScoreRes = await request(app)
      .post('/api/arcade/score')
      .set('Authorization', `Bearer ${alphaToken}`)
      .send({
        gameId: 'puz_bridges',
        score: 500,
        revivesCompleted: 0,
        earnedXp: 20,
        earnedGems: 8,
      });
    expect(puzScoreRes.status).toBe(200);
    expect(puzScoreRes.body.bestScore).toBe(500);

    const puzLb = await request(app)
      .get('/api/arcade/leaderboard/puz_bridges')
      .set('Authorization', `Bearer ${alphaToken}`);
    expect(puzLb.status).toBe(200);
    expect(puzLb.body.entries.length).toBeGreaterThanOrEqual(1);
    expect(puzLb.body.entries[0].bestScore).toBe(500);

    const badGamePost = await request(app)
      .post('/api/arcade/score')
      .set('Authorization', `Bearer ${alphaToken}`)
      .send({
        gameId: 'INVALID-ID!',
        score: 100,
      });
    expect(badGamePost.status).toBe(400);

    const badGameLb = await request(app)
      .get('/api/arcade/leaderboard/INVALID-ID!')
      .set('Authorization', `Bearer ${alphaToken}`);
    expect(badGameLb.status).toBe(400);

    const buyFish = await request(app)
      .post('/api/shop/purchase')
      .set('Authorization', `Bearer ${alphaToken}`)
      .send({ itemId: 'fish_puffer' });
    expect(buyFish.status).toBe(200);
    expect(buyFish.body.progress.equippedFishId).toBe('fish_puffer');

    // 1-hour volatile RAM friendly chat + DMs + Private Groups
    const blockedProfanity = await request(app)
      .post('/api/chat/send')
      .set('Authorization', `Bearer ${alphaToken}`)
      .send({ channel: 'lounge', text: 'you are an idiot!' });
    expect(blockedProfanity.status).toBe(400);

    const goodLounge = await request(app)
      .post('/api/chat/send')
      .set('Authorization', `Bearer ${alphaToken}`)
      .send({ channel: 'lounge', text: 'Good luck on the Daily Dive today!' });
    expect(goodLounge.status).toBe(201);
    expect(goodLounge.body.ephemeral).toBe(true);
    expect(goodLounge.body.expiresInMs).toBe(3_600_000);
    expect(goodLounge.body.message.senderName).toBe('Alpha');
    expect(goodLounge.body.message.senderUsername).toBe('scholar_alpha');
    expect(goodLounge.body.message.body).toBe('Good luck on the Daily Dive today!');

    const loungeBuf = await request(app)
      .get('/api/chat/messages?channel=lounge')
      .set('Authorization', `Bearer ${betaToken}`);
    expect(loungeBuf.status).toBe(200);
    expect(loungeBuf.body.ttlMs).toBe(3_600_000);
    expect(loungeBuf.body.messages.some((m) => m.senderUsername === 'scholar_alpha')).toBe(true);

    const goodDm = await request(app)
      .post('/api/chat/send')
      .set('Authorization', `Bearer ${alphaToken}`)
      .send({ channel: 'dm', friendUserId: regBeta.body.user.id, text: 'Want to play Math Chess?' });
    expect(goodDm.status).toBe(201);
    expect(goodDm.body.ephemeral).toBe(true);

    const dmBuf = await request(app)
      .get(`/api/chat/messages?channel=dm&friendUserId=${regAlpha.body.user.id}`)
      .set('Authorization', `Bearer ${betaToken}`);
    expect(dmBuf.status).toBe(200);
    expect(dmBuf.body.messages.length).toBe(1);
    expect(dmBuf.body.messages[0].senderName).toBe('Alpha');

    // Create Private Group with friend Beta
    const grpRes = await request(app)
      .post('/api/chat/groups')
      .set('Authorization', `Bearer ${alphaToken}`)
      .send({ name: 'Mathletes Study', memberUserIds: [regBeta.body.user.id] });
    expect(grpRes.status).toBe(201);
    const grpId = grpRes.body.group.id;
    expect(grpRes.body.group.members.length).toBe(2);

    const grpSend = await request(app)
      .post('/api/chat/send')
      .set('Authorization', `Bearer ${betaToken}`)
      .send({ channel: 'group', groupId: grpId, text: 'Ready for unit 3 review!' });
    expect(grpSend.status).toBe(201);

    const grpMsgs = await request(app)
      .get(`/api/chat/messages?channel=group&groupId=${grpId}`)
      .set('Authorization', `Bearer ${alphaToken}`);
    expect(grpMsgs.status).toBe(200);
    expect(grpMsgs.body.messages.length).toBe(1);
    expect(grpMsgs.body.messages[0].senderUsername).toBe('scholar_beta');

    const leaveRes = await request(app)
      .delete(`/api/chat/groups/${grpId}/leave`)
      .set('Authorization', `Bearer ${betaToken}`);
    expect(leaveRes.status).toBe(200);

    // Arcade overview returns liveArenaCounts and trendingGames sorted by play metrics
    const overviewRes = await request(app)
      .get('/api/arcade/overview')
      .set('Authorization', `Bearer ${alphaToken}`);
    expect(overviewRes.status).toBe(200);
    expect(overviewRes.body.liveArenaCounts).toBeDefined();
    expect(Array.isArray(overviewRes.body.trendingGames)).toBe(true);
    expect(overviewRes.body.trendingGames.length).toBeGreaterThanOrEqual(4);
    expect(overviewRes.body.trendingGames[0]).toHaveProperty('gameId');
    expect(overviewRes.body.trendingGames[0]).toHaveProperty('totalRuns');
  });
});
