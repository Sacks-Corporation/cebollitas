import { z } from 'zod';
import { opt, serializeDatetime } from '../../common/serialize';
import { FieldError, pyModel, pyStr } from '../../common/validation/py-schema';
import { Dict } from '../../persistence/data-store.service';
import { SITE_RENEWAL_DEFAULT_SUBJECT } from './templates/site-renewal.template';

/** Email types. Add a type here, a template in `templates/` and a service method. */
export const EMAIL_TYPES = ['Announcement', 'SiteRenewal'] as const;
export type EmailType = (typeof EMAIL_TYPES)[number];

export const EMAIL_STATUSES = ['SENT', 'FAILED', 'DRY_RUN'] as const;
export type EmailStatus = (typeof EMAIL_STATUSES)[number];

function stripText(value: string): string {
  const stripped = value.trim();
  if (!stripped) throw new FieldError('El campo no puede quedar vacío.');
  return stripped;
}

const announcementShape = {
  subject: pyStr({ minLength: 1, maxLength: 150 }),
  title: pyStr({ minLength: 1, maxLength: 150 }),
  message: pyStr({ minLength: 1, maxLength: 10000 }),
};

export type AnnouncementInput = { [K in keyof typeof announcementShape]: z.output<(typeof announcementShape)[K]> };

export const AnnouncementCreate = pyModel(announcementShape, {
  name: 'AnnouncementCreate',
  fieldValidators: { subject: stripText, title: stripText, message: stripText },
});

const siteRenewalShape = {
  subject: pyStr({ minLength: 1, maxLength: 150, default: SITE_RENEWAL_DEFAULT_SUBJECT }),
};

export type SiteRenewalInput = { [K in keyof typeof siteRenewalShape]: z.output<(typeof siteRenewalShape)[K]> };

export const SiteRenewalCreate = pyModel(siteRenewalShape, {
  name: 'SiteRenewalCreate',
  fieldValidators: { subject: stripText },
});

/** Response model: the rendered HTML and provider ids are not echoed. */
export function serializeEmail(item: Dict) {
  return {
    id: item.id,
    type: item.type,
    subject: item.subject,
    status: item.status,
    recipientsCount: item.recipientsCount,
    createdBy: item.createdBy,
    createdAt: serializeDatetime(item.createdAt),
    sentAt: opt(item.sentAt) === null ? null : serializeDatetime(item.sentAt),
  };
}
