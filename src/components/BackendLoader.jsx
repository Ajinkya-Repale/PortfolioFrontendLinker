import React, { useState, useEffect } from "react";

const PING_URL = "https://portfoliobackendlinker.onrender.com/hero/all";
const RADIUS = 70;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const css = `
.bl { position: fixed; inset: 0; z-index: 9999; overflow-y: auto; display: flex;
  padding: 24px; box-sizing: border-box; background: #020617; color: #f8fafc;
  font-family: Inter, system-ui, sans-serif; text-align: center; }
.bl-box { margin: auto; width: 100%; max-width: 320px; display: flex; flex-direction: column; align-items: center; }
.bl-logo { height: 56px; width: auto; max-width: 180px; object-fit: contain; margin-bottom: 32px; }
.bl-dial { position: relative; width: 160px; height: 160px; margin-bottom: 24px; }
.bl-dial > svg { position: absolute; inset: 0; }
.bl-arc { transition: stroke-dashoffset .8s ease, stroke .3s; }
.bl-led { animation: bl-blink 1.2s ease-in-out infinite; }
.bl-status { font-size: 1.05rem; font-weight: 600; margin: 0 0 6px; min-height: 1.6em; }
.bl-meta { font-size: .85rem; color: #94a3b8; font-variant-numeric: tabular-nums; margin-bottom: 32px; }
.bl-note { display: flex; gap: 12px; text-align: left; font-size: .8rem; line-height: 1.6;
  color: #94a3b8; border-top: 1px solid #1e293b; padding-top: 20px; }
.bl-note svg { flex-shrink: 0; margin-top: 2px; }
.bl-note strong { color: #f8fafc; }
@keyframes bl-blink { 50% { opacity: .2; } }
@media (prefers-reduced-motion: reduce) { .bl-led { animation: none; } .bl-arc { transition: none; } }
`;

const getStatus = (seconds) => {
  if (seconds >= 60) return "Still waking, please keep this open";
  if (seconds >= 15) return "Taking longer than usual";
  return "Waking up the server";
};

export default function BackendLoader({ onReady }) {
  const [progress, setProgress] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [ready, setReady] = useState(false);

  // Clock and estimated progress (holds at 90% until the backend replies)
  useEffect(() => {
    if (ready) return;
    const clock = setInterval(() => {
      setSeconds((s) => s + 1);
      setProgress((p) => Math.min(p + (90 - p) * 0.06, 90));
    }, 1000);
    return () => clearInterval(clock);
  }, [ready]);

  // Ping backend until it responds
  useEffect(() => {
    let cancelled = false;
    let retry;

    const ping = async () => {
      try {
        const res = await fetch(PING_URL);
        if (cancelled) return;
        if (res.ok) {
          setReady(true);
          setProgress(100);
          return;
        }
      } catch {
        // server still asleep
      }
      if (!cancelled) retry = setTimeout(ping, 3000);
    };

    ping();
    return () => {
      cancelled = true;
      clearTimeout(retry);
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    const done = setTimeout(onReady, 600);
    return () => clearTimeout(done);
  }, [ready]);

  const accent = ready ? "#34d399" : "#60a5fa";

  return (
    <div className="bl">
      <style>{css}</style>
      <div className="bl-box">
        <img className="bl-logo" src="/logo.png" alt="AR logo" />

        <div
          className="bl-dial"
          role="progressbar"
          aria-label="Loading portfolio"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress)}
        >
          <svg viewBox="0 0 160 160" fill="none" aria-hidden="true">
            <circle cx="80" cy="80" r={RADIUS} stroke="#1e293b" strokeWidth="6" />
            <circle
              className="bl-arc"
              cx="80" cy="80" r={RADIUS}
              stroke={accent} strokeWidth="6" strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={CIRCUMFERENCE * (1 - progress / 100)}
              transform="rotate(-90 80 80)"
            />
          </svg>
          <svg viewBox="0 0 160 160" fill="none" stroke={accent} strokeWidth="3"
            strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {ready ? (
              <path d="M54 82l18 18 34-38" strokeWidth="7" />
            ) : (
              <>
                <rect x="50" y="52" width="60" height="24" rx="6" />
                <rect x="50" y="84" width="60" height="24" rx="6" />
                <path d="M84 64h14M84 96h14" />
                <circle className="bl-led" cx="63" cy="64" r="2.5" fill={accent} />
                <circle className="bl-led" cx="63" cy="96" r="2.5" fill={accent} style={{ animationDelay: ".6s" }} />
              </>
            )}
          </svg>
        </div>

        <p className="bl-status" role="status">{ready ? "Ready" : getStatus(seconds)}</p>
        <div className="bl-meta">{Math.round(progress)}% after {seconds}s</div>

        <div className="bl-note">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#60a5fa"
            strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
          </svg>
          <span>
            The backend runs on Render’s free plan and sleeps when idle. Waking it
            can take <strong>1–2 minutes</strong>. Thanks for waiting.
          </span>
        </div>
      </div>
    </div>
  );
}