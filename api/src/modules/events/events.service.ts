import { Injectable } from '@nestjs/common';
import { pySorted } from '../../common/py-compat';
import { filterByYear } from '../../common/year';
import { DataStoreService, Dict } from '../../persistence/data-store.service';

/** Newest first: by event date, then creation time (same order as `GET /api/events`). */
export function sortEventsNewestFirst(events: Dict[]): Dict[] {
  return pySorted(events, (event) => [event.date, event.createdAt ?? ''], true);
}

@Injectable()
export class EventsService {
  constructor(private readonly store: DataStoreService) {}

  private async organizedBy(userId: string, year: number): Promise<Dict[]> {
    const events = filterByYear(await this.store.eventsRepo.read(), year);
    return events.filter((event) => event.organizerId === userId);
  }

  /** Events the user organized that year (`organizerId`, as used by scoring), newest first. */
  async listOrganizedBy(userId: string, year: number): Promise<Dict[]> {
    return sortEventsNewestFirst(await this.organizedBy(userId, year));
  }

  async countOrganizedBy(userId: string, year: number): Promise<number> {
    return (await this.organizedBy(userId, year)).length;
  }
}
