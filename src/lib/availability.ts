/** Smart Campus room availability rules (AC1–AC6). Pure functions, no side effects. */

export const MAX_MINUTES = 120;
export const DAY_END = 24 * 60;

export interface Booking {
  id: string;
  title: string;
  start: number; // minutes after midnight
  end: number;
}

export interface Room {
  id: string;
  name: string;
  blocked: boolean;
  blockedReason?: string;
  bookings: readonly Booking[];
}

export interface BookingRequest {
  start: number;
  end: number;
}

export interface Verdict {
  available: boolean;
  messages: string[];
}

/** 90 -> "01:30" */
export function toClock(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/** "01:30" -> 90, or null if the text is not a valid time. */
export function fromClock(text: string): number | null {
  const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(text.trim());
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
}

/** AC1, AC2, AC6: checks on the request itself. */
export function validateRequest(req: BookingRequest, now: number): string[] {
  const problems: string[] = [];
  const length = req.end - req.start;

  if (req.start <= now) {
    problems.push(`Start time ${toClock(req.start)} is not in the future (now ${toClock(now)}).`);
  }
  if (length <= 0) {
    problems.push('End time must be later than start time.');
  } else if (length > MAX_MINUTES) {
    const over = length - MAX_MINUTES;
    const latestEnd = toClock(req.start + MAX_MINUTES);
    problems.push(
      `Duration is ${length} minutes, which is ${over} minute${over === 1 ? '' : 's'} over the ` +
        `${MAX_MINUTES}-minute limit. Choose an end time no later than ${latestEnd}.`
    );
  }
  return problems;
}

/** AC3: bookings that share at least one minute with the request. Touching ends do not count. */
export function clashes(room: Room, req: BookingRequest): Booking[] {
  return room.bookings.filter((b) => req.start < b.end && b.start < req.end);
}

/** AC1–AC6 combined. Never changes the room or its bookings (AC5). */
export function checkRoom(room: Room, req: BookingRequest, now: number): Verdict {
  if (room.blocked) {
    const why = room.blockedReason ? `: ${room.blockedReason}` : '';
    return { available: false, messages: [`${room.name} is blocked${why}.`] };
  }
  const messages = validateRequest(req, now);
  if (messages.length === 0) {
    for (const b of clashes(room, req)) {
      messages.push(`Overlaps "${b.title}" ${toClock(b.start)}–${toClock(b.end)}.`);
    }
  }
  return { available: messages.length === 0, messages };
}
