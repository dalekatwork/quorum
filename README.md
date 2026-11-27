# Quorum

A starter for an interactive distributed-systems lab that runs in the browser, built with React, TypeScript, Tailwind CSS and Vite.

## Current state

- Draws a cluster of five nodes as an SVG ring.
- "Send random message" sends a message between two random live nodes; it travels for 800 ms.
- Click a node to crash or restart it. Messages to a crashed node are dropped.
- Each node shows how many messages it has received.
- Uses Math.random and real time, so runs are not repeatable.
- No consensus protocol, logs, network partitions, clocks, history or correctness checking yet.

## Planned

- Deterministic discrete-event simulator with a seeded random source and virtual time
- Network model: latency, loss, duplication, reordering and partitions
- Raft first, then Multi-Paxos and a CRDT-based store, all behind one protocol interface
- A replicated key-value store with client operations on top of each protocol
- Fault injection: crashes, restarts, clock skew, slow disks and partitions, scripted or random
- Time-travel debugger: scrub through every event, inspect each node's state and log
- Linearizability checker (in the style of Jepsen/Knossos) with minimal failing-history shrinking
- Space-time diagrams of messages and state changes
- Shareable scenarios from seed plus fault script

## Getting started

```bash
npm install
npm run dev
```

Other scripts: `npm run build`, `npm run preview`, `npm run typecheck`.

## License

MIT, see [LICENSE](./LICENSE).
