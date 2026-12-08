import { useState } from 'react';
import type { PositioningMapData, PositioningNode } from '../../types/outside';

interface PositioningMapProps {
  data: PositioningMapData;
}

export function PositioningMap({ data }: PositioningMapProps) {
  const [selectedNode, setSelectedNode] = useState<PositioningNode | null>(
    () => data.nodes?.find((n) => n.isClient) || data.nodes?.[0] || null
  );

  if (!data || !Array.isArray(data.nodes) || data.nodes.length === 0) {
    return (
      <section className="space-y-3">
        <div>
          <span className="text-xs font-semibold text-outside-muted">Matriz Perceptual</span>
          <h2 className="font-display font-bold text-xl sm:text-2xl text-outside-ink">
            {data?.title || 'Mapa de Posicionamiento Competitivo'}
          </h2>
        </div>
        <div className="rounded-xl bg-outside-stone/60 border border-dashed border-outside-border px-4 py-3 text-xs text-outside-muted">
          Pendiente de poblar nodos competitivos en este mapa.
        </div>
      </section>
    );
  }

  const xLeft = data.xAxis?.left || 'Izquierda';
  const xRight = data.xAxis?.right || 'Derecha';
  const yTop = data.yAxis?.top || 'Superior';
  const yBottom = data.yAxis?.bottom || 'Inferior';

  return (
    <section className="print-break-inside-avoid space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="text-xs font-semibold text-outside-muted">Matriz Perceptual</span>
          <h2 className="font-display font-bold text-xl sm:text-2xl text-outside-ink">
            {data.title || 'Mapa de Posicionamiento Competitivo'}
          </h2>
          {data.subtitle && <p className="text-sm text-outside-muted mt-0.5">{data.subtitle}</p>}
        </div>
        <div className="flex items-center gap-4 text-xs text-outside-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-outside-ink ring-2 ring-outside-lime" />
            <span className="font-semibold text-outside-ink">Cliente</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-white border border-outside-border" />
            <span>Referentes</span>
          </span>
        </div>
      </div>

      <div className="rounded-2xl bg-white border border-outside-border p-4 sm:p-6 space-y-4">
        <div className="flex justify-center">
          <span className="text-[11px] font-bold text-outside-ink tracking-wide">↑ {yTop}</span>
        </div>

        <div className="flex flex-col lg:flex-row items-center gap-3">
          <div className="lg:w-40 text-center lg:text-right order-2 lg:order-1">
            <span className="text-[11px] font-semibold text-outside-muted leading-tight block">
              ← {xLeft}
            </span>
          </div>

          <div className="relative flex-1 w-full h-[360px] sm:h-[410px] rounded-xl bg-outside-canvas border border-outside-border overflow-hidden order-1 lg:order-2">
            {/* Quadrants with subtle grid */}
            <div className="grid grid-cols-2 grid-rows-2 w-full h-full pointer-events-none">
              <div className="bg-outside-stone/35 border-r border-b border-outside-ink/15 border-dashed p-3">
                <span className="text-[10px] font-mono font-semibold text-outside-muted/75">
                  Q2 · Nicho / Alto Anclaje
                </span>
              </div>
              <div className="bg-outside-lime/15 border-b border-outside-ink/15 border-dashed p-3 text-right">
                <span className="text-[10px] font-mono font-semibold text-outside-ink/75">
                  Q1 · Territorio Objetivo
                </span>
              </div>
              <div className="bg-outside-alabaster/25 border-r border-outside-ink/15 border-dashed p-3 flex items-end">
                <span className="text-[10px] font-mono font-semibold text-outside-muted/75">Q3</span>
              </div>
              <div className="bg-outside-stone/25 p-3 flex items-end justify-end">
                <span className="text-[10px] font-mono font-semibold text-outside-muted/75">Q4</span>
              </div>
            </div>

            {/* Secondary 25% / 75% Guides */}
            <div className="pointer-events-none absolute inset-y-0 left-1/4 w-px bg-outside-border/50" />
            <div className="pointer-events-none absolute inset-y-0 left-3/4 w-px bg-outside-border/50" />
            <div className="pointer-events-none absolute inset-x-0 top-1/4 h-px bg-outside-border/50" />
            <div className="pointer-events-none absolute inset-x-0 top-3/4 h-px bg-outside-border/50" />

            {/* Primary Axes */}
            <div className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-[1.5px] bg-outside-ink/35" />
            <div className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-[1.5px] bg-outside-ink/35" />

            {/* Interactive Nodes */}
            {data.nodes.map((node) => {
              const leftPct = Math.max(10, Math.min(90, Number(node.x) || 50));
              const topPct = Math.max(12, Math.min(88, Number(node.y) || 50));
              const isClient = Boolean(node.isClient);
              const isSelected = selectedNode?.name === node.name;

              return (
                <button
                  key={node.name}
                  type="button"
                  onClick={() => setSelectedNode(node)}
                  style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                  className={`badge-print absolute -translate-x-1/2 -translate-y-1/2 rounded-full whitespace-nowrap transition-transform cursor-pointer focus-visible:outline-2 focus-visible:outline-outside-ink ${
                    isClient
                      ? 'bg-outside-ink text-outside-lime border-2 border-outside-lime ring-4 ring-outside-lime/40 z-20 px-3.5 py-1.5 text-xs sm:text-sm font-display font-extrabold'
                      : isSelected
                      ? 'bg-outside-lavender/45 text-outside-ink border border-outside-ink z-20 px-3 py-1 text-xs font-bold'
                      : 'bg-white text-outside-ink border border-outside-border z-10 px-3 py-1 text-[11px] sm:text-xs font-semibold hover:border-outside-ink'
                  }`}
                >
                  <span>{node.name}</span>
                  {isClient && node.clientBadge && (
                    <span className="ml-1.5 text-[10px] font-bold text-white/90">
                      · {node.clientBadge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="lg:w-40 text-center lg:text-left order-3">
            <span className="text-[11px] font-semibold text-outside-muted leading-tight block">
              {xRight} →
            </span>
          </div>
        </div>

        <div className="flex justify-center">
          <span className="text-[11px] font-bold text-outside-ink tracking-wide">↓ {yBottom}</span>
        </div>

        {/* Selected Node Inspector */}
        {selectedNode && (
          <div className="no-print pt-3 border-t border-outside-border flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <div className="space-y-0.5">
              <span className="font-display font-bold text-outside-ink">{selectedNode.name}</span>
              {selectedNode.statusNote && (
                <p className="text-outside-muted">{selectedNode.statusNote}</p>
              )}
            </div>
            <div className="font-mono tabular-nums text-[11px] text-outside-muted shrink-0">
              Eje X: {selectedNode.x}% · Eje Y: {selectedNode.y}%
            </div>
          </div>
        )}

        {data.footerNote && (
          <div className="pt-3 border-t border-outside-border text-xs sm:text-sm text-outside-ink/85 leading-relaxed">
            <span className="font-semibold text-outside-ink">Nota contextual: </span>
            {data.footerNote}
          </div>
        )}
      </div>
    </section>
  );
}
