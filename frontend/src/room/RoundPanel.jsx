import Clues from './clues/Clues';

const buttonLabels = {
  waiting: 'Start round',
  starting: 'Preparing champions…',
  finishing: 'Finishing round…'
};

export default function RoundPanel({ state, seconds, online, pending, error, onStart, onRetry }) {
  if (state.phase === 'playing') {
    const champion = state.champions[state.index];
    return (
      <section className="panel arena">
        <header>
          <h2>Champion {state.index + 1} of {state.champions.length}</h2>
          <b className="clock">{seconds} s</b>
        </header>
        <progress max="25" value={seconds} aria-label="Time remaining" />
        <Clues key={champion.name} champion={champion} seconds={seconds} />
        <p>Type your guess in the chat.</p>
      </section>
    );
  }

  return (
    <section className="panel arena">
      <p className="kicker">Waiting room</p>
      <h2>{state.winner ? 'Round results' : 'Ready to play?'}</h2>
      <p role="status">
        {state.winner || 'Each correct guess earns one point. Ability clues appear every five seconds.'}
      </p>
      {state.phase === 'finishing' && error ? (
        <button onClick={onRetry}>Retry finishing round</button>
      ) : (
        <button className="primary" disabled={!online || pending || state.phase !== 'waiting'} onClick={onStart}>
          {buttonLabels[state.phase]}
        </button>
      )}
    </section>
  );
}
