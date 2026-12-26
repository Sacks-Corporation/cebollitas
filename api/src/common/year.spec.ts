import { HttpException } from '@nestjs/common';
import { assignmentsForYear } from '../persistence/data-store.service';
import { assertYearEditable, currentYear, filterByYear, parseYearHeader, PAST_YEAR_MSG, yearOf } from './year';

const NOW = new Date('2027-06-15T12:00:00Z');

function errorOf(fn: () => unknown) {
  try {
    fn();
  } catch (error) {
    const exception = error as HttpException;
    return { status: exception.getStatus(), ...(exception.getResponse() as { detail: any }) };
  }
  throw new Error('expected an HttpException');
}

describe('parseYearHeader', () => {
  it.each([undefined, '', '   '])('falls back to the current UTC year for %p', (value) => {
    expect(parseYearHeader(value, NOW)).toBe(2027);
    expect(parseYearHeader(value, new Date('2027-12-31T23:30:00-03:00'))).toBe(2028);
  });

  it.each([
    ['2000', 2000],
    ['2026', 2026],
    [' 2100 ', 2100],
  ])('accepts %p', (value, year) => {
    expect(parseYearHeader(value, NOW)).toBe(year);
  });

  it.each([
    ['abc', 'int_parsing'],
    ['2026.0', 'int_parsing'],
    ['-2026', 'int_parsing'],
    ['02026', 'int_parsing'],
    ['2026, 2027', 'int_parsing'],
    ['26', 'greater_than_equal'],
    ['1999', 'greater_than_equal'],
    ['2101', 'less_than_equal'],
  ])('rejects %p with a FastAPI-style 422', (value, type) => {
    const error = errorOf(() => parseYearHeader(value, NOW));
    expect(error.status).toBe(422);
    expect(error.detail).toEqual([expect.objectContaining({ type, loc: ['header', 'X-Year'], input: value })]);
  });
});

describe('year helpers', () => {
  it('reads the year of stored dates and datetimes', () => {
    expect(yearOf('2026-03-01')).toBe(2026);
    expect(yearOf('2027-03-01T10:00:00+00:00')).toBe(2027);
    expect(yearOf(undefined)).toBeNull();
    expect(yearOf('nope')).toBeNull();
  });

  it('filters by the given date field', () => {
    const items = [{ startDate: '2026-12-28' }, { startDate: '2027-01-02' }, {}];
    expect(filterByYear(items, 2026, 'startDate')).toEqual([{ startDate: '2026-12-28' }]);
  });

  it('only allows editing records of the current year or later', () => {
    expect(currentYear(NOW)).toBe(2027);
    expect(errorOf(() => assertYearEditable('2026-12-31', NOW))).toEqual({ status: 400, detail: PAST_YEAR_MSG });
    expect(() => assertYearEditable('2027-01-01', NOW)).not.toThrow();
  });
});

describe('assignmentsForYear', () => {
  it('reads the legacy flat shape as 2026', () => {
    expect(assignmentsForYear({ '1': 'Ana' }, 2026)).toEqual({ '1': 'Ana' });
    expect(assignmentsForYear({ '1': 'Ana' }, 2027)).toEqual({});
  });

  it('reads the shape grouped by year', () => {
    const stored = { '2026': { '1': 'Ana' }, '2027': { '1': 'Beto' } };
    expect(assignmentsForYear(stored, 2026)).toEqual({ '1': 'Ana' });
    expect(assignmentsForYear(stored, 2027)).toEqual({ '1': 'Beto' });
    expect(assignmentsForYear(stored, 2028)).toEqual({});
  });
});
