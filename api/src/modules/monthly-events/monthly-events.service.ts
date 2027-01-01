import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { CurrentUserData } from '../../common/auth/current-user';
import { FIRST_BIMONTHLY_YEAR, periodMonths } from '../../common/bimester';
import { httpError } from '../../common/http-errors';
import { isoMonth, pyUtcNowIso } from '../../common/py-compat';
import { filterByYear, yearOf } from '../../common/year';
import { uniqueOrganizerIds } from '../../core/organizers';
import { DataStoreService, Dict } from '../../persistence/data-store.service';
import { EventInput, MIN_ATTENDEES_MSG, MIN_EVENT_ATTENDEES, toStoredFields } from '../events/events.schemas';

/** Shared monthly-event logic (used by the monthly-events and admin controllers). */
@Injectable()
export class MonthlyEventsService {
  constructor(private readonly store: DataStoreService) {}

  /**
   * Assignment of each month in the period of `month`: the assigned name, and
   * its user when it is in the allowed list.
   */
  async getPeriodAssignments(year: number, month: number): Promise<Array<{ name?: string; user?: Dict }>> {
    const assignments = await this.store.getMonthlyAssignments(year);
    const users = await this.store.getAllowedUsers();
    return periodMonths(year, month).map((periodMonth) => {
      const name = assignments[String(periodMonth)];
      return { name, user: name ? users.find((user) => user.name === name) : undefined };
    });
  }

  assertMonthlyPayloadComplete(payload: EventInput): void {
    const missing: string[] = [];
    if (!(payload.location && payload.location.trim())) missing.push('ubicación');
    if (payload.amount === null) missing.push('monto');
    if (!(payload.imageUrl && payload.imageUrl.trim())) missing.push('imagen');
    if (missing.length) throw httpError(400, `Campos obligatorios faltantes: ${missing.join(', ')}.`);
  }

  /**
   * Creates the monthly event of the period of `month` (a month before 2027, a
   * bimester afterwards). Only its assigned organizers can create it
   * (`requireAssignedUser`); admins can create any period.
   */
  async createMonthlyEvent(
    month: number,
    payload: EventInput,
    currentUser: CurrentUserData,
    requireAssignedUser: boolean,
  ): Promise<Dict> {
    if (!(month >= 1 && month <= 12)) throw httpError(400, 'Mes inválido.');
    if (payload.attendeeIds.length < MIN_EVENT_ATTENDEES) throw httpError(400, MIN_ATTENDEES_MSG);
    this.assertMonthlyPayloadComplete(payload);

    const year = yearOf(payload.date)!;
    const bimonthly = year >= FIRST_BIMONTHLY_YEAR;
    const months = periodMonths(year, month);
    const assignments = await this.getPeriodAssignments(year, month);
    if (assignments.some(({ name }) => !name)) {
      throw httpError(
        404,
        bimonthly ? 'Falta asignar organizadores para este bimestre.' : 'No hay organizador asignado para este mes.',
      );
    }
    if (assignments.some(({ user }) => !user)) {
      throw httpError(400, 'El organizador asignado no está en la lista de usuarios habilitados.');
    }
    const organizerIds = uniqueOrganizerIds(assignments.map(({ user }) => user!.id));

    if (requireAssignedUser && !organizerIds.includes(currentUser.id)) {
      throw httpError(403, 'Este mes no te toca organizar a vos.');
    }
    if (bimonthly && !months.includes(isoMonth(payload.date))) {
      throw httpError(400, 'La fecha tiene que estar dentro del bimestre.');
    }

    const events = await this.store.eventsRepo.read();
    const exists = filterByYear(events, year).some(
      (item) => item.eventType === 'monthly_event' && months.includes(isoMonth(item.date)),
    );
    if (exists) {
      throw httpError(400, bimonthly ? 'Ese bimestre ya tiene evento del mes.' : 'Ese mes ya tiene evento del mes.');
    }

    const now = pyUtcNowIso();
    const event = {
      ...toStoredFields(payload, organizerIds),
      eventType: 'monthly_event',
      id: randomUUID(),
      creatorId: currentUser.id,
      createdAt: now,
      updatedAt: now,
    };
    events.push(event);
    await this.store.eventsRepo.write(events);
    return event;
  }
}
