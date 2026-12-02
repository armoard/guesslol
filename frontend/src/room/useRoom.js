import { useEffect, useReducer, useRef, useState } from 'react';
import { Client } from '@stomp/stompjs';
import { request } from '../services/api';
import { game, initial } from './game';

export default function useRoom(username, roomName) {
  const [state, dispatch] = useReducer(game, initial);
  const [connection, setConnection] = useState('Connecting…');
  const [error, setError] = useState('');
  const [now, setNow] = useState(Date.now);
  const [pending, setPending] = useState(false);
  const [finishAttempt, setFinishAttempt] = useState(0);
  const client = useRef(null);
  const guessedDeadline = useRef(null);
  const room = encodeURIComponent(roomName);

  useEffect(() => {
    let active = true;
    let rosterVersion = 0;
    const url = new URL('/chat', location.href);
    url.protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
    url.search = new URLSearchParams({ username, roomName });
    const socket = new Client({ brokerURL: url.href, reconnectDelay: 0 });
    client.current = socket;

    socket.onConnect = async () => {
      if (!active) return;
      socket.subscribe('/topic/chat/' + roomName, frame => {
        if (!active) return;
        const event = JSON.parse(frame.body);
        if (['round_info', 'user_joined', 'user_left'].includes(event.type)) rosterVersion++;
        const timestamp = Date.now();
        setNow(timestamp);
        dispatch({ ...event, now: timestamp });
      });
      setConnection('Online');

      // A live roster event takes precedence over an older HTTP snapshot.
      const snapshotVersion = rosterVersion;
      try {
        const players = await request('players/' + room);
        if (active && snapshotVersion === rosterVersion) dispatch({ type: 'players', players });
      } catch (error) {
        if (active) setError(error.message);
      }
    };
    socket.onWebSocketClose = () => {
      if (active) setConnection('Disconnected');
    };
    socket.onStompError = () => {
      if (active) setError('Connection lost. Return to the lobby to join again.');
    };
    socket.activate();
    return () => {
      active = false;
      socket.deactivate();
    };
  }, [roomName, room, username]);

  useEffect(() => {
    if (state.phase !== 'playing') return;
    guessedDeadline.current = null;
    const interval = setInterval(() => {
      const timestamp = Date.now();
      setNow(timestamp);
      if (timestamp >= state.until) dispatch({ type: 'timeout', until: state.until, now: timestamp });
    }, 200);
    return () => clearInterval(interval);
  }, [state.phase, state.until]);

  useEffect(() => {
    if (state.phase === 'finishing' && connection === 'Online') {
      request('terminate/' + room, null, 'POST').catch(error => setError(error.message));
    }
  }, [state.phase, room, finishAttempt, connection]);

  async function start() {
    setError('');
    setPending(true);
    try {
      await request('start/' + room, null, 'POST');
    } catch (error) {
      setError(error.message);
      dispatch({ type: 'round_terminated', content: error.message });
    } finally {
      setPending(false);
    }
  }

  function send(content) {
    if (!client.current?.connected) return false;
    try {
      client.current.publish({
        destination: '/app/chat/message',
        body: JSON.stringify({ type: 'chat_message', username, roomName, content })
      });
    } catch (error) {
      setError(error.message);
      return false;
    }

    if (state.phase === 'playing' && Date.now() < state.until && guessedDeadline.current !== state.until) {
      const champion = state.champions[state.index];
      if (content.toLowerCase() === champion.name.toLowerCase()) {
        guessedDeadline.current = state.until;
        request('advance', { username, roomName }).catch(error => {
          if (guessedDeadline.current === state.until) guessedDeadline.current = null;
          setError(error.message);
        });
      }
    }
    return true;
  }

  const seconds = Math.max(0, Math.min(25, Math.ceil((state.until - now) / 1000)));
  const retry = () => setFinishAttempt(attempt => attempt + 1);
  return { state, connection, error, seconds, pending, start, retry, send };
}
