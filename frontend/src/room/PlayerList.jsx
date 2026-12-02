export default function PlayerList({ players, username }) {
  const rankedPlayers = [...players].sort((first, second) => second.score - first.score);

  return (
    <section className="panel roster">
      <h2>Players</h2>
      {rankedPlayers.map(player => (
        <div className="row" key={player.username}>
          <strong>{player.username}{player.username === username && ' (you)'}</strong>
          <span>{player.score} pts</span>
        </div>
      ))}
    </section>
  );
}
