import hintArt from './clueFallbacks.json';
import PixelatedImage from './PixelatedImage';

const abilityKeys = ['Q', 'W', 'E', 'R'];
const defaultImage = '/ChampionSquare.png';

export default function Clues({ champion, seconds }) {
  const art = hintArt[champion.name];
  const revealedCount = Math.min(4, Math.floor((25 - seconds) / 5));

  return (
    <>
      <div className="portrait">
        <PixelatedImage
          label="Pixelated champion portrait"
          src={champion.championImage}
          fallback={art?.portrait || defaultImage}
        />
      </div>
      <div className="spells">
        {abilityKeys.map((key, index) => (
          <div key={key}>
            {index < revealedCount ? (
              <PixelatedImage
                label={'Pixelated ' + key + ' ability'}
                src={champion.spellImages[key]}
                fallback={art?.skills[index].icon || defaultImage}
              />
            ) : (
              <span aria-label="Hidden">?</span>
            )}
            <b>{key}</b>
          </div>
        ))}
      </div>
      <div className="clueNotes" aria-live="polite">
        {revealedCount === 0 && <p>First clue in {seconds - 20} s.</p>}
        {abilityKeys.slice(0, revealedCount).map((key, index) => (
          <p key={key}>
            <b>{key}</b>
            {art?.skills[index].text || champion.spellHints?.[key] || 'Ability revealed'}
          </p>
        ))}
      </div>
    </>
  );
}
