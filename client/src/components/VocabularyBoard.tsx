import type { GameWord, Team } from "../types/game";
import { VocabularyCell } from "./VocabularyCell";

type Props = {
  words: GameWord[];
  teams: Team[];
  disabled?: boolean;
  onSelect?: (wordId: string) => void;
};

export function VocabularyBoard({ words, teams, disabled = false, onSelect }: Props) {
  return (
    <div className="board">
      {words.map((word) => (
        <VocabularyCell
          key={word.id}
          word={word}
          owner={teams.find((team) => team.id === word.ownerTeamId)}
          disabled={disabled}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}
