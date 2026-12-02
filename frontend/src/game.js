export const initial = { phase:'waiting', players:[], champions:[], index:0, until:0, log:[], winner:'' };
export function game(state, event) {
  const line = text => [...state.log.slice(-149), text];
  const {type, username, content, now} = event;
  switch(type) {
    case 'players': return {...state, players:event.players};
    case 'user_joined': return {...state, players:state.players.some(p=>p.username===username)?state.players:[...state.players,{username,score:0}], log:line(username+' joined the room.')};
    case 'user_left': return {...state, players:state.players.filter(p=>p.username!==username),log:line(username+' left the room.')};
    case 'chat_message': return {...state, log:line(username+' · '+content)};
    case 'round_starting': return {...state,phase:'starting',winner:''};
    case 'round_info': {
      const {champions,players} = event.additionalData.round;
      return {...state, champions, players, phase:champions.length?'playing':'finishing', index:0, until:now+25000, winner:champions.length?'':'Could not load champions.'};
    }
    case 'advance':
    case 'timeout': {
      if(state.phase!=='playing' || (type==='timeout' && event.until!==state.until)) return state;
      const name=state.champions[state.index].name;
      const players=type==='advance'?state.players.map(p=>p.username===username?{...p,score:p.score+1}:p):state.players;
      const last=state.index+1>=state.champions.length;
      return {...state, players, index:last?state.index:state.index+1, phase:last?'finishing':'playing', until:now+25000,
        log:line(type==='advance'?username+' guessed correctly: '+name+'.':'Time is up! The champion was '+name+'.')};
    }
    case 'round_terminated': return {...state,phase:'waiting',winner:content||'Round complete',log:line(content||'Round complete')};
    default: return state;
  }
}
