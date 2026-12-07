import type { CapabilityDomain } from '../../types/outside';

interface CapabilityRadarProps {
  domains: CapabilityDomain[];
}

export function CapabilityRadar({ domains }: CapabilityRadarProps) {
  if (!Array.isArray(domains) || domains.length === 0) return null;

  const count = domains.length;
  const size = 340;
  const cx = size / 2;
  const cy = size / 2;
  const maxRadius = 104;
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
          <span>Nivel Actual (%)</span>
          <span aria-hidden="true">·</span>
          <span className="font-semibold text-outside-ink">Meta Escala: 100%</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* SVG Radar Chart */}
        <div className="lg:col-span-6 flex items-center justify-center rounded-xl bg-outside-canvas border border-outside-border p-4">
          <svg
            viewBox={`-55 -15 ${size + 110} ${size + 35}`}
            className="w-full max-w-[390px] h-auto overflow-visible"
            role="img"
            aria-label="Gráfico de radar de madurez por dimensión de capacidad"
          >
            {rings.map((ringPct) => {
              const pts = domains
                .map((_, idx) => {
                  const p = getPoint(idx, ringPct);
                  return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
                })
                .join(' ');
              const labelPt = getPoint(0, ringPct);
              return (
                <g key={ringPct}>
                  <polygon
                    points={pts}
                    fill="none"
                    stroke="#D8D4DE"
                    strokeWidth="1"
                    strokeDasharray={ringPct === 100 ? undefined : '3 3'}
                  />
                  <text
                    x={(labelPt.x + 5).toFixed(1)}
                    y={(labelPt.y - 3).toFixed(1)}
                    fill="#5A546E"
                    fontSize="9"
                    fontWeight="600"
                  >
                    {ringPct}%
                  </text>
                </g>
              );
            })}

            {domains.map((d, idx) => {
              const outer = getPoint(idx, 100);
              const labelPos = getPoint(idx, 124);
              const cos = Math.cos(outer.angle);
              const textAnchor = Math.abs(cos) < 0.2 ? 'middle' : cos > 0 ? 'start' : 'end';
              const rawName = String(d.domainName || '');
              const shortLines = rawName.includes('&')
                ? rawName.split('&').map((part, pIdx) => (pIdx === 0 ? `${part.trim()} &` : part.trim()))
                : [rawName];

              return (
                <g key={rawName}>
                  <line
                    x1={cx}
                    y1={cy}
                    x2={outer.x.toFixed(1)}
                    y2={outer.y.toFixed(1)}
                    stroke="#D8D4DE"
                    strokeWidth="1"
                  />
                  <text
                    x={labelPos.x.toFixed(1)}
                    y={labelPos.y.toFixed(1)}
                    textAnchor={textAnchor}
                    fill="#201C2D"
                    fontSize="10.5"
                    fontWeight="700"
                  >
                    {shortLines.map((line, lineIdx) => (
                      <tspan
                        key={line}
                        x={labelPos.x.toFixed(1)}
                        dy={lineIdx === 0 ? '0' : '12'}
                      >
                        {line}
                      </tspan>
                    ))}
                  </text>
                </g>
              );
            })}

            <polygon
              points={polygonPoints}
              fill="rgba(191, 178, 234, 0.42)"
              stroke="#201C2D"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />

            {dataPoints.map((p) => (
              <circle
                key={p.name}
                cx={p.x.toFixed(1)}
                cy={p.y.toFixed(1)}
                r="5.5"
                fill="#E4F497"
                stroke="#201C2D"
                strokeWidth="2"
              />
            ))}
          </svg>
        </div>

        {/* Dimension Breakdown List */}
        <div className="lg:col-span-6 divide-y divide-outside-border border border-outside-border rounded-xl bg-outside-canvas">
          {domains.map((d) => {
            const score = Math.max(0, Math.min(100, Number(d.readinessScore) || 0));
            const barColor =
              score >= 80 ? 'bg-outside-lime' : score >= 55 ? 'bg-outside-lavender' : 'bg-outside-ink';
            return (
              <div key={d.domainName} className="p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display font-bold text-xs sm:text-sm text-outside-ink leading-snug">
                    {d.domainName}
                  </span>
                  <span className="font-mono tabular-nums font-bold text-xs text-outside-ink">
                    {score}%
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-outside-stone overflow-hidden border border-outside-border/60">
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
