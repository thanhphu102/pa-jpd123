import { useEffect, useState } from "react";
import { socket } from "../socket";
import type { PublicGameState } from "../types/game";

export function useGameState() {
  const [state, setState] = useState<PublicGameState | null>(null);

  useEffect(() => {
    const update = (nextState: PublicGameState) => setState(nextState);
    socket.on("lobby:updated", update);
    socket.on("game:started", update);
    socket.on("game:round-started", update);
    socket.on("game:state-updated", update);
    socket.on("game:finished", update);
    return () => {
      socket.off("lobby:updated", update);
      socket.off("game:started", update);
      socket.off("game:round-started", update);
      socket.off("game:state-updated", update);
      socket.off("game:finished", update);
    };
  }, []);

  return state;
}
