import { Controller, Get } from '@nestjs/common';
import { Authenticated } from '../../common/auth/guards';
import { RequestYear } from '../../common/year';
import { RankingRow } from '../../core/scoring';
import { RankingsService } from './rankings.service';

@Controller('api')
export class RankingsController {
  constructor(private readonly rankings: RankingsService) {}

  @Get('rankings')
  @Authenticated()
  async list(@RequestYear() year: number): Promise<RankingRow[]> {
    return this.rankings.getRankings(year);
  }
}
