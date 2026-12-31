import { randomBytes } from 'node:crypto';
import { DataStoreService, Dict } from '../persistence/data-store.service';
import { VotePayload, VoteService } from './vote.service';

describe('VoteService.getEventGeneralAverage', () => {
  const previousKey = process.env.VOTE_ENCRYPTION_KEY;
  const votes: Dict[] = [];
  const service = new VoteService({ votesRepo: { read: async () => votes } } as unknown as DataStoreService);

  const addVote = (eventId: string, vote: VotePayload) =>
    votes.push({ eventId, encryptedPayload: service.encryptVote(service.getFernet(), vote) });

  beforeEach(() => {
    process.env.VOTE_ENCRYPTION_KEY = randomBytes(32).toString('base64url') + '=';
    votes.length = 0;
  });

  afterAll(() => {
    if (previousKey === undefined) delete process.env.VOTE_ENCRYPTION_KEY;
    else process.env.VOTE_ENCRYPTION_KEY = previousKey;
  });

  it('returns the whole score and ignores votes of other events', async () => {
    addVote('e1', { fun: 9, cost: 8, originality: 8 }); // 8.333...
    addVote('e1', { fun: 9, cost: 8, originality: 9 }); // 8.666...
    addVote('e1', { fun: 8, cost: 8, originality: 8 }); // 8
    addVote('e2', { fun: 1, cost: 1, originality: 1 });
    expect(await service.getEventGeneralAverage('e1')).toBe(8);
  });

  it('rounds an exact half up', async () => {
    addVote('e1', { fun: 6, cost: 6, originality: 6 });
    addVote('e1', { fun: 7, cost: 7, originality: 7 });
    expect(await service.getEventGeneralAverage('e1')).toBe(7);
  });

  it('returns null when nobody voted', async () => {
    addVote('e2', { fun: 1, cost: 1, originality: 1 });
    expect(await service.getEventGeneralAverage('e1')).toBeNull();
  });
});
