import { isValidDate, isValidDateRange } from './trip-validation';

describe('isValidDate', () => {
  it('accepts real calendar dates in YYYY-MM-DD format', () => {
    expect(isValidDate('2028-02-29')).toBe(true);
    expect(isValidDate('2027-02-29')).toBe(false);
    expect(isValidDate('2028-2-09')).toBe(false);
    expect(isValidDate('not-a-date')).toBe(false);
  });
});

describe('isValidDateRange', () => {
  it('accepts a chronological range including the same-day range', () => {
    expect(isValidDateRange('2028-05-10', '2028-05-14')).toBe(true);
    expect(isValidDateRange('2028-05-10', '2028-05-10')).toBe(true);
  });

  it('rejects reversed or invalid dates', () => {
    expect(isValidDateRange('2028-05-14', '2028-05-10')).toBe(false);
    expect(isValidDateRange('2028-02-30', '2028-03-01')).toBe(false);
  });
});
