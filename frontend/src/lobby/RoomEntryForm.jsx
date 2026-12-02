import { useState } from 'react';
import { request } from '../services/api';

export default function RoomEntryForm({ rooms, mode, onModeChange, selected, onSelect, error, onError }) {
  const [name, setName] = useState(sessionStorage.username || '');
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const joining = mode === 'join';

  async function enterRoom(event) {
    event.preventDefault();
    const username = name.trim();
    const roomName = (joining ? selected : draft).trim();
    if (!username || !roomName) {
      onError('Enter your name and choose a room.');
      return;
    }
    setBusy(true);
    onError('');
    try {
      await request(mode, { username, roomName });
      sessionStorage.username = username;
      sessionStorage.roomName = roomName;
      location.assign('/room');
    } catch (error) {
      onError(error.message);
      setBusy(false);
    }
  }

  const submitLabel = joining ? 'Join room' : 'Create room';
  return (
    <section className="panel setup">
      <h2>{joining ? 'Join a room' : 'Create your room'}</h2>
      <div className="switch">
        <button aria-pressed={!joining} onClick={() => onModeChange('createRoom')}>Create room</button>
        <button aria-pressed={joining} onClick={() => onModeChange('join')}>Join</button>
      </div>
      <form onSubmit={enterRoom}>
        <label>
          Your name
          <input required value={name} onChange={e => setName(e.target.value)} placeholder="Summoner name" />
        </label>
        {joining ? (
          <label>
            Room
            <select required value={selected} onChange={e => onSelect(e.target.value)}>
              <option value="">Choose an open room</option>
              {rooms?.map(room => <option key={room.name}>{room.name}</option>)}
            </select>
          </label>
        ) : (
          <label>
            Room name
            <input required value={draft} onChange={e => setDraft(e.target.value)} placeholder="For example, The Rift" />
          </label>
        )}
        {error && <p role="alert">{error}</p>}
        <button className="primary" disabled={busy}>{busy ? 'Joining…' : submitLabel}</button>
      </form>
    </section>
  );
}
