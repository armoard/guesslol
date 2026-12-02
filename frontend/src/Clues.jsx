import hintArt from './clueFallbacks.json';
import PixelatedImage from './PixelatedImage';

export default function Clues({champion,seconds}) {
  const keys = ['Q','W','E','R'];
  const revealed = Math.min(4,Math.floor((25-seconds)/5));
  const art = hintArt[champion.name];
  return <>
    <div className="portrait"><PixelatedImage label="Pixelated champion portrait" src={champion.championImage} fallback={art?.portrait || '/ChampionSquare.png'} /></div>
    <div className="spells">{keys.map((key,index)=><div key={key}>
      {index<revealed?<PixelatedImage src={champion.spellImages[key]} fallback={art?.skills[index].icon || '/ChampionSquare.png'} label={'Pixelated '+key+' ability'}/>:<span aria-label="Hidden">?</span>}
      <b>{key}</b></div>)}</div>
    <div className="clueNotes" aria-live="polite">{revealed===0?<p>First clue in {seconds-20} s.</p>:
      keys.slice(0,revealed).map((key,index)=><p key={key}><b>{key}</b>{art?.skills[index].text || champion.spellHints?.[key] || 'Ability revealed'}</p>)}</div>
  </>;
}
