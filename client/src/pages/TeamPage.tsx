import { useEffect, useMemo, useState } from "react";
import { socket } from "../socket";
import { VocabularyBoard } from "../components/VocabularyBoard";
import { useGameState } from "./useGameState";
import { AnnouncementOverlay } from "../components/AnnouncementOverlay";
import type { Announcement } from "../types/game";
import { RoundPrompt } from "../components/RoundPrompt";

const TEAM_ID_KEY = "lesson4-hunt-team-id";
const TOKEN_KEY = "lesson4-hunt-reconnect-token";

export function TeamPage() {
  const state = useGameState();
  const [teamName, setTeamName] = useState("");
  const [teamId, setTeamId] = useState(() => localStorage.getItem(TEAM_ID_KEY) ?? "");
  const [penaltyUntil, setPenaltyUntil] = useState<number | null>(null);
  const [localAnnouncement, setLocalAnnouncement] = useState<Announcement | null>(null);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (teamId && token) {
      socket.emit("team:reconnect", { teamId, reconnectToken: token }, (payload: { ok: boolean }) => {
        if (!payload.ok) {
          localStorage.removeItem(TEAM_ID_KEY);
          localStorage.removeItem(TOKEN_KEY);
          setTeamId("");
        }
      });
    }
  }, []);

  useEffect(() => {
    const onWrong = ({ penaltyUntil: until, announcement }: { penaltyUntil: number; announcement?: Announcement | null }) => {
      setPenaltyUntil(until);
      if (announcement) setLocalAnnouncement(announcement);
    };
    socket.on("team:wrong-answer", onWrong);
    const interval = window.setInterval(() => setNow(Date.now()), 250);
    return () => {
      socket.off("team:wrong-answer", onWrong);
      window.clearInterval(interval);
    };
  }, []);

  const team = useMemo(() => state?.teams.find((item) => item.id === teamId), [state, teamId]);
  const serverPenalty = team?.penaltyUntil ?? penaltyUntil;
  const penaltyRemaining = serverPenalty ? Math.max(0, Math.ceil((serverPenalty - now) / 1000)) : 0;
  const canSelect = Boolean(team && state?.status === "ROUND_ACTIVE" && state.currentRound && penaltyRemaining === 0);
  const activeAnnouncement = localAnnouncement && localAnnouncement.until > now ? localAnnouncement : state?.announcement ?? null;

  function joinTeam() {
    socket.emit("team:join", { name: teamName }, (payload: { teamId: string; reconnectToken: string }) => {
      localStorage.setItem(TEAM_ID_KEY, payload.teamId);
      localStorage.setItem(TOKEN_KEY, payload.reconnectToken);
      setTeamId(payload.teamId);
    });
  }

  function selectWord(wordId: string) {
    if (!state?.currentRound || !canSelect) return;
    socket.emit("team:select-word", { roundId: state.currentRound.id, wordId });
  }

  function useShufflePowerup() {
    socket.emit("team:use-shuffle", {});
  }

  function useAncestorHint() {
    if (!state?.currentRound || !canSelect) return;
    socket.emit("team:use-ancestor", { roundId: state.currentRound.id });
  }

  if (!state) return <main className="page"><p>Connecting...</p></main>;

  if (!team) {
    return (
      <main className="page join-page">
        <section className="join-box">
          <h1>Lesson 4 Vocabulary Hunt</h1>
          <input value={teamName} onChange={(event) => setTeamName(event.target.value)} placeholder="Team name" maxLength={32} />
          <button onClick={joinTeam} disabled={!teamName.trim()}>Join</button>
        </section>
      </main>
    );
  }

  return (
    <main className="page team-page">
      <header className="prompt-bar">
        <div>
          <span className="eyebrow">{team.name} · {team.score} pts · {team.claimedCount} words</span>
          <RoundPrompt round={state.currentRound} fallback="Waiting for host" compact />
        </div>
        <div className={penaltyRemaining ? "status-pill danger-pill" : "status-pill"}>
          {penaltyRemaining ? `${penaltyRemaining}s penalty` : state.status}
        </div>
      </header>
      <section className="powerup-bar" aria-label="Team powerups">
        <button onClick={useShufflePowerup} disabled={!team.powerups.riceFieldShuffle}>
          Cỏ lúa bằng nhau <span>{team.powerups.riceFieldShuffle}</span>
        </button>
        <button onClick={useAncestorHint} disabled={!canSelect || !team.powerups.ancestorHint}>
          Tổ tiên mách bảo <span>{team.powerups.ancestorHint}</span>
        </button>
      </section>
      <VocabularyBoard words={state.words} teams={state.teams} disabled={!canSelect} onSelect={selectWord} />
      <AnnouncementOverlay announcement={activeAnnouncement} />
    </main>
  );
}
