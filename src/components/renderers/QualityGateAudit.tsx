import { useState } from 'react';
import { CheckSquare, Square } from 'lucide-react';
import type { DeliverableSpec } from '../../types/outside';

interface QualityGateAuditProps {
  spec: DeliverableSpec;
}

export function QualityGateAudit({ spec }: QualityGateAuditProps) {
  const [checkedCriteria, setCheckedCriteria] = useState<Record<string, boolean>>({});
  const [checkedRedFlags, setCheckedRedFlags] = useState<Record<string, boolean>>({});

  const toggleCriterion = (item: string) => {
    setCheckedCriteria((prev) => ({ ...prev, [item]: !prev[item] }));
  };

  const toggleRedFlag = (item: string) => {
    setCheckedRedFlags((prev) => ({ ...prev, [item]: !prev[item] }));
  };

  return (
    <section className="print-break-inside-avoid rounded-2xl bg-outside-stone border border-outside-border p-6 sm:p-8 space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-outside-border pb-4">
        <div>
          <span className="text-xs font-semibold text-outside-muted">
            Control de Calidad Framework Outside V2.2
          </span>
          <h3 className="font-display font-bold text-lg text-outside-ink mt-0.5">
            Criterios de Calidad, Red Flags y Validación de Salida
          </h3>
        </div>
        <div className="text-xs font-semibold text-outside-ink">{spec.outputNext}</div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs sm:text-sm">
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
    </section>
  );
}
