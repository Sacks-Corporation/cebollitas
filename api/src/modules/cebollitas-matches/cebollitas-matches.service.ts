/**
 * Port of `services/cebollitas_service.py` (team matches).
 *
 * A separate collection from `matches`: each record is a team game (two teams,
 * a winner, a figura and an organizer). The only link to the rest of the app is
 * `organizerId`, which must be a FUTBOL allowed_user. Players and figura are
 * free text.
 */
import { Injectable } from '@nestjs/common';
import { pySorted } from '../../common/py-compat';
import { filterByYear } from '../../common/year';
import { ROLE_FUTBOL } from '../../core/roles.service';
import { UserDirectoryService } from '../../core/user-directory.service';
import { DataStoreService, Dict } from '../../persistence/data-store.service';
import { PublicUser } from '../users/users.schemas';

@Injectable()
export class CebollitasMatchesService {
  constructor(
    private readonly store: DataStoreService,
    private readonly directory: UserDirectoryService,
  ) {}

  async futbolUsers(): Promise<Dict[]> {
    return (await this.store.getAllowedUsers()).filter((user) => (user.roles ?? []).includes(ROLE_FUTBOL));
  }

  async isFutbolUser(userId: string): Promise<boolean> {
    return (await this.futbolUsers()).some((user) => user.id === userId);
  }

  private attachOrganizer(match: Dict, profiles: Map<string, PublicUser>): Dict {
    const profile = profiles.get(match.organizerId);
    return {
      ...match,
      organizerName: profile?.name ?? '',
      organizerNickname: profile?.nickname ?? null,
      organizerPhotoId: profile?.photoId ?? null,
    };
  }

  /** Attach the organizer's current display name (resolved from allowed_users). */
  async withOrganizerName(match: Dict): Promise<Dict> {
    return this.attachOrganizer(match, await this.directory.getPublicProfiles());
  }

  /** The year's cebollitas matches, most recent first, with the organizer name resolved. */
  async listMatches(year: number): Promise<Dict[]> {
    const profiles = await this.directory.getPublicProfiles();
    const ofYear = filterByYear(await this.store.getCebollitasMatches(), year);
    const matches = pySorted(ofYear, (match) => [match.date ?? ''], true);
    return matches.map((match) => this.attachOrganizer(match, profiles));
  }
}
