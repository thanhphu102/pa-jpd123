import { randomUUID } from "node:crypto";
import { networkInterfaces } from "node:os";
import { lesson4Vocabulary, type VocabularyWord } from "../data/lesson4Vocabulary";

export type GameStatus = "LOBBY" | "WAITING_FOR_ROUND" | "ROUND_ACTIVE" | "ROUND_RESULT" | "PAUSED" | "FINISHED";
export type WordStatus = "AVAILABLE" | "CLAIMED";

export type Team = {
  id: string;
  name: string;
  reconnectToken: string;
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

export type PublicTeam = Omit<Team, "reconnectToken">;

export type GameWord = VocabularyWord & {
  status: WordStatus;
  ownerTeamId: string | null;
};

export type PublicGameWord = Omit<GameWord, "vietnamese">;

export type Round = {
  id: string;
  wordId: string;
  prompt: string;
  promptTitle: string;
  promptClue: string;
  promptMode: PromptMode;
  promptVisual: string | null;
  winnerTeamId: string | null;
  startedAt: number;
};

export type PromptMode = "meaning" | "speed" | "first-sound" | "length" | "combo" | "image" | "blank" | "scramble" | "arrange";

export type GameState = {
  status: GameStatus;
  previousStatus: GameStatus | null;
  teams: Team[];
  words: GameWord[];
  currentRound: Round | null;
  roundNumber: number;
  announcement: Announcement | null;
};

export type PublicGameState = Omit<GameState, "currentRound" | "teams" | "words"> & {
  teams: PublicTeam[];
  words: PublicGameWord[];
  currentRound: (Omit<Round, "wordId"> & { wordId?: string }) | null;
  lanUrl: string;
  teamUrl: string;
  displayUrl: string;
};

export const state: GameState = {
  status: "LOBBY",
  previousStatus: null,
  teams: [],
  words: lesson4Vocabulary.map((word) => ({ ...word, status: "AVAILABLE", ownerTeamId: null })),
  currentRound: null,
  roundNumber: 0,
  announcement: null
};

export const initialPowerups: TeamPowerups = {
  riceFieldShuffle: 1,
  ancestorHint: 3
};

export function resetWordsForGame() {
  state.words = shuffle(lesson4Vocabulary).map((word) => ({ ...word, status: "AVAILABLE", ownerTeamId: null }));
  state.currentRound = null;
  state.roundNumber = 0;
  state.announcement = null;
  state.previousStatus = null;
  state.teams = state.teams.map((team) => ({
    ...team,
    score: 0,
    claimedCount: 0,
    penaltyUntil: null,
    powerups: { ...initialPowerups }
  }));
}

export function startRound() {
  if (state.status !== "WAITING_FOR_ROUND" && state.status !== "ROUND_RESULT") return null;
  const availableWords = state.words.filter((word) => word.status === "AVAILABLE");
  const nextWord = availableWords[Math.floor(Math.random() * availableWords.length)];
  if (!nextWord) {
    state.status = "FINISHED";
    state.currentRound = null;
    return null;
  }
  state.roundNumber += 1;
  state.status = "ROUND_ACTIVE";
  state.currentRound = {
    id: randomUUID(),
    wordId: nextWord.id,
    ...createRoundPrompt(nextWord),
    winnerTeamId: null,
    startedAt: Date.now()
  };
  return state.currentRound;
}

export function createTeam(name: string) {
  const team: Team = {
    id: randomUUID(),
    name: cleanTeamName(name),
    reconnectToken: randomUUID(),
    score: 0,
    claimedCount: 0,
    connected: true,
    penaltyUntil: null,
    powerups: { ...initialPowerups }
  };
  state.teams.push(team);
  return team;
}

export function reconnectTeam(teamId: string, reconnectToken: string) {
  const team = state.teams.find((item) => item.id === teamId && item.reconnectToken === reconnectToken);
  if (!team) return null;
  team.connected = true;
  return team;
}

export function markDisconnected(teamId: string) {
  const team = state.teams.find((item) => item.id === teamId);
  if (team) team.connected = false;
}

export function getTeam(teamId: string) {
  return state.teams.find((team) => team.id === teamId) ?? null;
}

export function useRiceFieldShuffle(teamId: string) {
  const team = getTeam(teamId);
  if (!team || team.powerups.riceFieldShuffle <= 0 || state.status === "LOBBY" || state.status === "PAUSED" || state.status === "FINISHED") {
    return false;
  }
  team.powerups.riceFieldShuffle -= 1;
  state.previousStatus = state.status;
  state.status = "PAUSED";
  setAnnouncement({
    title: "Cỏ lúa bằng nhau",
    message: `${team.name} đã dùng tiện ích. Game tạm dừng 5 giây, chuẩn bị đảo bảng.`,
    kind: "powerup",
    teamId: team.id,
    durationMs: 5000
  });
  return true;
}

export function finishRiceFieldShuffle() {
  state.words = shuffle(state.words);
  state.status = state.previousStatus ?? "WAITING_FOR_ROUND";
  state.previousStatus = null;
  state.announcement = null;
}

export function setAnnouncement({
  title,
  message,
  kind,
  teamId,
  durationMs
}: {
  title: string;
  message: string;
  kind: Announcement["kind"];
  teamId: string | null;
  durationMs: number;
}) {
  state.announcement = {
    id: randomUUID(),
    title,
    message,
    kind,
    teamId,
    until: Date.now() + durationMs
  };
}

export function getLeaderboard() {
  return [...state.teams].sort((a, b) => b.score - a.score || b.claimedCount - a.claimedCount || a.name.localeCompare(b.name));
}

export function getLanUrl(port: number) {
  let nets: ReturnType<typeof networkInterfaces>;
  try {
    nets = networkInterfaces();
  } catch {
    return `http://localhost:${port}`;
  }
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] ?? []) {
      if (net.family === "IPv4" && !net.internal) return `http://${net.address}:${port}`;
    }
  }
  return `http://localhost:${port}`;
}

