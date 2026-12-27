/**
 * Year scoping. List/aggregate GETs are scoped by the `X-Year` request header
 * (current UTC year when missing), and records of past years are read-only.
 *
 * Filtering belongs in services/controllers, never in the repositories: writes
 * replace the whole collection, so a filtered read would delete other years.
 */
import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';
import { httpError } from './http-errors';
import { todayUtc } from './py-compat';
import { validationError } from './validation/request-validation';

export const YEAR_HEADER = 'X-Year';
export const MIN_YEAR = 2000;
export const MAX_YEAR = 2100;
export const PAST_YEAR_MSG = 'No se pueden modificar registros de años anteriores.';

export function currentYear(now: Date = new Date()): number {
  return Number(todayUtc(now).slice(0, 4));
}

function invalidYear(type: string, msg: string, input: string, ctx?: Record<string, unknown>) {
  return validationError([{ type, loc: ['header', YEAR_HEADER], msg, input, ...(ctx ? { ctx } : {}) }]);
}

/** Parses the `X-Year` header value; missing or blank means the current year. */
export function parseYearHeader(value: unknown, now: Date = new Date()): number {
  const raw = (Array.isArray(value) ? value.join(', ') : typeof value === 'string' ? value : '').trim();
  if (!raw) return currentYear(now);

  const unparsable = () => invalidYear('int_parsing', 'Input should be a valid integer, unable to parse string as an integer', raw);
  if (!/^\d+$/.test(raw)) throw unparsable();
  const year = Number(raw);
  if (year < MIN_YEAR) {
    throw invalidYear('greater_than_equal', `Input should be greater than or equal to ${MIN_YEAR}`, raw, { ge: MIN_YEAR });
  }
  if (year > MAX_YEAR) {
    throw invalidYear('less_than_equal', `Input should be less than or equal to ${MAX_YEAR}`, raw, { le: MAX_YEAR });
  }
  if (raw.length !== 4) throw unparsable();
  return year;
}

/** The year requested through the `X-Year` header. */
export const RequestYear = createParamDecorator((_data: unknown, ctx: ExecutionContext) =>
  parseYearHeader(ctx.switchToHttp().getRequest<Request>().headers[YEAR_HEADER.toLowerCase()]),
);

/** Year of a stored ISO date (`YYYY-MM-DD...`), or null when there is none. */
export function yearOf(isoDate: unknown): number | null {
  const match = typeof isoDate === 'string' ? /^(\d{4})-/.exec(isoDate) : null;
  return match ? Number(match[1]) : null;
}

/** Records whose `field` date falls in `year`. */
export function filterByYear<T extends Record<string, any>>(items: T[], year: number, field = 'date'): T[] {
  return items.filter((item) => yearOf(item[field]) === year);
}

/** Rejects changes to a record whose stored date belongs to a previous year. */
export function assertYearEditable(isoDate: unknown, now: Date = new Date()): void {
  const year = yearOf(isoDate);
  if (year !== null && year < currentYear(now)) throw httpError(400, PAST_YEAR_MSG);
}
