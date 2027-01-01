/** HTTP-level tests of year scoping, over the whole app on temporary JSON files. */
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { randomBytes } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import * as path from 'node:path';
import request from 'supertest';
import { AppModule } from './app.module';
import { createAccessToken } from './common/auth/tokens';
import { PAST_YEAR_MSG } from './common/year';

const AXEL_ID = '13e75b34-e46a-57c2-aaad-0ccd39b8e488';
const PLAYERS = [AXEL_ID, 'u1', 'u2', 'u3'];
const PAST = { detail: PAST_YEAR_MSG };

const users = [
  { id: 'admin', name: 'Admin', email: 'admin@x.com', roles: ['ADMIN'] },
  { id: AXEL_ID, name: 'Axel', email: 'axel@x.com', roles: ['CEBOLLITAS', 'FUTBOL'] },
  ...['u1', 'u2', 'u3'].map((id) => ({ id, name: id, email: `${id}@x.com`, roles: ['CEBOLLITAS', 'FUTBOL'] })),
].map((user) => ({ ...user, nickname: null, photoId: null }));

const stamps = { createdAt: '2026-01-01T00:00:00+00:00', updatedAt: '2026-01-01T00:00:00+00:00' };

const event = (id: string, date: string, eventType = 'regular') => ({
  id,
  title: id,
  description: id,
  date,
  eventType,
  attendeeIds: PLAYERS,
  organizerId: 'u1',
  creatorId: 'u1',
  ...stamps,
});
const trip = (id: string, startDate: string, endDate: string) => ({
  id,
  title: id,
  description: id,
  startDate,
  endDate,
  destinations: ['Caribe'],
  attendeeIds: PLAYERS,
  creatorId: 'u1',
  ...stamps,
});
const match = (id: string, date: string) => ({ id, userId: 'u1', date, result: 'win', goals: 1, stadium: 'x' });
const team = { formation: '2-2', players: ['a', 'b', 'c', 'd', 'e'] };
const teamMatch = (id: string, date: string) => ({
  id,
  date,
  cancha: 5,
  team1: team,
  team2: team,
  winner: 'draw',
  organizerId: 'u1',
  creatorId: 'u1',
  ...stamps,
});

const fixtures = {
  allowed_users: users,
  events: [event('e26', '2026-03-10'), event('m26', '2026-03-20', 'monthly_event'), event('e27', '2027-03-10')],
  trips: [
    trip('t26', '2026-02-01', '2026-02-05'),
    trip('cross', '2026-12-28', '2027-01-04'),
    trip('t27', '2027-02-01', '2027-02-05'),
  ],
  matches: [match('g26', '2026-04-01'), match('g27', '2027-04-01')],
  cebollitas_matches: [teamMatch('c26', '2026-05-01'), teamMatch('c27', '2027-05-01')],
  monthly_assignments: { '2026': { '3': 'u1' }, '2027': { '3': 'u2', '4': 'u3' } },
  votes: [],
};

const monthlyPayload = (date: string) => ({
  title: 'Mensual',
  description: 'Mensual',
  date,
  eventType: 'monthly_event',
  location: 'Casa',
  amount: 10,
  imageUrl: 'https://example.com/a.png',
  attendeeIds: PLAYERS,
});

