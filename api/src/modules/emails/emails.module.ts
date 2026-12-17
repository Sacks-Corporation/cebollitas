import { Module } from '@nestjs/common';
import { BrevoClient } from './brevo.client';
import { EmailsController } from './emails.controller';
import { EmailsService } from './emails.service';

@Module({
  controllers: [EmailsController],
  providers: [EmailsService, BrevoClient],
})
export class EmailsModule {}
