import { Controller, HttpCode, Post } from '@nestjs/common';
import { CurrentUser, CurrentUserData } from '../../common/auth/current-user';
import { BackofficeAuth } from '../../common/auth/guards';
import { ValidateRequest, VBody } from '../../common/validation/request-validation';
import { AnnouncementCreate, AnnouncementInput, serializeEmail, SiteRenewalCreate, SiteRenewalInput } from './emails.schemas';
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

  @Post('bo/site-renewal')
  @HttpCode(201)
  @BackofficeAuth()
  @ValidateRequest({ body: SiteRenewalCreate })
  async sendSiteRenewal(@VBody() payload: SiteRenewalInput, @CurrentUser() currentUser: CurrentUserData) {
    return serializeEmail(await this.service.sendSiteRenewal(payload, currentUser.id));
  }
}
