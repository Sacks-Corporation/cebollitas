import { Controller, HttpCode, Post } from '@nestjs/common';
import { CurrentUser, CurrentUserData } from '../../common/auth/current-user';
import { BackofficeAuth } from '../../common/auth/guards';
import { ValidateRequest, VBody } from '../../common/validation/request-validation';
import { AnnouncementCreate, AnnouncementInput, serializeEmail } from './emails.schemas';
import { EmailsService } from './emails.service';

// No `api/` prefix on purpose: these routes are meant for external systems.
@Controller('email')
export class EmailsController {
  constructor(private readonly service: EmailsService) {}

  @Post('bo/announcements')
  @HttpCode(201)
  @BackofficeAuth()
  @ValidateRequest({ body: AnnouncementCreate })
  async sendAnnouncement(@VBody() payload: AnnouncementInput, @CurrentUser() currentUser: CurrentUserData) {
    return serializeEmail(await this.service.sendAnnouncement(payload, currentUser.id));
  }
}
