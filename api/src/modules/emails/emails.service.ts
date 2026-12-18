import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { httpError } from '../../common/http-errors';
import { pyUtcNowIso } from '../../common/py-compat';
import { ROLE_CEBOLLITAS } from '../../core/roles.service';
import { DataStoreService, Dict } from '../../persistence/data-store.service';
import { BrevoClient, EmailProviderError, EmailRecipient } from './brevo.client';
import { AnnouncementInput, EmailStatus, EmailType, SiteRenewalInput } from './emails.schemas';
import { EMAIL_TEMPLATES } from './templates';

export interface SendEmailInput {
  type: EmailType;
  subject: string;
  html: string;
  recipients: EmailRecipient[];
  createdBy: string;
}

@Injectable()
export class EmailsService {
  constructor(
    private readonly store: DataStoreService,
    private readonly client: BrevoClient,
  ) {}

  /**
   * Generic send: calls the provider, then stores the record (read -> push -> write
   * after the network call). Recipient addresses are never stored.
   */
  async sendEmail({ type, subject, html, recipients, createdBy }: SendEmailInput): Promise<Dict> {
    if (recipients.length === 0) throw httpError(400, 'No hay destinatarios para enviar el correo.');

    let status: EmailStatus = 'SENT';
    let providerMessageIds: string[] = [];
    let failed = false;
    try {
      const result = await this.client.send({ subject, html, recipients });
      status = result.dryRun ? 'DRY_RUN' : 'SENT';
      providerMessageIds = result.messageIds;
    } catch (error) {
      if (!(error instanceof EmailProviderError)) throw error;
      status = 'FAILED';
      failed = true;
    }

    const now = pyUtcNowIso();
    const record: Dict = {
      id: randomUUID(),
      type,
      subject,
      html,
      status,
      recipientsCount: recipients.length,
      createdBy,
      createdAt: now,
      sentAt: failed ? null : now,
      providerMessageIds,
    };
    const emails = await this.store.emailsRepo.read();
    emails.push(record);
    await this.store.emailsRepo.write(emails);

    if (failed) throw httpError(502, 'No se pudo enviar el correo.');
    return record;
  }

  /** Sends an administration announcement to every CEBOLLITAS user that has an email. */
  async sendAnnouncement(payload: AnnouncementInput, createdBy: string): Promise<Dict> {
    const recipients = await this.cebollitasRecipients();
    const html = EMAIL_TEMPLATES.Announcement({ title: payload.title, message: payload.message });
    return this.sendEmail({ type: 'Announcement', subject: payload.subject, html, recipients, createdBy });
  }

  /** Sends the fixed "Nos estamos renovando" email to every CEBOLLITAS user that has an email. */
  async sendSiteRenewal(payload: SiteRenewalInput, createdBy: string): Promise<Dict> {
    const recipients = await this.cebollitasRecipients();
    const html = EMAIL_TEMPLATES.SiteRenewal();
    return this.sendEmail({ type: 'SiteRenewal', subject: payload.subject, html, recipients, createdBy });
  }

  private async cebollitasRecipients(): Promise<EmailRecipient[]> {
    const seen = new Set<string>();
    const recipients: EmailRecipient[] = [];
    for (const user of await this.store.getAllowedUsers()) {
      if (!(user.roles ?? []).includes(ROLE_CEBOLLITAS)) continue;
      const email = typeof user.email === 'string' ? user.email.trim() : '';
      if (!email || seen.has(email.toLowerCase())) continue;
      seen.add(email.toLowerCase());
      recipients.push(user.name ? { email, name: user.name } : { email });
    }
    return recipients;
  }
}
