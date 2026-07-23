import { QRCodeSVG } from "qrcode.react";
import { Leaderboard } from "../components/Leaderboard";
import { RoundResult } from "../components/RoundResult";
import { VocabularyBoard } from "../components/VocabularyBoard";
import { useGameState } from "./useGameState";
import { AnnouncementOverlay } from "../components/AnnouncementOverlay";
import { RoundPrompt } from "../components/RoundPrompt";

export function DisplayPage() {
  const state = useGameState();
  if (!state) return <main className="page display-page"><p>Connecting...</p></main>;
  const shareBaseUrl = isLocalHost(window.location.hostname) ? state.lanUrl : window.location.origin;
  const pageTeamUrl = `${shareBaseUrl}/team`;

  return (
    <main className="page display-page">
      <header className="prompt-bar">
        <div>
          <span className="eyebrow">Round {state.roundNumber} · {state.currentRound?.promptTitle ?? "Vocabulary Hunt"}</span>
          <RoundPrompt round={state.currentRound} fallback={state.status === "LOBBY" ? "Scan to join" : "Waiting for next word"} />
        </div>
        <div className="status-pill">{state.status}</div>
      </header>

      {state.status === "LOBBY" && (
        <section className="lobby-band">
          <QRCodeSVG value={pageTeamUrl} size={190} />
          <div>
            <h2>{pageTeamUrl}</h2>
            <div className="team-list">
              {state.teams.map((team) => <span key={team.id} className="team-chip">{team.name}</span>)}
            </div>
          </div>
        </section>
      )}

      <RoundResult state={state} />
      {state.status === "FINISHED" && <Leaderboard teams={state.teams} podium />}
      <VocabularyBoard words={state.words} teams={state.teams} disabled />
      <Leaderboard teams={state.teams} />
      <AnnouncementOverlay announcement={state.announcement} />
    </main>
  );
}

function isLocalHost(hostname: string) {
  return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1";
}
