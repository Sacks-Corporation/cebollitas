import { Controller, Get } from '@nestjs/common';
import { CurrentUser, CurrentUserData } from '../../common/auth/current-user';
import { Authenticated } from '../../common/auth/guards';
import { DataStoreService } from '../../persistence/data-store.service';
import { serializeUser } from './users.schemas';
import { UsersService } from './users.service';

@Controller('api')
export class UsersController {
  constructor(
    private readonly store: DataStoreService,
    private readonly users: UsersService,
  ) {}

  @Get('users')
  @Authenticated()
  async listUsers() {
    return (await this.store.getAllowedUsers()).map(serializeUser);
  }

  @Get('users/me')
  @Authenticated()
  getMe(@CurrentUser() currentUser: CurrentUserData) {
    return this.users.getMe(currentUser);
  }

  @Get('users/events')
  @Authenticated()
  getMyEvents(@CurrentUser() currentUser: CurrentUserData) {
    return this.users.getMyEvents(currentUser);
  }
}
