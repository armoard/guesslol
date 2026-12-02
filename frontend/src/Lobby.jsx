import { useEffect, useState } from 'react';
import { request } from './api';

export default function Lobby() {
  const [rooms, setRooms] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [refresh, setRefresh] = useState(0);
  const [mode, setMode] = useState('createRoom');
  const [name, setName] = useState(sessionStorage.username || '');
  const [draft, setDraft] = useState('');
  const [selected, setSelected] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let active = true;
    request('all').then(data => { if (active) { setRooms(data); setLoadError(''); } })
      .catch(() => { if (active) setLoadError('Could not load rooms.'); });
    return () => { active = false; };
  }, [refresh]);
  async function enter(event) {
    event.preventDefault();
    const roomName = (mode === 'createRoom' ? draft : selected).trim();
    if (!name.trim() || !roomName) { setError('Enter your name and choose a room.'); return; }
    setBusy(true); setError('');
    try {
      await request(mode, { username: name.trim(), roomName });
      sessionStorage.username = name.trim(); sessionStorage.roomName = roomName;
      location.assign('/room');
    } catch (e) { setError(e.message); setBusy(false); }
  }
  return <main className="lobby"><section className="poster"><p className="kicker">League of Legends · Multiplayer</p><div><h1>Guess the<br/><em>champion.</em></h1><p>Identify the champion from a pixelated portrait and four ability clues. You have 25 seconds to answer in chat.</p></div></section>
<section className="panel setup"><h2>{mode==='join'?'Join a room':'Create your room'}</h2><div className="switch">{[['createRoom','Create room'],['join','Join']].map(([key,label])=><button key={key} aria-pressed={mode===key} onClick={()=>{ setMode(key); setError(''); }}>{label}</button>)}</div>
    <form onSubmit={enter}><label>Your name<input required value={name} onChange={e=>setName(e.target.value)} placeholder="Summoner name" /></label>
    {mode==='createRoom'?<label>Room name<input required value={draft} onChange={e=>setDraft(e.target.value)} placeholder="For example, The Rift" /></label>:<label>Room<select required value={selected} onChange={e=>setSelected(e.target.value)}><option value="">Choose an open room</option>{rooms?.map(r=><option key={r.name}>{r.name}</option>)}</select></label>}
    {error&&<p role="alert">{error}</p>}<button className="primary" disabled={busy}>{busy?'Joining…':mode==='join'?'Join room':'Create room'}</button></form></section>
    <section className="panel directory"><header><h2>Open rooms</h2><button className="quiet" onClick={()=>setRefresh(n=>n+1)}>Refresh</button></header>
    {loadError?<p role="alert">{loadError}</p>:rooms===null?<p>Loading rooms…</p>:rooms.length===0?<div className="empty"><strong>No open rooms yet.</strong><p>Create a room and share its name with your friends.</p></div>:rooms.map(r=><button className="row" key={r.name} onClick={()=>{setSelected(r.name);setMode('join');setError('');}}><strong>{r.name}</strong><span>{r.players} in room</span></button>)}</section></main>;
}
