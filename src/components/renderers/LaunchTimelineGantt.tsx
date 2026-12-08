import { useState } from 'react';
import { X } from 'lucide-react';
import type { GanttTrack, LaunchTimelineData, LegacyMilestone } from '../../types/outside';

interface LaunchTimelineGanttProps {
  data: LaunchTimelineData | LegacyMilestone[];
}

export function LaunchTimelineGantt({ data }: LaunchTimelineGanttProps) {
  const [selectedTrack, setSelectedTrack] = useState<{
    track: GanttTrack;
    periodRange: string;
  } | null>(null);

  if (!data) return null;

  const isLegacyArray = Array.isArray(data);
  const periods =
    !isLegacyArray && Array.isArray(data.periods) && data.periods.length > 0
      ? data.periods
      : Array.from(
          { length: (!isLegacyArray && Number(data.totalPeriods)) || (isLegacyArray ? data.length : 8) },
          (_, i) => `S${i + 1}`
        );

  const tracks: GanttTrack[] = isLegacyArray
    ? data.map((m, idx) => ({
        stageName: m.phaseTag ? `${m.phaseTag} · ${m.title || ''}` : m.title || `Etapa ${idx + 1}`,
        owner: m.owner || '',
        startPeriod: idx + 1,
        endPeriod: idx + 1,
        barTone: idx % 3 === 0 ? 'lavender' : idx % 3 === 1 ? 'lime' : 'ink',
        milestones: [m.deliverable, m.timing ? `Hito: ${m.timing}` : ''].filter(
          (x): x is string => Boolean(x)
        ),
      }))
    : Array.isArray(data.tracks)
    ? data.tracks
    : [];

  if (tracks.length === 0) {
    return (
      <div className="rounded-xl bg-outside-stone/60 border border-dashed border-outside-border px-4 py-3 text-xs text-outside-muted">
        Pendiente de poblar hitos y períodos en la Carta Gantt del piloto.
      </div>
    );
  }

  const colCount = periods.length;
  const timeUnitLabel = (!isLegacyArray && data.timeUnitLabel) || 'Semanas';

  const barToneClasses: Record<string, string> = {
    lavender: 'bg-outside-lavender text-outside-ink border-outside-ink/20',
    lime: 'bg-outside-lime text-outside-ink border-outside-ink/20',
    ink: 'bg-outside-ink text-outside-lime border-outside-ink',
  };

  return (
    <div className="print-break-inside-avoid rounded-2xl bg-white border border-outside-border overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 bg-outside-stone border-b border-outside-border flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs">
          <span className="font-display font-bold text-outside-ink">
            Carta Gantt · <span className="font-mono tabular-nums">{colCount}</span> {timeUnitLabel}
          </span>
          <span className="text-outside-muted hidden sm:inline">
            · Haz clic en cada barra para inspeccionar hitos.
          </span>
        </div>
        <div className="flex items-center gap-4 text-[11px] text-outside-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-outside-lavender border border-outside-ink/20" />
            <span>Setup</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-outside-lime border border-outside-ink/20" />
            <span>Gate</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-outside-ink" />
            <span>En Vivo</span>
          </span>
        </div>
      </div>

      {/* Desktop Column Header */}
      <div className="hidden lg:grid lg:grid-cols-12 bg-outside-canvas border-b border-outside-border">
        <div className="lg:col-span-4 px-4 py-2 text-[11px] font-display font-bold text-outside-muted">
          Fase y Entregables
        </div>
        <div
          style={{ gridTemplateColumns: `repeat(${colCount}, minmax(0, 1fr))` }}
          className="lg:col-span-8 grid px-2"
        >
          {periods.map((p) => (
            <div
              key={p}
              className="text-center text-[11px] font-mono tabular-nums font-semibold text-outside-muted py-2 border-l border-outside-border/70"
            >
              {p}
            </div>
          ))}
        </div>
      </div>

      {/* Tracks */}
      <div className="divide-y divide-outside-border">
        {tracks.map((tr) => {
          const start = Math.max(1, Math.min(colCount, Number(tr.startPeriod) || 1));
          const end = Math.max(start, Math.min(colCount, Number(tr.endPeriod) || start));
          const span = end - start + 1;
          const toneClass = barToneClasses[tr.barTone || 'lavender'] || barToneClasses.lavender;
          const periodRangeLabel =
            start === end ? periods[start - 1] : `${periods[start - 1]} – ${periods[end - 1]}`;

          return (
            <div
              key={tr.stageName}
              className="grid grid-cols-1 lg:grid-cols-12 items-center hover:bg-outside-stone/35 transition-colors"
            >
              <div className="lg:col-span-4 p-4 space-y-1">
                <div className="font-display font-bold text-xs sm:text-sm text-outside-ink leading-snug">
                  {tr.stageName}
                </div>
                {tr.owner && (
                  <div className="text-[11px] text-outside-muted">
                    Responsable: <span className="font-semibold text-outside-ink">{tr.owner}</span>
                  </div>
                )}
                {Array.isArray(tr.milestones) && tr.milestones.length > 0 && (
                  <ul className="pt-1 space-y-0.5 text-[11px] text-outside-ink/80 list-disc list-inside">
                    {tr.milestones.map((ms) => (
                      <li key={ms}>{ms}</li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="lg:col-span-8 relative px-3 py-3 lg:py-4">
                <div className="relative w-full h-11 rounded-lg bg-outside-canvas border border-outside-border/80 overflow-hidden">
                  <div
                    style={{ gridTemplateColumns: `repeat(${colCount}, minmax(0, 1fr))` }}
                    className="grid w-full h-full pointer-events-none"
                  >
                    {periods.map((p) => (
                      <div key={p} className="border-l border-outside-border/50 h-full" />
                    ))}
                  </div>
                  <div
                    style={{ gridTemplateColumns: `repeat(${colCount}, minmax(0, 1fr))` }}
                    className="absolute inset-0 grid items-center px-1"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedTrack({
                          track: tr,
                          periodRange: periodRangeLabel,
                        })
                      }
                      style={{ gridColumn: `${start} / span ${span}` }}
                      className={`badge-print h-8 rounded-md border px-2.5 text-[11px] font-mono tabular-nums font-bold truncate hover:brightness-95 transition cursor-pointer text-left flex items-center justify-between gap-2 ${toneClass}`}
                      title={`Ver hitos de ${tr.stageName}`}
                    >
                      <span className="truncate">{periodRangeLabel}</span>
                      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-65 shrink-0" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Track Detail Bar */}
      {selectedTrack && (
        <div className="no-print border-t border-outside-border bg-outside-ink text-outside-canvas px-5 py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3 text-xs">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono tabular-nums font-bold text-outside-lime">
                {selectedTrack.periodRange}
              </span>
              <span aria-hidden="true" className="text-white/40">·</span>
              <span className="font-display font-bold text-sm text-white">
                {selectedTrack.track.stageName}
              </span>
              {selectedTrack.track.owner && (
                <>
                  <span aria-hidden="true" className="text-white/40">·</span>
                  <span className="text-outside-lavender">{selectedTrack.track.owner}</span>
                </>
              )}
            </div>
            {Array.isArray(selectedTrack.track.milestones) &&
              selectedTrack.track.milestones.length > 0 && (
                <ul className="list-disc list-inside space-y-0.5 text-white/85">
                  {selectedTrack.track.milestones.map((m) => (
                    <li key={m}>{m}</li>
                  ))}
                </ul>
              )}
          </div>
          <button
            type="button"
            onClick={() => setSelectedTrack(null)}
            className="self-end sm:self-start p-1 rounded text-white/70 hover:text-white cursor-pointer"
            aria-label="Cerrar detalle de hito"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
