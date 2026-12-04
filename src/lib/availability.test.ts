import { describe, expect, it } from 'vitest';
import { checkRoom, fromClock, toClock, type Room } from './availability';
import { ROOMS } from './rooms';

const t = (h: number, m = 0) => h * 60 + m;
const lab = ROOMS[0];
const hall = ROOMS[1];
const NOW = t(8);

describe('clock helpers', () => {
  it('formats and parses times', () => {
    expect(toClock(t(9, 5))).toBe('09:05');
    expect(fromClock('13:45')).toBe(t(13, 45));
    expect(fromClock('25:00')).toBeNull();
  });
});

describe('AC1: start in the future', () => {
  it('rejects a start in the past', () => {
    expect(checkRoom(lab, { start: t(7), end: t(7, 30) }, NOW).available).toBe(false);
  });
});

describe('AC2: duration', () => {
  it('accepts 60 minutes on a free slot', () => {
    expect(checkRoom(lab, { start: t(10, 30), end: t(11, 30) }, NOW)).toEqual({ available: true, messages: [] });
  });
  it('rejects more than 120 minutes', () => {
    expect(checkRoom(lab, { start: t(17), end: t(19, 30) }, NOW).available).toBe(false);
  });
});

describe('AC3: overlap', () => {
  it('rejects a request that overlaps a booking', () => {
    const v = checkRoom(lab, { start: t(10), end: t(11) }, NOW);
    expect(v.messages).toEqual(['Overlaps "Physics lab" 09:00–10:30.']);
  });
});

describe('AC4: blocked room', () => {
  it('rejects every request in a blocked room', () => {
    expect(checkRoom(hall, { start: t(10), end: t(11) }, NOW).messages).toEqual([
      'Lecture Hall A is blocked: Projector repair.',
    ]);
  });
});

describe('AC5: no mutation', () => {
  it('leaves bookings unchanged', () => {
    const before: Room = structuredClone(lab);
    checkRoom(lab, { start: t(10), end: t(11) }, NOW);
    expect(lab).toEqual(before);
  });
});
