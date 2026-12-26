import { Injectable } from '@nestjs/common';
import { filterByYear } from '../../common/year';
import { computeRankings, RankingRow } from '../../core/scoring';
import { VoteService } from '../../core/vote.service';
import { DataStoreService } from '../../persistence/data-store.service';

@Injectable()
export class RankingsService {
  constructor(
    private readonly store: DataStoreService,
    private readonly votes: VoteService,
  ) {}

  /** The year's ranking, already sorted (position = index + 1). */
  async getRankings(year: number): Promise<RankingRow[]> {
    const users = await this.store.getAllowedUsers();
    const events = filterByYear(await this.store.eventsRepo.read(), year);
    const trips = filterByYear(await this.store.tripsRepo.read(), year, 'startDate');
    return computeRankings(
      users,
      events,
      trips,
      await this.votes.getVoteAveragesByEvent(),
      filterByYear(await this.store.getCebollitasMatches(), year),
    );
  }
}
