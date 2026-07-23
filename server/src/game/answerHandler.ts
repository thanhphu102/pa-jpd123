import { getTeam, setAnnouncement, state } from "./gameState";
import type { Round, Team } from "./gameState";

export type AnswerResult =
  | { type: "ignored" }
  | { type: "wrong"; penaltyUntil: number }
  | { type: "correct"; wordId: string; teamId: string; gameFinished: boolean };

const PENALTY_MS = 3000;

export function handleAnswer(teamId: string, roundId: string, wordId: string): AnswerResult {
  const context = getActiveTeam(teamId, roundId);
  if (!context) return { type: "ignored" };
  const { round, team } = context;

  if (wordId !== round.wordId) {
    team.penaltyUntil = Date.now() + PENALTY_MS;
    setAnnouncement({
      title: team.name,
      message: "Trả lời sai. Đội của bạn bị khóa 3 giây.",
      kind: "wrong",
      teamId: team.id,
      durationMs: 3000
    });
    return { type: "wrong", penaltyUntil: team.penaltyUntil };
  }

  return claimCorrectWord(teamId, wordId, round, "correct");
}

export function handleAncestorHint(teamId: string, roundId: string): AnswerResult {
  const context = getActiveTeam(teamId, roundId);
  if (!context || context.team.powerups.ancestorHint <= 0) return { type: "ignored" };
  const { round, team } = context;
  team.powerups.ancestorHint -= 1;
  return claimCorrectWord(teamId, round.wordId, round, "ancestor");
}

function getActiveTeam(teamId: string, roundId: string) {
  if (state.status !== "ROUND_ACTIVE" || !state.currentRound || state.currentRound.id !== roundId) {
    return null;
  }

  const team = getTeam(teamId);
  const now = Date.now();
  if (!team || (team.penaltyUntil !== null && team.penaltyUntil > now)) {
    return null;
  }
  return { round: state.currentRound, team };
}

function claimCorrectWord(teamId: string, wordId: string, round: Round, source: "correct" | "ancestor"): AnswerResult {
  const team = getTeam(teamId);
  const word = state.words.find((item) => item.id === wordId);
  if (!team) return { type: "ignored" };
  if (!word || word.status === "CLAIMED") return { type: "ignored" };

  state.status = "ROUND_RESULT";
  round.winnerTeamId = team.id;
  word.status = "CLAIMED";
  word.ownerTeamId = team.id;
  team.score += 10;
  team.claimedCount += 1;
  setAnnouncement({
    title: team.name,
    message: source === "ancestor" ? `Tổ tiên mách bảo: ${word.japanese} / ${word.reading}` : `Đã tìm đúng: ${word.japanese} / ${word.reading}`,
    kind: source === "ancestor" ? "powerup" : "correct",
    teamId: team.id,
    durationMs: 5000
  });

  const gameFinished = state.words.every((item) => item.status === "CLAIMED");
  if (gameFinished) state.status = "FINISHED";

  return { type: "correct", wordId, teamId: team.id, gameFinished };
}
