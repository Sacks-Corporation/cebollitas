import { organizerIdsOf, uniqueOrganizerIds } from './organizers';
import { computeRankings } from './scoring';

const users = ['u1', 'u2', 'u3', 'u4'].map((id) => ({ id, name: id }));
const attendeeIds = users.map((user) => user.id);
const points = (events: Record<string, unknown>[], averages: Record<string, number> = {}) =>
  Object.fromEntries(computeRankings(users, events, [], averages).map((row) => [row.userId, row.totalPoints]));

describe('organizerIdsOf', () => {
  it('reads new and legacy documents', () => {
    expect(organizerIdsOf({ organizerIds: ['u1', 'u2'] })).toEqual(['u1', 'u2']);
    expect(organizerIdsOf({ organizerId: 'u1' })).toEqual(['u1']);
    expect(organizerIdsOf({ organizerIds: [], organizerId: 'u1' })).toEqual([]);
    expect(organizerIdsOf({ organizerId: null })).toEqual([]);
  });

  it('drops duplicates and empty ids', () => {
    expect(uniqueOrganizerIds(['u2', '', 'u1', 'u2'])).toEqual(['u2', 'u1']);
  });
});

describe('scoring with organizerIds', () => {
  it('gives both organizers of a monthly event the full score and one attendance', () => {
    const events = [{ id: 'm', eventType: 'monthly_event', attendeeIds, organizerIds: ['u1', 'u2'] }];
    expect(points(events, { m: 7 })).toEqual({ u1: 70, u2: 70, u3: 40, u4: 40 });
    for (const row of computeRankings(users, events)) {
      expect(row).toMatchObject({ attendancePercentage: 100, absences: 0 });
    }
  });

  it('gives 40 to every organizer of a regular event, in new and legacy documents', () => {
    const events = [
      { id: 'a', eventType: 'regular', attendeeIds, organizerIds: ['u1', 'u2'] },
      { id: 'b', eventType: 'regular', attendeeIds, organizerId: 'u3' },
    ];
    expect(points(events)).toEqual({ u1: 70, u2: 70, u3: 70, u4: 60 });
  });

  it('gives no points to an organizer who did not attend', () => {
    const events = [{ id: 'a', eventType: 'regular', attendeeIds: ['u1'], organizerIds: ['u1', 'u2'] }];
    expect(points(events)).toMatchObject({ u1: 40, u2: 0 });
  });
});
