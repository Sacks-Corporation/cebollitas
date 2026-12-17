import { renderAnnouncement } from './announcement.template';

/** One renderer per email type (keys match `EMAIL_TYPES`). New type = enum entry + template file + entry here. */
export const EMAIL_TEMPLATES = {
  Announcement: renderAnnouncement,
} as const;
