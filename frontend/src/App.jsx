import Lobby from './lobby/Lobby';
import Room from './room/Room';

function CurrentPage({ path }) {
  if (path === '/started') {
    return (
      <main className="panel">
        <p className="kicker">Game in progress</p>
        <h1>The round has already started.</h1>
        <p>Join when it ends or look for another room.</p>
        <a className="primary" href="/">Browse open rooms</a>
      </main>
    );
  }

  const username = sessionStorage.username || localStorage.username;
  const roomName = sessionStorage.roomName || localStorage.roomName;
  if (path === '/room' && username && roomName) {
    return <Room username={username} roomName={roomName} />;
  }
  return <Lobby />;
}

export default function App() {
  const path = location.pathname;
  return (
    <>
      <nav>
        <a className="brand" href="/">Guess<span>LoL</span></a>
        {path !== '/' && <a href="/">Back to lobby</a>}
      </nav>
      <CurrentPage path={path} />
    </>
  );
}
