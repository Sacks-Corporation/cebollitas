import { renderAnnouncement } from './announcement.template';
import { renderSiteRenewal } from './site-renewal.template';

/** One renderer per email type (keys match `EMAIL_TYPES`). New type = enum entry + template file + entry here. */
export const EMAIL_TEMPLATES = {
  Announcement: renderAnnouncement,
  SiteRenewal: renderSiteRenewal,
} as const;
