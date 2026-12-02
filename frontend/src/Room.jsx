import Clues from './Clues';
import { useEffect, useReducer, useRef, useState } from 'react';
import { Client } from '@stomp/stompjs';
import { request } from './api';
import { game, initial } from './game';

export default function Room({username,roomName}) {
  const [state,dispatch]=useReducer(game,initial);
  const [connection,setConnection]=useState('Connecting…');
  const [error,setError]=useState('');
  const [input,setInput]=useState('');
  const [now,setNow]=useState(Date.now);
  const [pending,setPending]=useState(false);
  const [retry,setRetry]=useState(0);
  const client=useRef(null), log=useRef(null), guess=useRef(null);
  const room=encodeURIComponent(roomName), online=connection==='Online';
  useEffect(()=>{
    let active=true, version=0;
    const url=new URL('/chat', location.href);
    url.protocol=location.protocol==='https:'?'wss:':'ws:';
    url.search=new URLSearchParams({username,roomName});
    const socket=new Client({brokerURL:url.href,reconnectDelay:0});
    client.current=socket;
    socket.onConnect=()=>{
      if(!active) return;
      socket.subscribe('/topic/chat/'+roomName, frame=>{
        if(!active) return;
        const event=JSON.parse(frame.body);
        if(['round_info','user_joined','user_left'].includes(event.type)) version++;
        const time=Date.now(); setNow(time); dispatch({...event,now:time});
      });
      setConnection('Online');
      const before=version;
      request('players/'+room).then(players=>{if(active&&version===before) dispatch({type:'players',players});})
        .catch(e=>{if(active)setError(e.message);});
    };
    socket.onWebSocketClose=()=>{if(active)setConnection('Disconnected');};
    socket.onStompError=()=>{if(active)setError('Connection lost. Return to the lobby to join again.');};
    socket.activate();
    return ()=>{active=false;socket.deactivate();};
  },[roomName,room,username]);
  useEffect(()=>{
    if(state.phase!=='playing')return;
    guess.current=null;
    const tick=()=>{const t=Date.now();setNow(t);if(t>=state.until)dispatch({type:'timeout',until:state.until,now:t});};
    const id=setInterval(tick,200);return ()=>clearInterval(id);
  },[state.phase,state.until]);
  useEffect(()=>{
    if(state.phase==='finishing'&&online)request('terminate/'+room,null,'POST').catch(e=>setError(e.message));
  },[state.phase,room,retry,online]);
  useEffect(()=>{if(log.current)log.current.scrollTop=log.current.scrollHeight;},[state.log]);
  async function start(){
    setError('');setPending(true);
    try{await request('start/'+room,null,'POST');}catch(e){setError(e.message);dispatch({type:'round_terminated',content:e.message});}finally{setPending(false);}
  }
  const champion=state.champions[state.index], playing=state.phase==='playing';
  const seconds=Math.max(0,Math.min(25,Math.ceil((state.until-now)/1000)));
  async function send(e){
    e.preventDefault();const content=input.trim();if(!content||!client.current?.connected)return;
    try{
      client.current.publish({destination:'/app/chat/message',body:JSON.stringify({type:'chat_message',username,roomName,content})});
      setInput('');
      if(playing && Date.now()<state.until && content.toLowerCase()===champion.name.toLowerCase() && guess.current!==state.until){
        guess.current=state.until;await request('advance',{username,roomName});
      }
    }catch(e){guess.current=null;setError(e.message);}
  }
  return <main><div className="roomhead"><div><p className="kicker">Multiplayer room</p><h1>{roomName}</h1></div><span>{connection}</span></div>
  {error&&<p role="alert">{error}</p>}
  <div className="grid"><div><section className="panel arena">{playing?<><header><h2>Champion {state.index+1} of {state.champions.length}</h2><b className="clock">{seconds} s</b></header><progress max="25" value={seconds} aria-label="Time remaining"/><Clues key={champion.name} champion={champion} seconds={seconds}/><p>Type your guess in the chat.</p></>:<><p className="kicker">Waiting room</p><h2>{state.winner?'Round results':'Ready to play?'}</h2><p role="status">{state.winner||'Each correct guess earns one point. Ability clues appear every five seconds.'}</p>
  {state.phase==='finishing'&&error?<button onClick={()=>setRetry(n=>n+1)}>Retry finishing round</button>:<button className="primary" disabled={!online||pending||state.phase!=='waiting'} onClick={start}>{state.phase==='starting'?'Preparing champions…':state.phase==='finishing'?'Finishing round…':'Start round'}</button>}</>}</section>
  <section className="panel roster"><h2>Players</h2>{[...state.players].sort((a,b)=>b.score-a.score).map(p=><div className="row" key={p.username}><strong>{p.username}{p.username===username?' (you)':''}</strong><span>{p.score} pts</span></div>)}</section></div>
  <section className="panel chat"><h2>Room chat</h2><div className="messages" role="log" ref={log}>{state.log.length?state.log.map((msg,i)=><p key={i}>{msg}</p>):<p>Messages and correct guesses appear here.</p>}</div><form onSubmit={send}><label htmlFor="msg">{playing?'Your guess or message':'Your message'}</label><input id="msg" value={input} onChange={e=>setInput(e.target.value)} autoComplete="off" disabled={!online}/><button className="primary" disabled={!online||!input.trim()}>Send</button></form></section></div></main>;
}
