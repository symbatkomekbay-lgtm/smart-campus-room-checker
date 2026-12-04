import { useState } from 'react';
import { checkRoom, fromClock, toClock, type Verdict } from './lib/availability';
import { ROOMS } from './lib/rooms';

const box: React.CSSProperties = { fontFamily: 'system-ui, sans-serif', maxWidth: 520, margin: '40px auto', padding: 24 };

export default function App() {
  const [roomId, setRoomId] = useState(ROOMS[0].id);
  const [now, setNow] = useState('08:00');
  const [start, setStart] = useState('13:00');
  const [end, setEnd] = useState('14:00');
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const room = ROOMS.find((r) => r.id === roomId)!;

  function onCheck() {
    const n = fromClock(now), s = fromClock(start), e = fromClock(end);
    if (n === null || s === null || e === null) {
      setVerdict({ available: false, messages: ['Please enter times as HH:MM.'] });
      return;
    }
    setVerdict(checkRoom(room, { start: s, end: e }, n));
  }

  return (
    <main style={box}>
      <h1>Smart Campus — Room Availability</h1>
      <label>Room{' '}
        <select value={roomId} onChange={(ev) => setRoomId(ev.target.value)}>
          {ROOMS.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
        </select>
      </label>
      <p>
        <label>Now <input value={now} onChange={(ev) => setNow(ev.target.value)} size={5} /></label>{' '}
        <label>Start <input value={start} onChange={(ev) => setStart(ev.target.value)} size={5} /></label>{' '}
        <label>End <input value={end} onChange={(ev) => setEnd(ev.target.value)} size={5} /></label>{' '}
        <button onClick={onCheck}>Check</button>
      </p>
      <h3>Existing bookings</h3>
      <ul>
        {room.bookings.length === 0 && <li>None</li>}
        {room.bookings.map((b) => <li key={b.id}>{toClock(b.start)}–{toClock(b.end)} {b.title}</li>)}
      </ul>
      {verdict && (
        <section aria-live="polite" style={{ padding: 12, borderRadius: 8, background: verdict.available ? '#e6f6ea' : '#fdecec' }}>
          <strong>{verdict.available ? 'Available' : 'Unavailable'}</strong>
          <ul>{verdict.messages.map((m) => <li key={m}>{m}</li>)}</ul>
        </section>
      )}
    </main>
  );
}
