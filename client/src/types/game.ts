export type GameStatus = "LOBBY" | "WAITING_FOR_ROUND" | "ROUND_ACTIVE" | "ROUND_RESULT" | "PAUSED" | "FINISHED";
export type WordStatus = "AVAILABLE" | "CLAIMED";

export type Team = {
  id: string;
  name: string;
  score: number;
  claimedCount: number;
  connected: boolean;
  penaltyUntil: number | null;
  powerups: TeamPowerups;
};

export type TeamPowerups = {
  riceFieldShuffle: number;
  ancestorHint: number;
};

export type Announcement = {
  id: string;
  title: string;
  message: string;
  kind: "correct" | "wrong" | "powerup";
  teamId: string | null;
  until: number;
};

export type GameWord = {
  id: string;
  japanese: string;
  reading: string;
  vietnamese?: string;
  source: "lesson4" | "kanji-unit4";
  status: WordStatus;
  ownerTeamId: string | null;
};

export type Round = {
  id: string;
  prompt: string;
  promptTitle: string;
  promptClue: string;
  promptMode: "meaning" | "speed" | "first-sound" | "length" | "combo" | "image" | "blank" | "scramble" | "arrange";
  promptVisual: string | null;
  winnerTeamId: string | null;
  startedAt: number;
  wordId?: string;
};

export type PublicGameState = {
  status: GameStatus;
  previousStatus: GameStatus | null;
  teams: Team[];
  words: GameWord[];
  currentRound: Round | null;
  roundNumber: number;
  announcement: Announcement | null;
  lanUrl: string;
  teamUrl: string;
  displayUrl: string;
};
