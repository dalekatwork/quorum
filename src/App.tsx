import { useEffect, useState } from "react";

const NODE_COUNT = 5;
const RADIUS = 160;
const CENTRE = 200;

type Message = { id: number; from: number; to: number; sentAt: number };

const nodePos = (i: number) => {
  const a = (i / NODE_COUNT) * Math.PI * 2 - Math.PI / 2;
  return { x: CENTRE + RADIUS * Math.cos(a), y: CENTRE + RADIUS * Math.sin(a) };
};

const TRAVEL_MS = 800;

export default function App() {
  const [crashed, setCrashed] = useState<boolean[]>(() => Array(NODE_COUNT).fill(false));
  const [messages, setMessages] = useState<Message[]>([]);
  const [received, setReceived] = useState<number[]>(() => Array(NODE_COUNT).fill(0));
  const [now, setNow] = useState(() => performance.now());
  const [nextId, setNextId] = useState(1);

  // Animation clock, and delivery of messages that have arrived.
  useEffect(() => {
    let frame = 0;
    const tick = () => {
      const t = performance.now();
      setNow(t);
      setMessages((ms) => {
        const arrived = ms.filter((m) => t - m.sentAt >= TRAVEL_MS);
        if (arrived.length) {
          setReceived((r) => {
            const next = [...r];
            arrived.forEach((m) => {
              if (!crashed[m.to]) next[m.to] += 1;
            });
            return next;
          });
        }
        return ms.filter((m) => t - m.sentAt < TRAVEL_MS);
      });
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [crashed]);

  const sendRandom = () => {
    const alive = crashed.map((c, i) => (c ? -1 : i)).filter((i) => i >= 0);
    if (alive.length < 2) return;
    const from = alive[Math.floor(Math.random() * alive.length)];
    let to = from;
    while (to === from) to = Math.floor(Math.random() * NODE_COUNT);
    setMessages((ms) => [...ms, { id: nextId, from, to, sentAt: performance.now() }]);
    setNextId((n) => n + 1);
  };

  const toggleNode = (i: number) => setCrashed((c) => c.map((v, j) => (j === i ? !v : v)));

  return (
    <main className="flex min-h-screen flex-col items-center gap-4 p-6">
      <h1 className="text-3xl font-semibold tracking-tight">Quorum</h1>
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <button onClick={sendRandom} className="rounded-md bg-emerald-500 px-4 py-2 font-medium text-slate-950 hover:bg-emerald-400">
          Send random message
        </button>
        <button
          onClick={() => {
            setCrashed(Array(NODE_COUNT).fill(false));
            setReceived(Array(NODE_COUNT).fill(0));
            setMessages([]);
          }}
          className="rounded-md border border-slate-600 px-3 py-2 hover:bg-slate-800"
        >
          Reset
        </button>
        <span className="text-slate-400">In flight: {messages.length}</span>
      </div>

      <svg viewBox="0 0 400 400" className="w-full max-w-[440px]" role="img" aria-label="Cluster of five nodes">
        {Array.from({ length: NODE_COUNT }, (_, i) =>
          Array.from({ length: NODE_COUNT }, (_, j) =>
            j > i ? (
              <line key={`${i}-${j}`} x1={nodePos(i).x} y1={nodePos(i).y} x2={nodePos(j).x} y2={nodePos(j).y} stroke="#1e293b" />
            ) : null,
          ),
        )}
        {messages.map((m) => {
          const a = nodePos(m.from);
          const b = nodePos(m.to);
          const p = Math.min(1, (now - m.sentAt) / TRAVEL_MS);
          return <circle key={m.id} cx={a.x + (b.x - a.x) * p} cy={a.y + (b.y - a.y) * p} r={5} fill="#fbbf24" />;
        })}
        {Array.from({ length: NODE_COUNT }, (_, i) => {
          const { x, y } = nodePos(i);
          return (
            <g key={i} onClick={() => toggleNode(i)} style={{ cursor: "pointer" }}>
              <circle cx={x} cy={y} r={28} fill={crashed[i] ? "#334155" : "#065f46"} stroke={crashed[i] ? "#64748b" : "#34d399"} strokeWidth={2} />
              <text x={x} y={y - 2} textAnchor="middle" fill="#e2e8f0" fontSize={13}>
                N{i + 1}
              </text>
              <text x={x} y={y + 14} textAnchor="middle" fill="#94a3b8" fontSize={10}>
                {crashed[i] ? "down" : `recv ${received[i]}`}
              </text>
            </g>
          );
        })}
      </svg>

      <p className="max-w-md text-center text-xs text-slate-500">
        Click a node to crash or restart it. Messages travel for 800 ms and are dropped if the receiver is down. No
        protocol, logs, partitions, clocks or checking yet.
      </p>
    </main>
  );
}
