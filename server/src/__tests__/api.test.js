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
});
