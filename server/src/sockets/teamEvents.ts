import type { Server, Socket } from "socket.io";
import { createTeam, finishRiceFieldShuffle, markDisconnected, publicState, reconnectTeam, state, useRiceFieldShuffle } from "../game/gameState";
import { handleAncestorHint, handleAnswer, type AnswerResult } from "../game/answerHandler";
import { emitGameState } from "./broadcast";

export function registerTeamEvents(io: Server, socket: Socket, lanUrl: string) {
  socket.on("team:join", ({ name }: { name: string }, callback?: (payload: unknown) => void) => {
    const team = createTeam(name);
    socket.data.teamId = team.id;
    socket.join(`team:${team.id}`);
    callback?.({ teamId: team.id, reconnectToken: team.reconnectToken, state: publicState(lanUrl) });
    emitGameState(io, lanUrl, "lobby:updated");
    emitGameState(io, lanUrl);
  });

  socket.on(
    "team:reconnect",
    ({ teamId, reconnectToken }: { teamId: string; reconnectToken: string }, callback?: (payload: unknown) => void) => {
      const team = reconnectTeam(teamId, reconnectToken);
      if (team) {
        socket.data.teamId = team.id;
        socket.join(`team:${team.id}`);
      }
      callback?.({ ok: Boolean(team), state: publicState(lanUrl) });
      emitGameState(io, lanUrl, "lobby:updated");
      emitGameState(io, lanUrl);
    }
  );

  socket.on("team:select-word", ({ roundId, wordId }: { roundId: string; wordId: string }) => {
    const teamId = socket.data.teamId as string | undefined;
    if (!teamId) return;
    const result = handleAnswer(teamId, roundId, wordId);
    broadcastAnswerResult(io, lanUrl, teamId, result);
  });

  socket.on("team:use-shuffle", (_payload: unknown, callback?: (payload: { ok: boolean }) => void) => {
    const teamId = socket.data.teamId as string | undefined;
    const ok = teamId ? useRiceFieldShuffle(teamId) : false;
    callback?.({ ok });
    if (ok) {
      emitGameState(io, lanUrl);
      setTimeout(() => {
        finishRiceFieldShuffle();
        emitGameState(io, lanUrl);
      }, 5000);
    }
  });

  socket.on("team:use-ancestor", ({ roundId }: { roundId: string }) => {
    const teamId = socket.data.teamId as string | undefined;
    if (!teamId) return;
    const result = handleAncestorHint(teamId, roundId);
    broadcastAnswerResult(io, lanUrl, teamId, result);
  });

  socket.on("disconnect", () => {
    const teamId = socket.data.teamId as string | undefined;
    if (teamId) {
      markDisconnected(teamId);
      emitGameState(io, lanUrl, "lobby:updated");
    }
  });
}

function broadcastAnswerResult(io: Server, lanUrl: string, teamId: string, result: AnswerResult) {
  if (result.type === "wrong") {
    const wrongAnnouncement = state.announcement;
    state.announcement = null;
    io.to(`team:${teamId}`).emit("team:wrong-answer", { penaltyUntil: result.penaltyUntil, announcement: wrongAnnouncement });
    emitGameState(io, lanUrl);
  }
  if (result.type === "correct") {
    io.emit("game:word-claimed", { wordId: result.wordId, teamId: result.teamId });
    emitGameState(io, lanUrl, result.gameFinished ? "game:finished" : "game:state-updated");
  }
}
