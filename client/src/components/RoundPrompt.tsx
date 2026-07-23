import type { Round } from "../types/game";

type Props = {
  round: Round | null;
  fallback: string;
  compact?: boolean;
};

export function RoundPrompt({ round, fallback, compact = false }: Props) {
  if (!round) return <h1>{fallback}</h1>;

  return (
    <div className={compact ? "round-prompt compact" : "round-prompt"}>
      <span className="prompt-mode">{round.promptTitle}</span>
      {round.promptVisual && <div className="prompt-visual" aria-hidden="true">{round.promptVisual}</div>}
      <h1>{round.prompt}</h1>
      {round.promptClue && <p className="prompt-clue">{round.promptClue}</p>}
    </div>
  );
}
