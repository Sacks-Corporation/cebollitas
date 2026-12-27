import { Body, Controller, Get, HttpCode, Put, UploadedFiles } from '@nestjs/common';
import { CurrentUser, CurrentUserData } from '../../common/auth/current-user';
import { Authenticated } from '../../common/auth/guards';
import { AcceptUploads } from '../../common/upload';
import { toPydanticErrors, validationError } from '../../common/validation/request-validation';
import { RequestYear } from '../../common/year';
import { ImageService } from '../../core/image.service';
import { DataStoreService } from '../../persistence/data-store.service';
import { ProfileUpdate, serializeUser } from './users.schemas';
import { UsersService } from './users.service';

@Controller('api')
export class UsersController {
  constructor(
    private readonly store: DataStoreService,
    private readonly users: UsersService,
    private readonly images: ImageService,
  ) {}

  @Get('users')
  @Authenticated()
  async listUsers() {
    return (await this.store.getAllowedUsers()).map(serializeUser);
  }

  @Get('users/me')
  @Authenticated()
  getMe(@CurrentUser() currentUser: CurrentUserData, @RequestYear() year: number) {
    return this.users.getMe(currentUser, year);
  }

  @Put('users/me')
  @HttpCode(200)
  @Authenticated()
  @AcceptUploads()
  async updateMe(
    @CurrentUser() currentUser: CurrentUserData,
    @Body() body: Record<string, unknown>,
    @UploadedFiles() files: Express.Multer.File[],
    @RequestYear() year: number,
  ) {
    const bodyFields = body && typeof body === 'object' ? body : {};
    let profile = bodyFields;
    if (typeof bodyFields.profile === 'string') {
      try {
        profile = JSON.parse(bodyFields.profile) as Record<string, unknown>;
      } catch {
        throw validationError([
          { type: 'json_invalid', loc: ['body', 'profile'], msg: 'Invalid JSON', input: bodyFields.profile },
        ]);
      }
    }
    const parsed = ProfileUpdate.safeParse(profile);
    if (!parsed.success) throw validationError(toPydanticErrors(parsed.error.issues, 'body'));

    const file = (files ?? []).find((item) => item.fieldname === 'file');
    const photoId = parsed.data.removePhoto === 'true' ? null : file ? this.images.saveProfileImage(file) : undefined;
    const nickname = parsed.data.nicknameProvided === 'true' ? parsed.data.nickname : undefined;
    return this.users.updateMe(currentUser, nickname, photoId, year);
  }

  @Get('users/events')
  @Authenticated()
  getMyEvents(@CurrentUser() currentUser: CurrentUserData, @RequestYear() year: number) {
    return this.users.getMyEvents(currentUser, year);
  }
}
