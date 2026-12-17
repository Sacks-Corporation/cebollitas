import { Injectable } from '@nestjs/common';
import { PublicUser, toPublicUser } from '../modules/users/users.schemas';
import { DataStoreService } from '../persistence/data-store.service';

/** Resolves the public info (name, nickname, photo) of users for any module. */
@Injectable()
export class UserDirectoryService {
  constructor(private readonly store: DataStoreService) {}

  /** Public profiles keyed by user id. */
  async getPublicProfiles(): Promise<Map<string, PublicUser>> {
    const users = await this.store.getAllowedUsers();
    return new Map(users.map((user) => [user.id, toPublicUser(user)]));
  }
}
