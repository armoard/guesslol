import { useState } from 'react';
import hintArt from './clueFallbacks.json';
import PixelPortrait from './PixelPortrait';
function ClueImage({src,fallback,alt}){const [failed,setFailed]=useState(false);return <img src={failed?fallback:src} onError={()=>setFailed(true)} alt={alt}/>;}

export default function Clues({champion,seconds}) {
  const keys = ['Q','W','E','R'];
  const revealed = Math.min(4,Math.floor((25-seconds)/5));
  const art = hintArt[champion.name];
  return <>
    <div className="portrait"><PixelPortrait src={champion.championImage} fallback={art?.portrait || '/ChampionSquare.png'} /></div>
    <div className="spells">{keys.map((key,index)=><div key={key}>
      {index<revealed?<ClueImage src={champion.spellImages[key]} fallback={art?.skills[index].icon || '/ChampionSquare.png'} alt={'Clue '+key}/>:<span aria-label="Hidden">?</span>}
      <b>{key}</b></div>)}</div>
    <div className="clueNotes" aria-live="polite">{revealed===0?<p>First clue in {seconds-20} s.</p>:
      keys.slice(0,revealed).map((key,index)=><p key={key}><b>{key}</b>{art?.skills[index].text || champion.spellHints?.[key] || 'Ability revealed'}</p>)}</div>
  </>;
}
