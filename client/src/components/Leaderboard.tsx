import type { Team } from "../types/game";

type Props = {
  teams: Team[];
  podium?: boolean;
};

export function Leaderboard({ teams, podium = false }: Props) {
  const sorted = [...teams].sort((a, b) => b.score - a.score || b.claimedCount - a.claimedCount || a.name.localeCompare(b.name));
  const visible = podium ? sorted.slice(0, 3) : sorted;

  return (
    <section className="panel">
      <h2>{podium ? "Final Podium" : "Leaderboard"}</h2>
      <div className={podium ? "podium" : "leaderboard"}>
        {visible.map((team, index) => (
          <div className="rank-row" key={team.id}>
            <span className="rank">{podium ? podiumLabel(index) : index + 1}</span>
            <span className="team-name">{team.name}</span>
            <span>{team.score} pts</span>
            <span>{team.claimedCount} words</span>
          </div>
        ))}
        {visible.length === 0 && <p className="muted">No teams yet.</p>}
      </div>
    </section>
  );
}

function podiumLabel(index: number) {
  return ["1st place", "2nd place", "3rd place"][index] ?? String(index + 1);
}
