import { describe, expect, it } from 'vitest';
import { checkRoom, type Room } from './availability';
import { ROOMS } from './rooms';

/** Issue #2: regression tests for the 120/121-minute boundary. */
const t = (h: number, m = 0) => h * 60 + m;
const lab = ROOMS[0];
const hall = ROOMS[1];
const NOW = t(8);

describe('duration boundary (AC2, AC6)', () => {
  it('0 minutes is rejected', () => {
    expect(checkRoom(lab, { start: t(14), end: t(14) }, NOW).messages).toEqual([
      'End time must be later than start time.',
    ]);
  });

  it('exactly 120 minutes is available', () => {
    expect(checkRoom(lab, { start: t(17), end: t(19) }, NOW)).toEqual({ available: true, messages: [] });
  });

  it('121 minutes shows the clear message with the latest valid end time', () => {
    expect(checkRoom(lab, { start: t(17), end: t(19, 1) }, NOW).messages).toEqual([
      'Duration is 121 minutes, which is 1 minute over the 120-minute limit. Choose an end time no later than 19:00.',
    ]);
  });
});

describe('unchanged behaviour (AC3, AC4, AC5)', () => {
  it('overlap is still unavailable', () => {
    expect(checkRoom(lab, { start: t(10), end: t(11) }, NOW).available).toBe(false);
  });

  it('blocked room is still unavailable', () => {
    expect(checkRoom(hall, { start: t(17), end: t(18) }, NOW).available).toBe(false);
  });

  it('adjacent interval touching both neighbours is available', () => {
    expect(checkRoom(lab, { start: t(10, 30), end: t(12) }, NOW).available).toBe(true);
  });

  it('bookings are unchanged after checks', () => {
    const before: Room = structuredClone(lab);
    checkRoom(lab, { start: t(17), end: t(19, 1) }, NOW);
    checkRoom(lab, { start: t(10), end: t(11) }, NOW);
    expect(lab).toEqual(before);
  });
});
