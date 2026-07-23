import type { Server, Socket } from "socket.io";
import { publicState, state } from "../game/gameState";
import { startGame, startNextRound } from "../game/roundManager";
import { emitGameState } from "./broadcast";

export function registerHostEvents(io: Server, socket: Socket, lanUrl: string) {
  socket.on("host:start-game", () => {
    startGame();
    emitGameState(io, lanUrl, "game:started");
    emitGameState(io, lanUrl);
  });

  socket.on("host:start-round", () => {
    const round = startNextRound();
    if (!round) {
      emitGameState(io, lanUrl, "game:finished");
      return;
    }
    emitGameState(io, lanUrl, "game:round-started");
  });

  socket.on("host:pause", () => {
    if (state.status === "PAUSED" || state.status === "FINISHED") return;
    state.previousStatus = state.status;
    state.status = "PAUSED";
    emitGameState(io, lanUrl);
  });

  socket.on("host:resume", () => {
    if (state.status !== "PAUSED") return;
    state.status = state.previousStatus ?? "WAITING_FOR_ROUND";
    state.previousStatus = null;
    emitGameState(io, lanUrl);
  });

  socket.on("host:end-game", () => {
    state.status = "FINISHED";
    state.currentRound = null;
    emitGameState(io, lanUrl, "game:finished");
  });

  socket.on("host:get-state", (callback?: (payload: unknown) => void) => {
    callback?.(publicState(lanUrl, true));
  });
}
