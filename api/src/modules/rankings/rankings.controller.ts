import { Controller, Get } from '@nestjs/common';
import { Authenticated } from '../../common/auth/guards';
import { RankingRow } from '../../core/scoring';
import { RankingsService } from './rankings.service';

@Controller('api')
export class RankingsController {
  constructor(private readonly rankings: RankingsService) {}

  @Get('rankings')
  @Authenticated()
  async list(): Promise<RankingRow[]> {
    return this.rankings.getRankings();
  }
}
