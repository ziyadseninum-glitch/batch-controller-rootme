"use client";

import { useEffect, useState } from "react";

const batches = [
  { name: "A BATCH", start: 9, end: 12 },
  { name: "B BATCH", start: 12, end: 15 },
  { name: "C BATCH", start: 15, end: 18 },
];

type View = {
  active: boolean;
  name: string;
  start: Date;
  end: Date;
  remaining: number;
  progress: number;
};

const duration = 3 * 60 * 60 * 1000;

function getView(now: Date): View {
  const today = new Date(now);
  const activeBatch = batches.find(({ start, end }) => {
    const hour = now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;
    return hour >= start && hour < end;
  });

  if (activeBatch) {
    const start = new Date(today);
    start.setHours(activeBatch.start, 0, 0, 0);
    const end = new Date(today);
    end.setHours(activeBatch.end, 0, 0, 0);
    return {
      active: true,
      name: activeBatch.name,
      start,
      end,
      remaining: end.getTime() - now.getTime(),
      progress: ((now.getTime() - start.getTime()) / duration) * 100,
    };
  }

  const nextBatch = batches.find(({ start }) => now.getHours() < start);
  const target = new Date(today);
  const selected = nextBatch ?? batches[0];
  if (!nextBatch) target.setDate(target.getDate() + 1);
  target.setHours(selected.start, 0, 0, 0);
  const batchEnd = new Date(target);
  batchEnd.setHours(selected.end, 0, 0, 0);
  return {
    active: false,
    name: selected.name,
    start: target,
    end: batchEnd,
    remaining: target.getTime() - now.getTime(),
    progress: 0,
  };
}

function clock(ms: number) {
  const seconds = Math.max(0, Math.floor(ms / 1000));
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${pad(Math.floor(seconds / 3600))}:${pad(Math.floor((seconds % 3600) / 60))}:${pad(seconds % 60)}`;
}

function timeLabel(date: Date) {
  return date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });
}

export default function Home() {
  const [view, setView] = useState<View | null>(null);

  useEffect(() => {
    const update = () => setView(getView(new Date()));
    update();
    const interval = window.setInterval(update, 1000);
    return () => window.clearInterval(interval);
  }, []);

  const active = view?.active ?? false;
  const progress = view ? Math.min(100, Math.max(0, view.progress)) : 0;
  const nextStart = view
    ? active && view.name === "C BATCH"
      ? "09:00 AM"
      : timeLabel(active ? view.end : view.start)
    : "09:00 AM";

  return (
    <main className="page-shell">
      <div className="container">
        <header className="header">
          <span className="live-pill">LIVE</span>
        </header>
        <section className="batch-info" aria-live="polite">
          <p className="eyebrow">{active ? "CURRENT ACTIVE BATCH" : "NEXT BATCH"}</p>
          <h1 className="batch-name">{view?.name ?? "A BATCH"}</h1>
          <p className="batch-time">
            {view ? `${timeLabel(view.start)} – ${timeLabel(view.end)}` : "09:00 AM – 12:00 PM"}
          </p>
        </section>
        <section className="timer-card" aria-label={active ? "Time remaining" : "Time until next batch"}>
          <p className="timer-label">{active ? "TIME REMAINING" : "STARTS IN"}</p>
          <p className="timer" aria-live="off">{clock(view?.remaining ?? 0)}</p>
          <p className="timer-units">Hours : Minutes : Seconds</p>
        </section>
        <section className="progress-section" aria-label="Batch progress">
          <div className="progress-heading"><span>Batch Progress</span><span>{Math.floor(progress)}%</span></div>
          <div className="progress-track" role="progressbar" aria-valuenow={Math.floor(progress)} aria-valuemin={0} aria-valuemax={100}>
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
        </section>
        <section className={`status-box ${active ? "status-active" : "status-inactive"}`} aria-live="polite">
          <p className="status-title">{active ? "BATCH ACTIVE" : "NO ACTIVE BATCH"}</p>
          <p className="status-detail">Next batch starts at {nextStart}</p>
        </section>
      </div>
    </main>
  );
}
