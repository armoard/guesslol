import { useEffect, useState } from 'react';
import { request } from '../services/api';
import RoomEntryForm from './RoomEntryForm';
import RoomDirectory from './RoomDirectory';

export default function Lobby() {
  const [rooms, setRooms] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [refresh, setRefresh] = useState(0);
  const [mode, setMode] = useState('createRoom');
  const [selected, setSelected] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadRooms() {
      try {
        const list = await request('all');
        if (active) {
          setRooms(list);
          setLoadError('');
        }
      } catch {
        if (active) setLoadError('Could not load rooms.');
      }
    }
    loadRooms();
    return () => { active = false; };
  }, [refresh]);

  function changeMode(nextMode) {
    setError('');
    setMode(nextMode);
  }

  function selectRoom(roomName) {
    setSelected(roomName);
    changeMode('join');
  }

  return (
    <main className="lobby">
      <section className="poster">
        <p className="kicker">League of Legends · Multiplayer</p>
        <div>
          <h1>Guess the<br /><em>champion.</em></h1>
          <p>Identify the champion from a pixelated portrait and four ability clues. You have 25 seconds to answer in chat.</p>
        </div>
      </section>
      <RoomEntryForm
        rooms={rooms} mode={mode} onModeChange={changeMode}
        selected={selected} onSelect={setSelected} error={error} onError={setError}
      />
      <RoomDirectory
        rooms={rooms} error={loadError} onSelect={selectRoom}
        onRefresh={() => setRefresh(value => value + 1)}
      />
    </main>
  );
}
