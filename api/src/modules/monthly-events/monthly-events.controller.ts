import { Controller, Get, HttpCode, Post, Put, UploadedFiles } from '@nestjs/common';
import { FIRST_BIMONTHLY_YEAR, periodMonths, periodStartMonths } from '../../common/bimester';
import { CurrentUser, CurrentUserData } from '../../common/auth/current-user';
import { Authenticated } from '../../common/auth/guards';
import { httpError } from '../../common/http-errors';
import { isoMonth, pyUtcNowIso } from '../../common/py-compat';
import { AcceptUploads, requireUploadedFile } from '../../common/upload';
import { pyInt, pyStr } from '../../common/validation/py-schema';
import { ValidateRequest, VBody, VParams } from '../../common/validation/request-validation';
import { assertYearEditable, filterByYear, RequestYear, yearOf } from '../../common/year';
import { ImageService } from '../../core/image.service';
import { organizerIdsOf, uniqueOrganizerIds } from '../../core/organizers';
import { RolesService } from '../../core/roles.service';
import { monthlyEventScore } from '../../core/scoring';
import { VoteService } from '../../core/vote.service';
import { DataStoreService } from '../../persistence/data-store.service';
import { EventCreate, EventInput, EventUpdate, MIN_ATTENDEES_MSG, MIN_EVENT_ATTENDEES, serializeEvent, toStoredFields } from '../events/events.schemas';
import { MonthlyEventsService } from './monthly-events.service';

export const MonthParam = { month: pyInt() };

@Controller('api/monthly-events')
@Authenticated()
export class MonthlyEventsController {
  constructor(
    private readonly store: DataStoreService,
    private readonly monthly: MonthlyEventsService,
    private readonly images: ImageService,
    private readonly roles: RolesService,
    private readonly votes: VoteService,
  ) {}

  @Get()
  async listMonthlyEvents(@RequestYear() year: number) {
    const assignments = await this.store.getMonthlyAssignments(year);
    const events = filterByYear(await this.store.eventsRepo.read(), year);
    const averages = await this.votes.getVoteAveragesByEvent();
    const cards = [];
    for (const month of periodStartMonths(year)) {
      const months = periodMonths(year, month);
      // `assignedMonth` is present only in imported historical events held outside their month.
      const event = events.find(
        (item) => item.eventType === 'monthly_event' && months.includes(item.assignedMonth ?? isoMonth(item.date)),
      );
      const average = event ? averages[event.id] : undefined;
      const organizerNames = months.map((periodMonth) => assignments[String(periodMonth)]).filter(Boolean);
      cards.push({
        month,
        months,
        organizerNames,
        // Temporary compatibility for a web that does not read `organizerNames` yet.
        organizerName: organizerNames[0] ?? 'Sin asignar',
        event: event ? serializeEvent(event) : null,
        generalAverage: average === undefined ? null : monthlyEventScore(average),
      });
    }
    return cards;
  }

  @Post('images')
  @HttpCode(200)
  @AcceptUploads()
  async uploadImage(@UploadedFiles() files: Express.Multer.File[]) {
    const file = requireUploadedFile(files);
    return { url: await this.images.saveUploadedImage(file) };
  }

  @Post(':month/event')
  @HttpCode(201)
  @ValidateRequest({ params: MonthParam, body: EventCreate })
  async createMonthlyEvent(
    @VParams() params: { month: number },
    @VBody() payload: EventInput,
    @CurrentUser() currentUser: CurrentUserData,
  ) {
    return serializeEvent(await this.monthly.createMonthlyEvent(params.month, payload, currentUser, true));
  }

  @Put(':event_id')
  @ValidateRequest({ params: { event_id: pyStr() }, body: EventUpdate })
  async updateMonthlyEvent(
    @VParams() params: { event_id: string },
    @VBody() payload: EventInput,
    @CurrentUser() currentUser: CurrentUserData,
  ) {
    if (payload.attendeeIds.length < MIN_EVENT_ATTENDEES) throw httpError(400, MIN_ATTENDEES_MSG);
    this.monthly.assertMonthlyPayloadComplete(payload);

    const events = await this.store.eventsRepo.read();
    const idx = events.findIndex((item) => item.id === params.event_id);
    if (idx === -1) throw httpError(404, 'Evento no encontrado.');
    const event = events[idx];
    if (event.eventType !== 'monthly_event') throw httpError(400, 'No es un evento del mes.');

    const year = yearOf(event.date)!;
    const month = isoMonth(event.date);
    const assignments = await this.monthly.getPeriodAssignments(year, month);
    const isCreator = event.creatorId === currentUser.id;
    const isAssigned = assignments.some(({ user }) => user?.id === currentUser.id);
    if (!(isCreator || isAssigned || (await this.roles.isAdmin(currentUser)))) {
      throw httpError(403, 'No tenés permisos para editar este evento.');
    }
    assertYearEditable(event.date);
    if (
      year >= FIRST_BIMONTHLY_YEAR &&
      (yearOf(payload.date) !== year || !periodMonths(year, month).includes(isoMonth(payload.date)))
    ) {
      throw httpError(400, 'La fecha tiene que estar dentro del bimestre.');
    }

    // Organizers come from the assignments, never from the payload.
    const organizerIds = assignments.every(({ user }) => user)
      ? uniqueOrganizerIds(assignments.map(({ user }) => user!.id))
      : organizerIdsOf(event);
    const updated = {
      ...toStoredFields(payload, organizerIds),
      eventType: 'monthly_event',
      id: event.id,
      creatorId: event.creatorId,
      createdAt: event.createdAt,
      updatedAt: pyUtcNowIso(),
    };
    events[idx] = updated;
    await this.store.eventsRepo.write(events);
    return serializeEvent(updated);
  }
}
