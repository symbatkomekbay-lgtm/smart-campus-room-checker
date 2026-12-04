import type { Room } from './availability';

/** Fictional demo rooms. Times are minutes after midnight. */
export const ROOMS: Room[] = [
  {
    id: 'lab-101',
    name: 'Lab 101',
    blocked: false,
    bookings: [
      { id: 'k1', title: 'Physics lab', start: 9 * 60, end: 10 * 60 + 30 },
      { id: 'k2', title: 'Robotics club', start: 12 * 60, end: 13 * 60 },
      { id: 'k3', title: 'Exam prep', start: 15 * 60, end: 16 * 60 },
    ],
  },
  {
    id: 'hall-a',
    name: 'Lecture Hall A',
    blocked: true,
    blockedReason: 'Projector repair',
    bookings: [],
  },
];
