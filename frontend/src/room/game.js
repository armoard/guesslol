export const initial = {
  phase: 'waiting',
  players: [],
  champions: [],
  index: 0,
  until: 0,
  log: [],
  winner: ''
};

function appendMessage(state, message) {
  return [...state.log.slice(-149), message];
}

function nextChampion(state, event) {
  if (state.phase !== 'playing') return state;
  if (event.type === 'timeout' && event.until !== state.until) return state;

  const name = state.champions[state.index].name;
  const lastChampion = state.index + 1 >= state.champions.length;
  let players = state.players;
  let message = 'Time is up! The champion was ' + name + '.';

  if (event.type === 'advance') {
    players = players.map(player => player.username === event.username
      ? { ...player, score: player.score + 1 }
      : player);
    message = event.username + ' guessed correctly: ' + name + '.';
  }

  return {
    ...state,
    players,
    index: lastChampion ? state.index : state.index + 1,
    phase: lastChampion ? 'finishing' : 'playing',
    until: event.now + 25000,
    log: appendMessage(state, message)
  };
}

export function game(state, event) {
  const { username, content } = event;
  switch (event.type) {
    case 'players':
      return { ...state, players: event.players };
    case 'user_joined': {
      const alreadyJoined = state.players.some(player => player.username === username);
      return {
        ...state,
        players: alreadyJoined ? state.players : [...state.players, { username, score: 0 }],
        log: appendMessage(state, username + ' joined the room.')
      };
    }
    case 'user_left':
      return {
        ...state,
        players: state.players.filter(player => player.username !== username),
        log: appendMessage(state, username + ' left the room.')
      };
    case 'chat_message':
      return { ...state, log: appendMessage(state, username + ' · ' + content) };
    case 'round_starting':
      return { ...state, phase: 'starting', winner: '' };
    case 'round_info': {
      const { champions, players } = event.additionalData.round;
      return {
        ...state, champions, players,
        phase: champions.length ? 'playing' : 'finishing',
        index: 0,
        until: event.now + 25000,
        winner: champions.length ? '' : 'Could not load champions.'
      };
    }
    case 'advance':
    case 'timeout':
      return nextChampion(state, event);
    case 'round_terminated': {
      const winner = content || 'Round complete';
      return { ...state, phase: 'waiting', winner, log: appendMessage(state, winner) };
    }
    default:
      return state;
  }
}
