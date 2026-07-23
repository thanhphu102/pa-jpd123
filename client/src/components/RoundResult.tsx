import type { PublicGameState } from "../types/game";

type Props = {
  state: PublicGameState;
};

export function RoundResult({ state }: Props) {
  const winner = state.teams.find((team) => team.id === state.currentRound?.winnerTeamId);
  const answer = state.words.find((word) => word.id === state.currentRound?.wordId);

  if (!state.currentRound?.winnerTeamId) return null;

  return (
    <section className="result-strip">
      <strong>{winner?.name ?? "A team"} claimed the word.</strong>
      {answer && <span>{answer.japanese} / {answer.reading}</span>}
    </section>
  );
}
