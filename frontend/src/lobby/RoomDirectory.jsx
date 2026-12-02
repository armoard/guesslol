function RoomList({ rooms, error, onSelect }) {
  if (error) return <p role="alert">{error}</p>;
  if (!rooms) return <p>Loading rooms…</p>;
  if (!rooms.length) {
    return (
      <div className="empty">
        <strong>No open rooms yet.</strong>
        <p>Create a room and share its name with your friends.</p>
      </div>
    );
  }
  return rooms.map(room => (
    <button className="row" key={room.name} onClick={() => onSelect(room.name)}>
      <strong>{room.name}</strong>
      <span>{room.players} in room</span>
    </button>
  ));
}

export default function RoomDirectory({ rooms, error, onSelect, onRefresh }) {
  return (
    <section className="panel directory">
      <header>
        <h2>Open rooms</h2>
        <button className="quiet" onClick={onRefresh}>Refresh</button>
      </header>
      <RoomList rooms={rooms} error={error} onSelect={onSelect} />
    </section>
  );
}
