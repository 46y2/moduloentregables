import { useState } from 'react';
import type { CapabilityDomain } from '../../types/outside';

interface CapabilityRadarProps {
  domains: CapabilityDomain[];
}

export function CapabilityRadar({ domains }: CapabilityRadarProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (!Array.isArray(domains) || domains.length === 0) return null;

  const count = domains.length;
  const cx = 260;
  const cy = 205;
  const maxRadius = 150;
  const rings = [25, 50, 75, 100];

  const getPoint = (index: number, pct: number) => {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / count;
    const r = (pct / 100) * maxRadius;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
      angle,
    };
  };

  const dataPoints = domains.map((d, idx) => {
    const score = Math.max(0, Math.min(100, Number(d.readinessScore) || 0));
    return { ...getPoint(idx, score), score, name: d.domainName || '' };
  });

  const avgScore = Math.round(
    dataPoints.reduce((acc, p) => acc + p.score, 0) / Math.max(1, dataPoints.length)
  );

  const polygonPoints = dataPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  return (
    <div className="print-break-inside-avoid rounded-2xl bg-white border border-outside-border p-5 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-outside-border pb-3">
        <div>
          <span className="text-xs font-semibold text-outside-muted">
            Índice de Preparación Organizacional
          </span>
          <h3 className="font-display font-bold text-base sm:text-lg text-outside-ink">
            Radar de Madurez · {count} Dimensiones de Capacidad
          </h3>
        </div>
        <div className="flex items-center gap-4 text-xs text-outside-muted">
          <span>
            Madurez promedio:{' '}
            <strong className="font-mono tabular-nums text-outside-ink">{avgScore}%</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-semibold text-outside-ink">Meta Escala: 100%</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Large Full-Frame SVG Radar Chart */}
        <div className="lg:col-span-7 flex items-center justify-center rounded-xl bg-outside-canvas border border-outside-border p-3 sm:p-4">
          <svg
            viewBox="0 0 520 415"
            className="w-full h-auto max-h-[390px]"
            role="img"
            aria-label="Gráfico de radar de madurez por dimensión de capacidad"
          >
            {/* Concentric Grid Rings */}
            {rings.map((ringPct, idx) => {
              const pts = domains
                .map((_, dIdx) => {
                  const p = getPoint(dIdx, ringPct);
                  return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
                })
                .join(' ');
              const labelPt = getPoint(0, ringPct);
              return (
                <g key={ringPct}>
                  <polygon
                    points={pts}
                    fill={idx % 2 === 0 ? 'rgba(240, 239, 235, 0.45)' : 'rgba(255, 255, 255, 0.5)'}
                    stroke="#D8D4DE"
                    strokeWidth={ringPct === 100 ? '1.25' : '1'}
                    strokeDasharray={ringPct === 100 ? undefined : '4 3'}
                  />
                  <text
                    x={(labelPt.x + 6).toFixed(1)}
                    y={(labelPt.y - 4).toFixed(1)}
                    fill="#5A546E"
                    fontSize="10"
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight="600"
                  >
                    {ringPct}%
                  </text>
                </g>
              );
            })}

            {/* Axes & Axis Titles */}
            {domains.map((d, idx) => {
              const outer = getPoint(idx, 100);
              const labelPos = getPoint(idx, 120);
              const cos = Math.cos(outer.angle);
              const sin = Math.sin(outer.angle);
              const textAnchor = Math.abs(cos) < 0.2 ? 'middle' : cos > 0 ? 'start' : 'end';
              const yOffset = sin < -0.5 ? -8 : sin > 0.5 ? 10 : 0;
              const rawName = String(d.domainName || '');
              const shortLines = rawName.includes('&')
                ? rawName.split('&').map((part, pIdx) => (pIdx === 0 ? `${part.trim()} &` : part.trim()))
                : [rawName];
              const isHighlighted = hoveredIdx === idx;

              return (
                <g key={rawName}>
                  <line
                    x1={cx}
                    y1={cy}
                    x2={outer.x.toFixed(1)}
                    y2={outer.y.toFixed(1)}
                    stroke={isHighlighted ? '#201C2D' : '#D8D4DE'}
                    strokeWidth={isHighlighted ? '1.6' : '1'}
                  />
                  <text
                    x={labelPos.x.toFixed(1)}
                    y={(labelPos.y + yOffset).toFixed(1)}
                    textAnchor={textAnchor}
                    fill={isHighlighted ? '#201C2D' : '#3C3650'}
                    fontSize="12"
                    fontWeight={isHighlighted ? '800' : '700'}
                  >
                    {shortLines.map((line, lineIdx) => (
                      <tspan
                        key={line}
                        x={labelPos.x.toFixed(1)}
                        dy={lineIdx === 0 ? '0' : '14'}
                      >
                        {line}
                      </tspan>
                    ))}
                  </text>
                </g>
              );
            })}

            {/* Target 100% Subtle Halo & Filled Readiness Polygon */}
            <polygon
              points={polygonPoints}
              fill="rgba(191, 178, 234, 0.45)"
              stroke="#201C2D"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />

            {/* Interactive Vertex Nodes + Score Callouts */}
            {dataPoints.map((p, idx) => {
              const isHighlighted = hoveredIdx === idx;
              const labelOffset = getPoint(idx, Math.min(96, p.score + 15));
              return (
                <g
                  key={p.name}
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                >
                  <circle
                    cx={p.x.toFixed(1)}
                    cy={p.y.toFixed(1)}
                    r={isHighlighted ? '8' : '6'}
                    fill="#E4F497"
                    stroke="#201C2D"
                    strokeWidth="2.2"
                  />
                  <text
                    x={labelOffset.x.toFixed(1)}
                    y={(labelOffset.y + 3).toFixed(1)}
                    textAnchor="middle"
                    fill="#201C2D"
                    fontSize="10.5"
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight="700"
                  >
                    {p.score}%
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Dimension Breakdown List */}
        <div className="lg:col-span-5 flex flex-col justify-between divide-y divide-outside-border border border-outside-border rounded-xl bg-outside-canvas">
          {domains.map((d, idx) => {
            const score = Math.max(0, Math.min(100, Number(d.readinessScore) || 0));
            const isHighlighted = hoveredIdx === idx;
            const barColor =
              score >= 80
                ? 'bg-outside-lime'
                : score >= 55
                ? 'bg-outside-lavender'
                : 'bg-outside-ink';
            const statusHint =
              score >= 80 ? 'Preparada' : score >= 55 ? 'En desarrollo' : 'Brecha crítica';

            return (
              <div
                key={d.domainName}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className={`p-4 space-y-2 transition-colors ${
                  isHighlighted ? 'bg-white' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display font-bold text-xs sm:text-sm text-outside-ink leading-snug">
                    {d.domainName}
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[11px] text-outside-muted">{statusHint}</span>
                    <span className="font-mono tabular-nums font-bold text-xs text-outside-ink">
                      {score}%
                    </span>
                  </div>
                </div>
                <div className="w-full h-2.5 rounded-full bg-outside-stone overflow-hidden border border-outside-border/60">
                  <div style={{ width: `${score}%` }} className={`h-full ${barColor} rounded-full`} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
