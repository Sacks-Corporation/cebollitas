import { Module } from '@nestjs/common';
import { EventsModule } from '../events/events.module';
import { RankingsModule } from '../rankings/rankings.module';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

@Module({
  imports: [EventsModule, RankingsModule],
  controllers: [UsersController],
  providers: [UsersService],
})
export class UsersModule {}
