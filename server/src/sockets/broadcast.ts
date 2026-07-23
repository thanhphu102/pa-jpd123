import type { Server, Socket } from "socket.io";
import { publicState } from "../game/gameState";

export function emitGameState(io: Server, lanUrl: string, event = "game:state-updated") {
  for (const [, socket] of io.sockets.sockets) {
    const revealAnswer = socket.data.role === "host";
    socket.emit(event, publicState(lanUrl, revealAnswer));
  }
}

export function emitStateToSocket(socket: Socket, lanUrl: string) {
  socket.emit("game:state-updated", publicState(lanUrl, socket.data.role === "host"));
}
