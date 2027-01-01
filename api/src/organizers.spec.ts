/** HTTP-level tests of event organizers and bimonthly events, on temporary JSON files. */
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { randomBytes } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import * as path from 'node:path';
import request from 'supertest';
import { AppModule } from './app.module';
import { createAccessToken } from './common/auth/tokens';

const PLAYERS = ['u1', 'u2', 'u3', 'u4'];
const users = [
  { id: 'admin', name: 'Admin', email: 'admin@x.com', roles: ['ADMIN'] },
  ...PLAYERS.map((id) => ({ id, name: id, email: `${id}@x.com`, roles: ['CEBOLLITAS'] })),
].map((user) => ({ ...user, nickname: null, photoId: null }));

const DATE_MSG = { detail: 'La fecha tiene que estar dentro del bimestre.' };
const SINGLE_MSG = { detail: 'Las juntadas solo pueden tener un organizador.' };
const VOTE_MSG = { detail: 'El organizador no puede votar su propio evento.' };

const payload = (date: string, extra: Record<string, unknown> = {}) => ({
  title: 't',
  description: 'd',
  date,
  eventType: 'monthly_event',
  location: 'Casa',
  amount: 10,
  imageUrl: 'https://example.com/a.png',
  attendeeIds: PLAYERS,
  ...extra,
});
const regular = (extra: Record<string, unknown> = {}) => payload('2027-03-10', { eventType: 'regular', ...extra });
const legacy = (id: string, date: string) => ({
  ...payload(date),
  id,
  organizerId: 'u1',
  creatorId: 'u1',
  createdAt: '2026-01-01T00:00:00+00:00',
  updatedAt: '2026-01-01T00:00:00+00:00',
});

