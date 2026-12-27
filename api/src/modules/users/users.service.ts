import { Injectable } from '@nestjs/common';
import { CurrentUserData } from '../../common/auth/current-user';
import { DataStoreService, Dict } from '../../persistence/data-store.service';
import { httpError } from '../../common/http-errors';
import { serializeEvent } from '../events/events.schemas';
import { EventsService } from '../events/events.service';
import { RankingsService } from '../rankings/rankings.service';
import { serializeUserProfile, UserProfileInfo } from './users.schemas';

@Injectable()
export class UsersService {
  constructor(
    private readonly store: DataStoreService,
    private readonly rankings: RankingsService,
    private readonly events: EventsService,
  ) {}

  /**
   * Profile of the caller. Roles/nickname/photo come from the stored user (the
   * JWT only carries id/email/name); falls back to the token identity.
   * A user without a ranking row gets rank null and zeroed stats.
   */
  async getMe(currentUser: CurrentUserData, year: number) {
    const stored = (await this.store.getAllowedUsers()).find((user) => user.id === currentUser.id);
    const user: Dict = stored ?? { ...currentUser, roles: [], nickname: null, photoId: null };

    const ranking = await this.rankings.getRankings(year);
    const index = ranking.findIndex((row) => row.userId === user.id);
    const row = index === -1 ? null : ranking[index];

    const info: UserProfileInfo = {
      rank: row ? index + 1 : null,
      totalRanked: ranking.length,
      points: row?.totalPoints ?? 0,
      attendance: row?.attendancePercentage ?? 0,
      absences: row?.absences ?? 0,
      organizations: await this.events.countOrganizedBy(user.id, year),
    };
    return serializeUserProfile(user, info);
  }

  async updateMe(
    currentUser: CurrentUserData,
    nickname: string | null | undefined,
    photoId: string | null | undefined,
    year: number,
  ) {
    const updates: { nickname?: string | null; photoId?: string | null } = {};
    if (nickname !== undefined) updates.nickname = nickname?.trim() || null;
    if (photoId !== undefined) updates.photoId = photoId;
    const user = await this.store.updateAllowedUser(currentUser.id, updates);
    if (!user) throw httpError(404, 'Usuario no encontrado.');
    return this.getMe(currentUser, year);
  }

  /** Events the caller organized that year, newest first. */
  async getMyEvents(currentUser: CurrentUserData, year: number) {
    return (await this.events.listOrganizedBy(currentUser.id, year)).map(serializeEvent);
  }
}
