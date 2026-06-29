"use client";

import { useMemo, useState } from "react";
import { TaskResult } from "@/lib/types";
import { computeGraphLayout } from "@/lib/layout";
import { getRedundantArcs } from "@/lib/redundancy";

interface MPMGraphProps {
  results: TaskResult[];
}

const BOX_W = 208;
const BOX_H = 124;

export default function MPMGraph({ results }: MPMGraphProps) {
  const [hideRedundant, setHideRedundant] = useState(false);
  const layout = useMemo(() => computeGraphLayout(results), [results]);

  const successors = useMemo(() => {
    const map = new Map<string, string[]>();
    results.forEach((t) => map.set(t.id, []));
    results.forEach((t) => {
      t.predecessors.forEach((p) => map.get(p)?.push(t.id));
    });
    return map;
  }, [results]);

  const resultMap = useMemo(
    () => new Map(results.map((r) => [r.id, r])),
    [results]
  );

  const redundantArcs = useMemo(() => getRedundantArcs(results), [results]);

  if (results.length === 0) {
    return (
      <div className="rounded-lg border border-ink/10 bg-ink-deep p-10 text-center text-paper/50 font-body text-sm">
        Ajoutez des tâches pour visualiser le réseau.
      </div>
    );
  }

  const edges: { from: string; to: string; critical: boolean }[] = [];
  results.forEach((t) => {
    successors.get(t.id)!.forEach((s) => {
      if (hideRedundant && redundantArcs.has(`${t.id}->${s}`)) return; // liaison déjà impliquée par transitivité
      const sr = resultMap.get(s)!;
      const critical =
        t.isCritical &&
        sr.isCritical &&
        Math.abs(sr.earliestStart - t.earliestFinish) <= 1e-9;
      edges.push({ from: t.id, to: s, critical });
    });
  });

  return (
    <div className="rounded-lg border border-ink/10 bg-ink-deep overflow-auto">
      <div className="flex items-center justify-between px-5 py-3 border-b border-paper/10">
        <h2 className="font-display text-sm font-semibold tracking-wide text-paper uppercase">
          Réseau MPM
        </h2>
        <div className="flex items-center gap-4 text-xs text-paper/60 font-body">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-5 bg-critical inline-block" /> chemin critique
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-5 bg-paper/30 inline-block" /> autre liaison
          </span>
        </div>
      </div>

      {redundantArcs.size > 0 && (
        <label className="flex items-center gap-2 px-5 py-2 text-xs text-paper/60 font-body border-b border-paper/10 bg-paper/[0.03] cursor-pointer">
          <input
            type="checkbox"
            checked={hideRedundant}
            onChange={(e) => setHideRedundant(e.target.checked)}
            className="accent-critical"
          />
          Masquer les {redundantArcs.size} liaison{redundantArcs.size > 1 ? "s" : ""} redondante
          {redundantArcs.size > 1 ? "s" : ""} (déjà impliquée
          {redundantArcs.size > 1 ? "s" : ""} par transitivité) — décoché par défaut, pour
          afficher toutes les antériorités telles que saisies.
        </label>
      )}

      <svg
        width={layout.width}
        height={layout.height}
        viewBox={`0 0 ${layout.width} ${layout.height}`}
        className="block min-w-full"
        style={{ minWidth: layout.width }}
      >
        <defs>
          <pattern id="blueprintGrid" width="28" height="28" patternUnits="userSpaceOnUse">
            <path d="M 28 0 L 0 0 0 28" fill="none" stroke="#ffffff" strokeOpacity="0.04" strokeWidth="1" />
          </pattern>
          <marker id="arrowNormal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill="#9FB3C2" />
          </marker>
          <marker id="arrowCritical" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill="#E2542D" />
          </marker>
        </defs>

        <rect width={layout.width} height={layout.height} fill="url(#blueprintGrid)" />

        {/* Liaisons */}
        {edges.map((e, i) => {
          const a = layout.positions.get(e.from)!;
          const b = layout.positions.get(e.to)!;
          const startX = a.x + BOX_W;
          const startY = a.y + BOX_H / 2;
          const endX = b.x;
          const endY = b.y + BOX_H / 2;
          const dx = Math.max(40, (endX - startX) * 0.45);
          const path = `M ${startX} ${startY} C ${startX + dx} ${startY}, ${endX - dx} ${endY}, ${endX} ${endY}`;
          return (
            <path
              key={i}
              d={path}
              fill="none"
              stroke={e.critical ? "#E2542D" : "#9FB3C2"}
              strokeWidth={e.critical ? 2.5 : 1.5}
              strokeOpacity={e.critical ? 0.95 : 0.55}
              markerEnd={e.critical ? "url(#arrowCritical)" : "url(#arrowNormal)"}
            />
          );
        })}

        {/* Boîtes de tâches */}
        {results.map((r) => {
          const pos = layout.positions.get(r.id)!;
          const headerFill = r.isCritical ? "#E2542D" : "#0F2438";
          const borderColor = r.isCritical ? "#E2542D" : "#33536D";

          return (
            <g key={r.id} transform={`translate(${pos.x}, ${pos.y})`}>
              <rect
                width={BOX_W}
                height={BOX_H}
                rx={6}
                fill="#F7F8F6"
                stroke={borderColor}
                strokeWidth={r.isCritical ? 2 : 1.2}
              />
              {/* en-tête */}
              <rect width={BOX_W} height={28} rx={6} fill={headerFill} />
              <rect y={14} width={BOX_W} height={14} fill={headerFill} />
              <text
                x={10}
                y={19}
                fontFamily="IBM Plex Mono, monospace"
                fontSize="13"
                fontWeight="600"
                fill="#F7F8F6"
              >
                {r.id}
              </text>
              <text
                x={38}
                y={19}
                fontFamily="IBM Plex Sans, sans-serif"
                fontSize="11.5"
                fill="#F7F8F6"
              >
                {truncate(r.name || "Sans nom", 19)}
              </text>

              {/* séparateurs internes */}
              <line x1={0} y1={28} x2={BOX_W} y2={28} stroke="#0F2438" strokeOpacity={0.12} />
              <line x1={BOX_W / 2} y1={28} x2={BOX_W / 2} y2={92} stroke="#0F2438" strokeOpacity={0.12} />
              <line x1={0} y1={60} x2={BOX_W} y2={60} stroke="#0F2438" strokeOpacity={0.12} />
              <line x1={0} y1={92} x2={BOX_W} y2={92} stroke="#0F2438" strokeOpacity={0.12} />

              <QuadCell x={0} y={28} label="ES" value={r.earliestStart} />
              <QuadCell x={BOX_W / 2} y={28} label="EF" value={r.earliestFinish} />
              <QuadCell x={0} y={60} label="LS" value={r.latestStart} />
              <QuadCell x={BOX_W / 2} y={60} label="LF" value={r.latestFinish} />

              {/* pied : durée + marges */}
              <text x={10} y={108} fontFamily="IBM Plex Mono, monospace" fontSize="11" fill="#0F2438">
                d={r.duration}
              </text>
              <text x={64} y={108} fontFamily="IBM Plex Mono, monospace" fontSize="11" fill="#0F2438">
                MT={r.totalFloat}
              </text>
              <text x={136} y={108} fontFamily="IBM Plex Mono, monospace" fontSize="11" fill="#3E8E7E">
                ML={r.freeFloat}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function QuadCell({ x, y, label, value }: { x: number; y: number; label: string; value: number }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <text x={8} y={13} fontFamily="IBM Plex Sans, sans-serif" fontSize="9" fill="#0F2438" opacity={0.5}>
        {label}
      </text>
      <text x={8} y={27} fontFamily="IBM Plex Mono, monospace" fontSize="14" fontWeight="600" fill="#0F2438">
        {value}
      </text>
    </g>
  );
}

function truncate(text: string, max: number) {
  return text.length > max ? text.slice(0, max - 1) + "…" : text;
}