describe('event organizers (HTTP)', () => {
  let app: INestApplication;
  let dir: string;
  const env = { ...process.env };

  const write = (name: string, data: unknown) => writeFileSync(path.join(dir, `${name}.json`), JSON.stringify(data));
  const storedEvents = (): any[] => JSON.parse(readFileSync(path.join(dir, 'events.json'), 'utf-8'));

  function call(method: 'get' | 'post' | 'put', url: string, as = 'u1', year = '2027') {
    const user = users.find((item) => item.id === as)!;
    const token = createAccessToken({ userId: user.id, email: user.email, name: user.name });
    return request(app.getHttpServer())[method](url).set('Authorization', `Bearer ${token}`).set('X-Year', year);
  }
  const get = async (url: string, year?: string) => (await call('get', url, 'u1', year).expect(200)).body;
  const createMonthly = (month: number, date: string, as = 'u1', extra: Record<string, unknown> = {}) =>
    call('post', `/api/monthly-events/${month}/event`, as).send(payload(date, extra));

  beforeAll(async () => {
    // Only the clock is faked, so votes stay open and 2027 is not a past year.
    jest.useFakeTimers({
      now: new Date('2027-01-15T12:00:00Z'),
      doNotFake: [
        'hrtime',
        'nextTick',
        'performance',
        'queueMicrotask',
        'setImmediate',
        'clearImmediate',
        'setInterval',
        'clearInterval',
        'setTimeout',
        'clearTimeout',
      ],
    });
    dir = mkdtempSync(path.join(tmpdir(), 'cebollitas-organizers-'));
    process.env.DATA_DIR = dir;
    delete process.env.MONGODB_URI;
    process.env.JWT_SECRET = 'test-secret';
    process.env.VOTE_ENCRYPTION_KEY = randomBytes(32).toString('base64url') + '=';
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  beforeEach(() => {
    write('allowed_users', users);
    write('events', [legacy('old', '2026-03-20')]);
    write('trips', []);
    write('matches', []);
    write('cebollitas_matches', []);
    write('monthly_assignments', { '2026': { '3': 'u1' }, '2027': { '1': 'u1', '2': 'u2', '3': 'u3' } });
    write('votes', []);
  });

  afterAll(async () => {
    await app.close();
    jest.useRealTimers();
    process.env = env;
    rmSync(dir, { recursive: true, force: true });
  });

  describe('regular events', () => {
    it.each([
      ['organizerIds', { organizerIds: ['u2', 'u2', ''] }],
      ['the legacy organizerId', { organizerId: 'u2' }],
    ])('stores %s as organizerIds only', async (_name, extra) => {
      const { body } = await call('post', '/api/events').send(regular(extra)).expect(201);
      expect(body).toMatchObject({ organizerId: 'u2', organizerIds: ['u2'] });
      expect(storedEvents()[1].organizerIds).toEqual(['u2']);
      expect(storedEvents()[1]).not.toHaveProperty('organizerId');
    });

    it('rejects several organizers on create and update', async () => {
      const two = regular({ organizerIds: ['u1', 'u2'] });
      expect((await call('post', '/api/events').send(two).expect(400)).body).toEqual(SINGLE_MSG);
      const { body } = await call('post', '/api/events').send(regular()).expect(201);
      expect(body).toMatchObject({ organizerId: null, organizerIds: [] });
      expect((await call('put', `/api/events/${body.id}`).send(two).expect(400)).body).toEqual(SINGLE_MSG);
    });

    it('serves legacy events with both shapes, without rewriting them', async () => {
      expect(await get('/api/events/old')).toMatchObject({ organizerId: 'u1', organizerIds: ['u1'] });
      const detail = await get('/api/events/old/detail');
      expect(detail.organizer.id).toBe('u1');
      expect(detail.organizers).toEqual([detail.organizer]);
      expect(storedEvents()[0]).not.toHaveProperty('organizerIds');
    });

    it('keeps the organizers of a monthly event updated through /api/events', async () => {
      const { body } = await createMonthly(1, '2027-01-10').expect(201);
      const update = payload('2027-01-11', { organizerIds: ['u4'] });
      const response = await call('put', `/api/events/${body.id}`).send(update).expect(200);
      expect(response.body.organizerIds).toEqual(['u1', 'u2']);
    });
  });

  describe('monthly cards', () => {
    it('keeps 12 monthly cards before 2027', async () => {
      const cards = await get('/api/monthly-events', '2026');
      expect(cards.map((card: any) => card.months)).toEqual(Array.from({ length: 12 }, (_, i) => [i + 1]));
      expect(cards[2]).toMatchObject({ month: 3, organizerName: 'u1', organizerNames: ['u1'], event: { id: 'old' } });
      expect(cards[0]).toMatchObject({ organizerName: 'Sin asignar', organizerNames: [], event: null });
    });

    it('returns 6 bimonthly cards from 2027', async () => {
      const { body } = await createMonthly(1, '2027-02-10').expect(201);
      const cards = await get('/api/monthly-events');
      expect(cards.map((card: any) => card.month)).toEqual([1, 3, 5, 7, 9, 11]);
      expect(cards[0]).toMatchObject({ months: [1, 2], organizerName: 'u1', organizerNames: ['u1', 'u2'] });
      expect(cards[0].event.id).toBe(body.id);
      expect(cards[1]).toMatchObject({ months: [3, 4], organizerNames: ['u3'], event: null });
      expect(cards[2]).toMatchObject({ organizerName: 'Sin asignar', organizerNames: [] });
    });
  });

  describe('bimonthly events', () => {
    it.each([
      [1, 'u1'],
      [2, 'u1'],
      [1, 'u2'],
      [2, 'u2'],
    ])('can be created through month %i by %s', async (month, as) => {
      const extra = { organizerIds: ['u4'], organizerId: 'u4' };
      const { body } = await createMonthly(month, '2027-02-10', as, extra).expect(201);
      expect(body).toMatchObject({ creatorId: as, organizerId: 'u1', organizerIds: ['u1', 'u2'] });
      expect(storedEvents()[1]).not.toHaveProperty('organizerId');
      const detail = await get(`/api/events/${body.id}/detail`);
      expect(detail.organizers.map((user: any) => user.id)).toEqual(['u1', 'u2']);
      expect(detail.organizer.id).toBe('u1');
    });

    it('validates the organizer, the date, the assignments and uniqueness', async () => {
      await createMonthly(1, '2027-01-10', 'u3').expect(403);
      expect((await createMonthly(1, '2027-03-01').expect(400)).body).toEqual(DATE_MSG);
      expect((await createMonthly(3, '2027-03-01', 'u3').expect(404)).body).toEqual({
        detail: 'Falta asignar organizadores para este bimestre.',
      });
      await createMonthly(1, '2027-01-10').expect(201);
      expect((await createMonthly(2, '2027-02-10', 'u2').expect(400)).body).toEqual({
        detail: 'Ese bimestre ya tiene evento del mes.',
      });
      expect(storedEvents()).toHaveLength(2);
    });

    it('lets an admin create it, with both assigned organizers', async () => {
      const { body } = await call('post', '/api/admin/monthly-events/2/event', 'admin')
        .send(payload('2027-01-10'))
        .expect(201);
      expect(body).toMatchObject({ creatorId: 'admin', organizerIds: ['u1', 'u2'] });
    });

    it('is editable by the second organizer, inside its bimester only', async () => {
      const { body } = await createMonthly(1, '2027-01-10').expect(201);
      const url = `/api/monthly-events/${body.id}`;
      await call('put', url, 'u3').send(payload('2027-01-11')).expect(403);
      const updated = await call('put', url, 'u2').send(payload('2027-02-28', { organizerIds: ['u4'] })).expect(200);
      expect(updated.body).toMatchObject({ creatorId: 'u1', organizerIds: ['u1', 'u2'] });
      for (const date of ['2027-03-01', '2028-01-10']) {
        expect((await call('put', url, 'u2').send(payload(date)).expect(400)).body).toEqual(DATE_MSG);
      }
      expect(storedEvents()[1].date).toBe('2027-02-28');
    });

    it('keeps the stored organizers when an assignment is missing', async () => {
      const { body } = await createMonthly(1, '2027-01-10').expect(201);
      write('monthly_assignments', { '2027': { '1': 'u1' } });
      const updated = await call('put', `/api/monthly-events/${body.id}`).send(payload('2027-01-11')).expect(200);
      expect(updated.body.organizerIds).toEqual(['u1', 'u2']);
    });

    it('blocks votes from both organizers and counts it for both profiles', async () => {
      const { body } = await createMonthly(1, '2027-01-10').expect(201);
      const vote = { eventId: body.id, fun: 7, cost: 7, originality: 7 };
      for (const as of ['u1', 'u2']) {
        expect((await call('post', '/api/votes', as).send(vote).expect(403)).body).toEqual(VOTE_MSG);
        const me = await call('get', '/api/users/me', as).expect(200);
        expect(me.body.user.info).toMatchObject({ organizations: 1, points: 0 });
        const mine = await call('get', '/api/users/events', as).expect(200);
        expect(mine.body.map((item: any) => item.id)).toEqual([body.id]);
      }
      await call('post', '/api/votes', 'u3').send(vote).expect(201);
      for (const as of ['u1', 'u2']) {
        expect((await call('get', '/api/users/me', as).expect(200)).body.user.info.points).toBe(70);
      }
    });
  });
});
