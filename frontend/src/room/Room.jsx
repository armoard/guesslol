import PlayerList from './PlayerList';
import RoomChat from './RoomChat';
import RoundPanel from './RoundPanel';
import useRoom from './useRoom';

export default function Room({ username, roomName }) {
  const { state, connection, error, seconds, pending, start, retry, send } = useRoom(username, roomName);
  const online = connection === 'Online';

  return (
    <main>
      <div className="roomhead">
        <div>
          <p className="kicker">Multiplayer room</p>
          <h1>{roomName}</h1>
        </div>
        <span>{connection}</span>
      </div>
      {error && <p role="alert">{error}</p>}
      <div className="grid">
        <div>
          <RoundPanel
            state={state} seconds={seconds} online={online} pending={pending}
            error={error} onStart={start} onRetry={retry}
          />
          <PlayerList players={state.players} username={username} />
        </div>
        <RoomChat messages={state.log} playing={state.phase === 'playing'} online={online} onSend={send} />
      </div>
    </main>
  );
}
