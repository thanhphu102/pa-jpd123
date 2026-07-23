import { QRCodeSVG } from "qrcode.react";
import { socket } from "../socket";
import { Leaderboard } from "../components/Leaderboard";
import { RoundResult } from "../components/RoundResult";
import { VocabularyBoard } from "../components/VocabularyBoard";
import { RoundPrompt } from "../components/RoundPrompt";
import { useGameState } from "./useGameState";

export function HostPage() {
  const state = useGameState();
  if (!state) return <main className="page"><p>Connecting...</p></main>;

  const answer = state.words.find((word) => word.id === state.currentRound?.wordId);
  const shareBaseUrl = isLocalHost(window.location.hostname) ? state.lanUrl : window.location.origin;
  const pageTeamUrl = `${shareBaseUrl}/team`;
  const pageDisplayUrl = `${shareBaseUrl}/display`;

  return (
    <main className="page host-page">
      <header className="topbar">
        <div>
          <h1>Lesson 4 Vocabulary Hunt</h1>
          <p className="muted">Host control</p>
        </div>
        <div className="status-pill">{state.status}</div>
      </header>

      <section className="control-grid">
        <div className="panel qr-panel">
          <h2>LAN Join</h2>
          <QRCodeSVG value={pageTeamUrl} size={164} />
          <a href={pageTeamUrl}>{pageTeamUrl}</a>
          <a href={pageDisplayUrl}>{pageDisplayUrl}</a>
        </div>

        <div className="panel controls">
          <h2>Controls</h2>
          <button onClick={() => socket.emit("host:start-game")}>Start Game</button>
          <button onClick={() => socket.emit("host:start-round")} disabled={state.status !== "WAITING_FOR_ROUND" && state.status !== "ROUND_RESULT"}>Show Next Word</button>
          <button onClick={() => socket.emit("host:pause")} disabled={state.status === "PAUSED" || state.status === "FINISHED"}>Pause</button>
          <button onClick={() => socket.emit("host:resume")} disabled={state.status !== "PAUSED"}>Resume</button>
          <button className="danger" onClick={() => socket.emit("host:end-game")}>End Game</button>
        </div>

        <div className="panel">
          <h2>Current Prompt</h2>
          <RoundPrompt round={state.currentRound} fallback="No active prompt" compact />
          <p className="answer-text">{answer ? `${answer.japanese} / ${answer.reading}` : "Answer hidden until a round starts"}</p>
        </div>

        <div className="panel">
          <h2>Joined Teams</h2>
          <div className="team-list">
            {state.teams.map((team) => <span key={team.id} className={team.connected ? "team-chip" : "team-chip offline"}>{team.name}</span>)}
          </div>
        </div>
      </section>

      <RoundResult state={state} />
      <Leaderboard teams={state.teams} />
      <VocabularyBoard words={state.words} teams={state.teams} disabled />
    </main>
  );
}

function isLocalHost(hostname: string) {
  return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1";
}
