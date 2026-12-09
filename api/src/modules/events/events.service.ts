import { Injectable } from '@nestjs/common';
import { pySorted } from '../../common/py-compat';
import { DataStoreService, Dict } from '../../persistence/data-store.service';

/** Newest first: by event date, then creation time (same order as `GET /api/events`). */
export function sortEventsNewestFirst(events: Dict[]): Dict[] {
  return pySorted(events, (event) => [event.date, event.createdAt ?? ''], true);
}

@Injectable()
export class EventsService {
  constructor(private readonly store: DataStoreService) {}

  /** Events the user organized (`organizerId`, as used by scoring), newest first. */
  async listOrganizedBy(userId: string): Promise<Dict[]> {
    const events = await this.store.eventsRepo.read();
    return sortEventsNewestFirst(events.filter((event) => event.organizerId === userId));
  }

  async countOrganizedBy(userId: string): Promise<number> {
    const events = await this.store.eventsRepo.read();
    return events.filter((event) => event.organizerId === userId).length;
  }
}
