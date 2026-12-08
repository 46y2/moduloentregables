import { useState } from 'react';
import { CheckSquare, ChevronDown, ChevronUp, ShieldCheck, Square } from 'lucide-react';
import type { DeliverableSpec } from '../../types/outside';

interface QualityGateAuditProps {
  spec: DeliverableSpec;
}

export function QualityGateAudit({ spec }: QualityGateAuditProps) {
  const [expanded, setExpanded] = useState(false);
  const [checkedCriteria, setCheckedCriteria] = useState<Record<string, boolean>>({});
  const [checkedRedFlags, setCheckedRedFlags] = useState<Record<string, boolean>>({});

  const toggleCriterion = (item: string) => {
    setCheckedCriteria((prev) => ({ ...prev, [item]: !prev[item] }));
  };

  const toggleRedFlag = (item: string) => {
    setCheckedRedFlags((prev) => ({ ...prev, [item]: !prev[item] }));
  };

  const totalItems = spec.qualityCriteria.length + spec.redFlags.length;
  const completedCount =
    spec.qualityCriteria.filter((c) => checkedCriteria[`${spec.id}-${c}`]).length +
    spec.redFlags.filter((r) => checkedRedFlags[`${spec.id}-${r}`]).length;

  return (
    <section className="no-print rounded-2xl bg-outside-stone/65 border border-outside-border overflow-hidden">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="w-full px-5 py-4 flex flex-wrap items-center justify-between gap-3 text-left hover:bg-outside-stone transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-3">
          <ShieldCheck className="w-4 h-4 text-outside-ink shrink-0" />
          <div>
            <span className="font-display font-bold text-sm text-outside-ink">
              Auditoría Interna de Calidad (Uso interno · No se exporta al PDF)
            </span>
            <span className="block text-xs text-outside-muted">{spec.outputNext}</span>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs text-outside-muted">
          <span className="font-mono tabular-nums font-semibold text-outside-ink">
            {completedCount}/{totalItems} verificados
          </span>
          {expanded ? (
            <ChevronUp className="w-4 h-4 text-outside-ink" />
          ) : (
            <ChevronDown className="w-4 h-4 text-outside-ink" />
          )}
        </div>
      </button>

      {expanded && (
        <div className="px-5 pb-5 pt-2 border-t border-outside-border grid grid-cols-1 md:grid-cols-2 gap-5 text-xs sm:text-sm">
          <div className="rounded-xl bg-white border border-outside-border p-4 space-y-3">
            <div className="font-display font-bold text-outside-ink">
              Criterios de Calidad del Entregable
            </div>
            <ul className="space-y-2">
              {spec.qualityCriteria.map((criterion) => {
                const checked = Boolean(checkedCriteria[`${spec.id}-${criterion}`]);
                return (
                  <li key={criterion}>
                    <button
                      type="button"
                      onClick={() => toggleCriterion(`${spec.id}-${criterion}`)}
                      className="w-full text-left flex items-start gap-2.5 text-outside-ink/90 hover:text-outside-ink cursor-pointer"
                    >
                      {checked ? (
                        <CheckSquare className="w-4 h-4 text-outside-ink shrink-0 mt-0.5" />
                      ) : (
                        <Square className="w-4 h-4 text-outside-muted shrink-0 mt-0.5" />
                      )}
                      <span className={checked ? 'line-through text-outside-muted' : ''}>
                        {criterion}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="rounded-xl bg-outside-alabaster border border-outside-border p-4 space-y-3">
            <div className="font-display font-bold text-outside-ink">
              Red Flags a Auditar Antes de Cerrar
            </div>
            <ul className="space-y-2">
              {spec.redFlags.map((flag) => {
                const checked = Boolean(checkedRedFlags[`${spec.id}-${flag}`]);
                return (
                  <li key={flag}>
                    <button
                      type="button"
                      onClick={() => toggleRedFlag(`${spec.id}-${flag}`)}
                      className="w-full text-left flex items-start gap-2.5 text-outside-ink/90 hover:text-outside-ink cursor-pointer"
                    >
                      {checked ? (
                        <CheckSquare className="w-4 h-4 text-outside-ink shrink-0 mt-0.5" />
                      ) : (
                        <Square className="w-4 h-4 text-outside-muted shrink-0 mt-0.5" />
                      )}
                      <span className={checked ? 'line-through text-outside-muted' : ''}>
                        {flag}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}
