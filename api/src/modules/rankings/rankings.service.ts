import { Injectable } from '@nestjs/common';
import { computeRankings, RankingRow } from '../../core/scoring';
import { VoteService } from '../../core/vote.service';
import { DataStoreService } from '../../persistence/data-store.service';

@Injectable()
export class RankingsService {
  constructor(
    private readonly store: DataStoreService,
    private readonly votes: VoteService,
  ) {}

  /** Global ranking, already sorted (position = index + 1). */
  async getRankings(): Promise<RankingRow[]> {
    const users = await this.store.getAllowedUsers();
    const events = await this.store.eventsRepo.read();
    const trips = await this.store.tripsRepo.read();
    return computeRankings(
      users,
      events,
      trips,
      await this.votes.getVoteAveragesByEvent(),
      await this.store.getCebollitasMatches(),
    );
  }
}
