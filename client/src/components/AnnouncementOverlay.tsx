import { useEffect, useState } from "react";
import type { Announcement } from "../types/game";

type Props = {
  announcement: Announcement | null;
};

export function AnnouncementOverlay({ announcement }: Props) {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 150);
    return () => window.clearInterval(interval);
  }, []);

  if (!announcement || announcement.until <= now) return null;

  const remaining = Math.max(1, Math.ceil((announcement.until - now) / 1000));

  return (
    <div className="announcement-overlay" role="status" aria-live="assertive">
      <section className={`announcement-panel ${announcement.kind}`}>
        <span className="announcement-kicker">{getKicker(announcement.kind)}</span>
        <h2>{announcement.title}</h2>
        <p>{announcement.message}</p>
        <strong>{remaining}s</strong>
      </section>
    </div>
  );
}

function getKicker(kind: Announcement["kind"]) {
  if (kind === "powerup") return "Tiện ích";
  if (kind === "wrong") return "Trả lời sai";
  return "Chính xác";
}
