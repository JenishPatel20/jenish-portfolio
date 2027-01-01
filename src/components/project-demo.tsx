"use client";

import dynamic from "next/dynamic";

const demos: Record<string, React.ComponentType> = {
  "edge-ai-benchmark": dynamic(() => import("./live-demo/benchmark-table-demo").then((m) => m.BenchmarkTableDemo)),
  "chess-engine": dynamic(() => import("./live-demo/chess-replay-demo").then((m) => m.ChessReplayDemo)),
  "industrial-anomaly-detection": dynamic(() => import("./live-demo/snn-spike-demo").then((m) => m.SnnSpikeDemo)),
  "auction-master": dynamic(() => import("./live-demo/auction-master-mini-demo").then((m) => m.AuctionMasterMiniDemo)),
};

export function ProjectDemo({ id }: { id: string }) {
  const Demo = demos[id];
  if (!Demo) return null;
  return (
    <section className="demo">
      <div className="wrap">
        <h2>Try it</h2>
        <Demo />
      </div>
    </section>
  );
}
