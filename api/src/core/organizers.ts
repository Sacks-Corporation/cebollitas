import { Dict } from '../persistence/data-store.service';

/**
 * Organizers of an event. Events saved before `organizerIds` existed (2025/2026)
 * only have `organizerId`; this is the only place that reads that legacy field.
 */
export function organizerIdsOf(event: Dict): string[] {
  if (Array.isArray(event.organizerIds)) return event.organizerIds;
  return event.organizerId ? [event.organizerId] : [];
}

/** Without duplicates or empty ids, keeping the order. */
export function uniqueOrganizerIds(ids: string[]): string[] {
  return [...new Set(ids.filter(Boolean))];
}
