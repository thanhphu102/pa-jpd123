import type { GameWord, Team } from "../types/game";

type Props = {
  word: GameWord;
  owner?: Team;
  disabled?: boolean;
  onSelect?: (wordId: string) => void;
};

export function VocabularyCell({ word, owner, disabled = false, onSelect }: Props) {
  const claimed = word.status === "CLAIMED";

  return (
    <button
      className={`vocab-cell ${claimed ? "claimed" : ""}`}
      disabled={disabled || claimed}
      onClick={() => onSelect?.(word.id)}
      title={word.reading}
    >
      <span className="japanese">{word.japanese}{claimed ? " ✓" : ""}</span>
      <span className="reading">{word.reading}</span>
      {owner && <span className="owner">{owner.name}</span>}
    </button>
  );
}