export function publicState(lanUrl: string, revealAnswer = false): PublicGameState {
  const canRevealCurrentAnswer = revealAnswer || state.status !== "ROUND_ACTIVE";
  return {
    ...state,
    teams: state.teams.map(publicTeam),
    words: state.words.map(publicWord),
    currentRound: state.currentRound
      ? {
          id: state.currentRound.id,
          prompt: state.currentRound.prompt,
          promptTitle: state.currentRound.promptTitle,
          promptClue: state.currentRound.promptClue,
          promptMode: state.currentRound.promptMode,
          promptVisual: state.currentRound.promptVisual,
          winnerTeamId: state.currentRound.winnerTeamId,
          startedAt: state.currentRound.startedAt,
          ...(canRevealCurrentAnswer ? { wordId: state.currentRound.wordId } : {})
        }
      : null,
    lanUrl,
    teamUrl: `${lanUrl}/team`,
    displayUrl: `${lanUrl}/display`
  };
}

function publicTeam({ reconnectToken: _reconnectToken, ...team }: Team): PublicTeam {
  return team;
}

function publicWord({ vietnamese: _vietnamese, ...word }: GameWord): PublicGameWord {
  if (word.source === "kanji-unit4") return word;
  return {
    ...word,
    japanese: word.japanese.startsWith("～") ? `～${word.reading}` : word.reading
  };
}