describe('year scoping (HTTP)', () => {
  let app: INestApplication;
  let dir: string;
  const env = { ...process.env };

  const write = (name: string, data: unknown) => writeFileSync(path.join(dir, `${name}.json`), JSON.stringify(data));
  const stored = (name: keyof typeof fixtures): any[] => JSON.parse(readFileSync(path.join(dir, `${name}.json`), 'utf-8'));
  const storedIds = (name: keyof typeof fixtures) => stored(name).map((item) => item.id);

  function call(method: 'get' | 'post' | 'put' | 'delete', url: string, options: { as?: string; year?: string } = {}) {
    const user = users.find((item) => item.id === (options.as ?? 'u1'))!;
    const token = createAccessToken({ userId: user.id, email: user.email, name: user.name });
    const req = request(app.getHttpServer())[method](url).set('Authorization', `Bearer ${token}`);
    return options.year === undefined ? req : req.set('X-Year', options.year);
  }
  const get = async (url: string, year?: string) => (await call('get', url, { year }).expect(200)).body;
  const ids = async (url: string, year?: string) => (await get(url, year)).map((item: { id: string }) => item.id);

  beforeAll(async () => {
    // Only the clock is faked: "today" is fixed so the suite does not depend on the real year.
    jest.useFakeTimers({
      now: new Date('2027-06-15T12:00:00Z'),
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
    dir = mkdtempSync(path.join(tmpdir(), 'cebollitas-year-'));
    process.env.DATA_DIR = dir;
    delete process.env.MONGODB_URI;
    process.env.JWT_SECRET = 'test-secret';
    process.env.VOTE_ENCRYPTION_KEY = randomBytes(32).toString('base64url') + '=';
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  beforeEach(() => Object.entries(fixtures).forEach(([name, data]) => write(name, data)));

  afterAll(async () => {
    await app.close();
    jest.useRealTimers();
    process.env = env;
    rmSync(dir, { recursive: true, force: true });
  });

  describe('X-Year header', () => {
    it('defaults to the current year when missing or blank', async () => {
      expect(await ids('/api/events')).toEqual(['e27']);
      expect(await ids('/api/events', '  ')).toEqual(['e27']);
    });

    it.each([
      '/api/events',
      '/api/trips',
      '/api/matches',
      '/api/matches/stats',
      '/api/matches/world-cups',
      '/api/cebollitas-matches',
      '/api/monthly-events',
      '/api/rankings',
      '/api/users/me',
      '/api/users/events',
    ])('%s rejects an invalid year', async (url) => {
      const response = await call('get', url, { year: 'abc' }).expect(422);
      expect(response.body).toEqual({
        detail: [
          {
            type: 'int_parsing',
            loc: ['header', 'X-Year'],
            msg: 'Input should be a valid integer, unable to parse string as an integer',
            input: 'abc',
          },
        ],
      });
    });

    it('does not scope by-id reads nor the user list', async () => {
      expect((await get('/api/events/e26', '2027')).id).toBe('e26');
      expect((await get('/api/events/e26/detail', '2027')).id).toBe('e26');
      expect((await get('/api/trips/t26', '2027')).id).toBe('t26');
      expect(await get('/api/users', 'abc')).toHaveLength(users.length);
    });
  });

  describe('scoped reads', () => {
    it('isolates events, trips and matches by year', async () => {
      expect(await ids('/api/events', '2026')).toEqual(['m26', 'e26']);
      expect(await ids('/api/events?month=3', '2027')).toEqual(['e27']);
      expect(await ids('/api/trips', '2026')).toEqual(['cross', 't26']);
      expect(await ids('/api/trips', '2027')).toEqual(['t27']);
      // The month filter applies inside the year the trip started in.
      expect(await ids('/api/trips?month=1', '2026')).toEqual(['cross']);
      expect(await ids('/api/trips?month=1', '2027')).toEqual([]);
      expect(await ids('/api/matches', '2026')).toEqual(['g26']);
      expect(await ids('/api/matches')).toEqual(['g27']);
      expect(await ids('/api/cebollitas-matches', '2026')).toEqual(['c26']);
      expect(await ids('/api/cebollitas-matches')).toEqual(['c27']);
    });

    it('places an imported monthly event in its assignedMonth instead of its date month', async () => {
      const february = '2026-02-15';
      write('events', [
        { ...event('january', february, 'monthly_event'), assignedMonth: 1 },
        event('february', '2026-02-09', 'monthly_event'),
      ]);
      const cards = await get('/api/monthly-events', '2026');
      expect(cards.map((card: any) => card.event?.id ?? null).slice(0, 3)).toEqual(['january', 'february', null]);
      expect(cards[0].event.date).toBe(february);
    });

    it('computes player stats over the year only', async () => {
      for (const year of ['2026', '2027']) {
        const row = (await get('/api/matches/stats', year)).find((item: any) => item.userId === 'u1');
        expect(row).toMatchObject({ played: 1, won: 1, goals: 1 });
      }
      const row = (await get('/api/matches/stats', '2028')).find((item: any) => item.userId === 'u1');
      expect(row).toMatchObject({ played: 0, goals: 0 });
    });

    it('takes world cup results and bonuses from the requested year', async () => {
      write(
        'matches',
        Array.from({ length: 7 }, (_, i) => match(`w${i}`, `2026-04-0${i + 1}`)),
      );
      const cups = async (year?: string) =>
        Object.fromEntries((await get('/api/matches/world-cups', year)).map((item: any) => [item.userId, item.worldCups]));
      expect(await cups('2026')).toMatchObject({ u1: 1, [AXEL_ID]: 1 });
      expect(await cups()).toMatchObject({ u1: 0, [AXEL_ID]: 0 });
    });

    it('ranks events, trips and cebollitas matches of the year', async () => {
      write('cebollitas_matches', [
        ...Array.from({ length: 10 }, (_, i) => teamMatch(`c${i}`, '2026-05-01')),
        teamMatch('c27', '2027-05-01'),
      ]);
      const points = async (year: string) =>
        (await get('/api/rankings', year)).find((item: any) => item.userId === 'u1');
      // 2026: two events organized (40 + 0 monthly), two trips, sports bonus.
      expect(await points('2026')).toMatchObject({ totalPoints: 40 + 2 * 70 + 40, absences: 0 });
      expect(await points('2027')).toMatchObject({ totalPoints: 40 + 70, absences: 0 });
    });

    it('scopes the profile and the organized events', async () => {
      expect((await get('/api/users/me', '2026')).user.info).toMatchObject({ points: 180, organizations: 2 });
      expect((await get('/api/users/me')).user.info).toMatchObject({ points: 110, organizations: 1 });
      expect(await ids('/api/users/events', '2026')).toEqual(['m26', 'e26']);
      expect(await ids('/api/users/events')).toEqual(['e27']);

      const response = await call('put', '/api/users/me', { year: '2026' }).send({ nickname: 'Uno' }).expect(200);
      expect(response.body.user).toMatchObject({ nickname: 'Uno', info: { points: 180, organizations: 2 } });
    });

    it('does not update the profile with an invalid year', async () => {
      await call('put', '/api/users/me', { year: 'abc' }).send({ nickname: 'Uno' }).expect(422);
      expect(stored('allowed_users').find((user) => user.id === 'u1').nickname).toBeNull();
    });
  });

  describe('monthly events', () => {
    const march = async (year?: string) =>
      (await get('/api/monthly-events', year)).find((card: any) => card.months.includes(3));

    it('matches cards by month and year', async () => {
      expect(await march('2026')).toMatchObject({ organizerName: 'u1', event: { id: 'm26' } });
      expect(await march()).toMatchObject({ organizerName: 'u2', event: null });
    });

    it('reads legacy flat assignments as 2026', async () => {
      write('monthly_assignments', { '3': 'u1' });
      expect((await march('2026')).organizerName).toBe('u1');
      expect((await march('2027')).organizerName).toBe('Sin asignar');
    });

    it('allows the same month in different years, once per year', async () => {
      const create = () => call('post', '/api/monthly-events/3/event', { as: 'u2' }).send(monthlyPayload('2027-03-15'));
      const created = await create().expect(201);
      expect(created.body.organizerId).toBe('u2');
      expect((await create().expect(400)).body).toEqual({ detail: 'Ese bimestre ya tiene evento del mes.' });
      expect(storedIds('events')).toEqual(['e26', 'm26', 'e27', created.body.id]);
    });

    it('takes the organizer from the year of the payload date', async () => {
      // u1 organizes March 2026, not March 2027.
      await call('post', '/api/monthly-events/3/event').send(monthlyPayload('2027-03-15')).expect(403);
      await call('post', '/api/admin/monthly-events/3/event', { as: 'admin' })
        .send(monthlyPayload('2028-03-15'))
        .expect(404);
    });

    it('resolves who can edit from the year of the event', async () => {
      write('events', [{ ...event('m27', '2027-03-20', 'monthly_event'), creatorId: 'admin' }]);
      await call('put', '/api/monthly-events/m27').send(monthlyPayload('2027-03-21')).expect(403);
      const response = await call('put', '/api/monthly-events/m27', { as: 'u2' })
        .send(monthlyPayload('2027-03-21'))
        .expect(200);
      expect(response.body.organizerId).toBe('u2');
    });
  });

  describe('past years are read-only', () => {
    const eventBody = { title: 't', description: 'd', date: '2027-01-10', eventType: 'regular', attendeeIds: PLAYERS };
    const tripBody = {
      title: 't',
      description: 'd',
      startDate: '2027-01-02',
      endDate: '2027-01-03',
      destinations: ['x'],
      attendeeIds: PLAYERS,
    };
    const matchBody = { goals: 2, stadium: 'y', date: '2027-01-10' };
    const teamBody = { date: '2027-01-10', cancha: 5, team1: team, team2: team, winner: 'draw', organizerId: 'u1' };

    const cases = [
      ['events', '/api/events/e26', eventBody, 'u1'],
      ['events', '/api/monthly-events/m26', monthlyPayload('2027-03-21'), 'u1'],
      ['trips', '/api/trips/t26', tripBody, 'u1'],
      ['matches', '/api/matches/g26', matchBody, 'u1'],
      ['cebollitas_matches', '/api/cebollitas-matches/c26', teamBody, 'u1'],
    ] as const;

    it.each(cases)('rejects updates of %s at %s, admins included', async (collection, url, body, owner) => {
      for (const as of [owner, 'admin']) {
        // Events can only be edited by their creator, so the admin gets the 403 first.
        if (as === 'admin' && url.startsWith('/api/events')) continue;
        expect((await call('put', url, { as }).send(body).expect(400)).body).toEqual(PAST);
      }
      expect(stored(collection)).toEqual(fixtures[collection]);
    });

    it.each([
      ['events', '/api/events/e26'],
      ['events', '/api/events/m26'],
      ['trips', '/api/trips/t26'],
      ['matches', '/api/matches/g26'],
      ['cebollitas_matches', '/api/cebollitas-matches/c26'],
    ] as const)('rejects deletes of %s at %s', async (collection, url) => {
      expect((await call('delete', url, { as: 'admin' }).expect(400)).body).toEqual(PAST);
      expect(stored(collection)).toEqual(fixtures[collection]);
    });

    it('keeps the 404 and permission checks first', async () => {
      await call('delete', '/api/events/nope', { as: 'admin' }).expect(404);
      await call('put', '/api/events/e26', { as: 'u2' }).send(eventBody).expect(403);
      await call('put', '/api/trips/t26', { as: 'u2' }).send(tripBody).expect(403);
      await call('delete', '/api/matches/g26', { as: 'u2' }).expect(403);
      await call('delete', '/api/cebollitas-matches/c26', { as: 'u2' }).expect(403);
    });

    it('keeps a trip crossing New Year editable', async () => {
      await call('put', '/api/trips/cross').send(tripBody).expect(200);
      expect(storedIds('trips')).toEqual(['t26', 'cross', 't27']);
    });
  });

  describe('writes keep the other years', () => {
    it.each([
      ['events', '/api/events/e27', ['e26', 'm26']],
      ['trips', '/api/trips/t27', ['t26', 'cross']],
      ['matches', '/api/matches/g27', ['g26']],
      ['cebollitas_matches', '/api/cebollitas-matches/c27', ['c26']],
    ] as const)('when deleting from %s', async (collection, url, remaining) => {
      await call('delete', url, { as: 'admin', year: '2027' }).expect(204);
      expect(storedIds(collection)).toEqual(remaining);
    });

    it('when creating and updating', async () => {
      const body = { title: 't', description: 'd', date: '2027-06-01', eventType: 'regular', attendeeIds: PLAYERS };
      const created = await call('post', '/api/events', { year: '2027' }).send(body).expect(201);
      await call('put', '/api/events/e27', { year: '2027' }).send(body).expect(200);
      expect(storedIds('events')).toEqual(['e26', 'm26', 'e27', created.body.id]);
    });
  });
});
