import { resetWordsForGame, startRound, state } from "./gameState";

export function startGame() {
  resetWordsForGame();
  state.status = "WAITING_FOR_ROUND";
}

export function startNextRound() {
  return startRound();
}