function createRoundPrompt(word: GameWord) {
  const modes: PromptMode[] = ["meaning", "speed", "first-sound", "length", "combo", "blank", "scramble", "arrange"];
  if (getVisualHint(word)) modes.push("image", "image");
  const promptMode = modes[Math.floor(Math.random() * modes.length)];
  const visibleJapanese = word.source === "kanji-unit4" ? word.japanese : word.japanese.startsWith("～") ? `～${word.reading}` : word.reading;
  const firstCharacter = visibleJapanese.replace(/^～/, "").at(0) ?? word.reading.at(0) ?? "?";
  const displayLength = [...visibleJapanese.replace(/^～/, "")].length;
  const puzzleText = visibleJapanese.replace(/^～/, "");
  const promptVisual = getVisualHint(word);

  if (promptMode === "speed") {
    return {
      prompt: word.vietnamese,
      promptTitle: "Nhiệm vụ tốc độ",
      promptClue: "Nhanh tay chọn đáp án.",
      promptMode,
      promptVisual: null
    };
  }

  if (promptMode === "image") {
    return {
      prompt: "Nhìn hình đoán chữ",
      promptTitle: "Nhìn hình đoán chữ",
      promptClue: word.vietnamese,
      promptMode,
      promptVisual
    };
  }

  if (promptMode === "blank") {
    return {
      prompt: makeBlankPuzzle(puzzleText),
      promptTitle: "Điền vào ô trống",
      promptClue: word.vietnamese,
      promptMode,
      promptVisual: null
    };
  }

  if (promptMode === "scramble") {
    return {
      prompt: scrambleCharacters(puzzleText).join("・"),
      promptTitle: "Đảo chữ",
      promptClue: word.vietnamese,
      promptMode,
      promptVisual: null
    };
  }

  if (promptMode === "arrange") {
    return {
      prompt: chunkForArrange(puzzleText).join("  →  "),
      promptTitle: "Sắp xếp từ",
      promptClue: word.vietnamese,
      promptMode,
      promptVisual: null
    };
  }

  if (promptMode === "first-sound") {
    return {
      prompt: word.vietnamese,
      promptTitle: "Gợi ý chữ đầu",
      promptClue: `Bắt đầu bằng "${firstCharacter}".`,
      promptMode,
      promptVisual: null
    };
  }

  if (promptMode === "length") {
    return {
      prompt: word.vietnamese,
      promptTitle: "Gợi ý độ dài",
      promptClue: `${displayLength} ký tự/kana.`,
      promptMode,
      promptVisual: null
    };
  }

  if (promptMode === "combo") {
    return {
      prompt: word.vietnamese,
      promptTitle: "Combo manh mối",
      promptClue: `"${firstCharacter}" · ${displayLength} ký tự/kana.`,
      promptMode,
      promptVisual: null
    };
  }

  return {
    prompt: word.vietnamese,
    promptTitle: "Tìm theo nghĩa",
    promptClue: "Chọn từ tiếng Nhật phù hợp.",
    promptMode,
    promptVisual: null
  };
}

function makeBlankPuzzle(text: string) {
  const chars = [...text];
  if (chars.length <= 1) return "＿";
  return chars.map((char, index) => (index % 2 === 1 ? "＿" : char)).join("");
}

function scrambleCharacters(text: string) {
  const chars = [...text];
  if (chars.length <= 2) return chars.reverse();
  return shuffle(chars);
}

function chunkForArrange(text: string) {
  const chars = [...text];
  if (chars.length <= 2) return chars.reverse();
  const chunks: string[] = [];
  for (let index = 0; index < chars.length; index += 2) {
    chunks.push(chars.slice(index, index + 2).join(""));
  }
  return shuffle(chunks);
}

function getVisualHint(word: GameWord) {
  const visualHints: Record<string, string> = {
    car: "🚗",
    shinkansen: "🚄",
    train: "🚃",
    airplane: "✈️",
    station: "🚉",
    town: "🏙️",
    "hot-spring": "♨️",
    river: "🌊",
    mountain: "⛰️",
    church: "⛪",
    castle: "🏯",
    shrine: "⛩️",
    temple: "🏯",
    building: "🏢",
    rain: "🌧️",
    snow: "❄️",
    melon: "🍈",
    chocolate: "🍫",
    "art-museum": "🖼️",
    man: "👨",
    woman: "👩",
    tokyo: "🗼",
    china: "🇨🇳"
  };
  return visualHints[word.id] ?? null;
}

function cleanTeamName(name: string) {
  const trimmed = name.trim().replace(/\s+/g, " ");
  return trimmed.slice(0, 32) || "Team";
}

function shuffle<T>(items: T[]) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
