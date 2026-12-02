import {createRoot} from 'react-dom/client';
import Lobby from './Lobby';
import Room from './Room';
import './style.css';

function App(){
  const page=location.pathname;
  const username=sessionStorage.username||localStorage.username;
  const roomName=sessionStorage.roomName||localStorage.roomName;
  const waiting=page==='/started';
  return <><nav><a className="brand" href="/">Guess<span>LoL</span></a>{page!=='/'&&<a href="/">Back to lobby</a>}</nav>
  {waiting?<main className="panel"><p className="kicker">Game in progress</p><h1>The round has already started.</h1><p>Join when it ends or look for another room.</p><a className="primary" href="/">Browse open rooms</a></main>:page==='/room'&&username&&roomName?<Room username={username} roomName={roomName}/>:<Lobby/>}</>;
}
createRoot(document.getElementById('root')).render(<App/>);
