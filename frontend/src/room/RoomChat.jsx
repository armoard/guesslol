import { useEffect, useRef, useState } from 'react';

export default function RoomChat({ messages, playing, online, onSend }) {
  const [draft, setDraft] = useState('');
  const log = useRef(null);

  useEffect(() => {
    log.current.scrollTop = log.current.scrollHeight;
  }, [messages]);

  function submit(event) {
    event.preventDefault();
    const message = draft.trim();
    if (message && onSend(message)) setDraft('');
  }

  return (
    <section className="panel chat">
      <h2>Room chat</h2>
      <div className="messages" role="log" ref={log}>
        {messages.length === 0 && <p>Messages and correct guesses appear here.</p>}
        {messages.map((message, index) => <p key={index}>{message}</p>)}
      </div>
      <form onSubmit={submit}>
        <label htmlFor="msg">{playing ? 'Your guess or message' : 'Your message'}</label>
        <input
          id="msg" value={draft} onChange={event => setDraft(event.target.value)}
          autoComplete="off" disabled={!online}
        />
        <button className="primary" disabled={!online || !draft.trim()}>Send</button>
      </form>
    </section>
  );
}
