import { Check, Plus } from 'lucide-react';
import type { PreDesignedKpiCategory } from '../../types/outside';

interface KpiCatalogGridProps {
  catalog: PreDesignedKpiCategory[];
  existingKpiNames: Set<string>;
  onIncludeKpi: (category: string, name: string, formula: string) => void;
}

export function KpiCatalogGrid({
  catalog,
  existingKpiNames,
  onIncludeKpi,
}: KpiCatalogGridProps) {
  if (!Array.isArray(catalog) || catalog.length === 0) {
    return (
      <div className="rounded-xl bg-outside-stone/60 border border-dashed border-outside-border px-4 py-3 text-xs text-outside-muted">
        Pendiente de poblar catálogo de KPIs candidatos para Etapa 5.
      </div>
    );
  }

  const totalKpis = catalog.reduce((acc, c) => acc + (c.kpis?.length || 0), 0);

  return (
    <div className="space-y-4">
      <div className="rounded-xl bg-outside-lavender/20 border border-outside-lavender p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <p className="text-outside-ink leading-relaxed">
          <strong>Puente hacia Etapa 5 (Validación y Aprendizaje):</strong> Estos KPIs pre-diseñados en 5
          categorías permiten instrumentar hipótesis y alimentar la <strong>Learning Library</strong>.
        </p>
        <span className="font-mono tabular-nums font-bold text-outside-ink shrink-0">
          {totalKpis} KPIs disponibles
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {catalog.map((cat) => (
          <article
            key={cat.category}
            className="print-break-inside-avoid rounded-2xl bg-white border border-outside-border p-5 space-y-4"
          >
            <div className="border-b border-outside-border pb-3">
              <h3 className="font-display font-bold text-base text-outside-ink">{cat.category}</h3>
              {cat.description && (
                <p className="text-xs text-outside-muted mt-1">{cat.description}</p>
              )}
            </div>

            <div className="divide-y divide-outside-border/70">
              {(cat.kpis || []).map((kpi) => {
                const isAdded = existingKpiNames.has(kpi.name);
                return (
                  <div
                    key={kpi.id}
                    className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-baseline gap-2">
                        <span className="text-[11px] font-mono tabular-nums font-semibold text-outside-muted">
                          {kpi.id}
                        </span>
                        <span className="font-display font-bold text-xs sm:text-sm text-outside-ink">
                          {kpi.name}
                        </span>
                      </div>
                      <p className="text-[11px] text-outside-muted leading-snug">
                        <span className="font-semibold text-outside-ink">Fórmula:</span> {kpi.formula}
                      </p>
                      {kpi.stage5Candidate && (
                        <div className="text-[10px] font-semibold text-outside-ink/80">
                          Candidato Biblioteca Etapa 5
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onIncludeKpi(cat.category, kpi.name, kpi.formula)}
                      disabled={isAdded}
                      className={`no-print shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                        isAdded
                          ? 'bg-outside-stone text-outside-muted border border-outside-border cursor-default'
                          : 'bg-outside-ink text-outside-canvas hover:bg-outside-ink/90'
                      }`}
                    >
                      {isAdded ? (
                        <>
                          <Check className="w-3 h-3" />
                          <span>Incluido</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3 h-3 text-outside-lime" />
                          <span>Incluir</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
