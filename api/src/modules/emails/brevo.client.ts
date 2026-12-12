import { Injectable, Logger } from '@nestjs/common';
import { getEnv, getEnvOr } from '../../config/env';
import { httpError } from '../../common/http-errors';

export interface EmailRecipient {
  email: string;
  name?: string;
}

export interface SendRequest {
  subject: string;
  html: string;
  recipients: EmailRecipient[];
}

export interface SendResult {
  dryRun: boolean;
  messageIds: string[];
}

const BREVO_URL = 'https://api.brevo.com/v3/smtp/email';

/** Thin wrapper over Brevo's transactional API (global `fetch`, no SDK). */
@Injectable()
export class BrevoClient {
  private readonly logger = new Logger(BrevoClient.name);

  isDryRun(): boolean {
    return getEnvOr('EMAIL_DRY_RUN', '').toLowerCase() === 'true';
  }

  /** Sends one individual email per recipient in a single call. Never logs addresses or keys. */
  async send({ subject, html, recipients }: SendRequest): Promise<SendResult> {
    if (this.isDryRun()) {
      this.logger.log(`Dry run: skipping send to ${recipients.length} recipient(s).`);
      return { dryRun: true, messageIds: [] };
    }
    const apiKey = getEnv('BREVO_API_KEY');
    const senderAddress = getEnv('EMAIL_SENDER_ADDRESS');
    if (!apiKey || !senderAddress) throw httpError(503, 'El envío de correos no está configurado.');

    const replyTo = getEnv('EMAIL_REPLY_TO');
    const body = {
      sender: { name: getEnvOr('EMAIL_SENDER_NAME', 'Administración Cebollitas'), email: senderAddress },
      ...(replyTo ? { replyTo: { email: replyTo } } : {}),
      subject,
      htmlContent: html,
      // One version per recipient so nobody sees the other addresses.
      messageVersions: recipients.map((recipient) => ({
        to: [recipient.name ? { email: recipient.email, name: recipient.name } : { email: recipient.email }],
      })),
    };

    let response: Response;
    try {
      response = await fetch(BREVO_URL, {
        method: 'POST',
        headers: { 'api-key': apiKey, 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify(body),
      });
    } catch {
      this.logger.error('Brevo request failed (network error).');
      throw new EmailProviderError();
    }
    if (!response.ok) {
      this.logger.error(`Brevo responded with status ${response.status}.`);
      throw new EmailProviderError();
    }
    const data = (await response.json().catch(() => ({}))) as { messageId?: string; messageIds?: string[] };
    const messageIds = data.messageIds ?? (data.messageId ? [data.messageId] : []);
    return { dryRun: false, messageIds };
  }
}

/** Raised when the provider call fails (the service stores a FAILED record and answers 502). */
export class EmailProviderError extends Error {
  constructor() {
    super('Email provider failure');
  }
}
