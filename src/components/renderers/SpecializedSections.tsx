import type { CapabilityDomain } from '../../types/outside';
import { formatKeyLabel } from '../../data/labels';

function EmptySectionNotice({ text = 'Pendiente de poblar.' }: { text?: string }) {
  return (
    <div className="rounded-xl bg-outside-stone/60 border border-dashed border-outside-border px-4 py-3 text-xs text-outside-muted">
      {text}
    </div>
  );
}

function StatusBadge({ label }: { label: string }) {
  const lower = label.toLowerCase();
  let tone = 'bg-outside-stone text-outside-ink border-outside-border';
  if (
    lower.includes('p1') ||
    (lower.includes('validada') && !lower.includes('parcial')) ||
    lower.includes('lista') ||
    lower.includes('alta')
  ) {
    tone = 'bg-outside-lime/70 text-outside-ink border-outside-ink/20';
  } else if (lower.includes('crítica') || lower.includes('p3') || lower.includes('descartar')) {
    tone = 'bg-outside-ink text-outside-canvas border-outside-ink';
  } else if (lower.includes('media') || lower.includes('subutilizada') || lower.includes('parcial')) {
    tone = 'bg-outside-lavender/35 text-outside-ink border-outside-lavender';
  }

  return (
    <span
      className={`badge-print inline-block px-2 py-0.5 rounded-md border text-[11px] font-semibold whitespace-nowrap ${tone}`}
    >
      {label}
    </span>
  );
}

export function CapabilityMatrixCards({ domains }: { domains: CapabilityDomain[] }) {
  if (!Array.isArray(domains) || domains.length === 0) {
    return <EmptySectionNotice text="Pendiente de poblar dominios y capacidades." />;
  }

  return (
    <div className="space-y-5">
      {domains.map((domain, dIdx) => {
        const caps = Array.isArray(domain.capabilities) ? domain.capabilities : [];
        return (
          <div key={`${domain.domainName}-${dIdx}`} className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-outside-border pb-2">
              <h3 className="font-display font-bold text-sm sm:text-base text-outside-ink">
                {domain.domainName}
              </h3>
              <span className="font-mono tabular-nums text-xs font-semibold text-outside-muted">
                Madurez: {Number(domain.readinessScore) || 0}%
              </span>
            </div>

            {caps.length === 0 ? (
              <EmptySectionNotice text={`Pendiente de poblar capacidades en ${domain.domainName}.`} />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {caps.map((cap, cIdx) => (
                  <article
                    key={`${cap.name}-${cIdx}`}
                    className="print-break-inside-avoid rounded-2xl bg-white border border-outside-border p-5 space-y-3.5"
                  >
                    <div className="flex items-start justify-between gap-2 border-b border-outside-border/70 pb-3">
                      <div className="space-y-0.5 min-w-0">
                        <h4 className="font-display font-bold text-sm sm:text-base text-outside-ink leading-snug">
                          {cap.name}
                        </h4>
                        {Boolean(cap.owner) && (
                          <div className="text-[11px] text-outside-muted">
                            Responsable: <strong className="text-outside-ink">{cap.owner}</strong>
                          </div>
                        )}
                      </div>
                      {Boolean(cap.status) && <StatusBadge label={cap.status} />}
                    </div>

                    <div className="space-y-2.5 text-xs leading-relaxed">
                      <div>
                        <span className="font-semibold text-outside-ink">Requerimiento Piloto: </span>
                        <span className="text-outside-ink/85">{cap.pilotRequirement || '—'}</span>
                      </div>
                      <div className="pt-2 border-t border-outside-border/60">
                        <span className="font-semibold text-outside-ink">Requerimiento Escala: </span>
                        <span className="text-outside-ink/85">{cap.scaleRequirement || '—'}</span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function OpportunityCards({ items }: { items: Array<Record<string, unknown>> }) {
  if (!Array.isArray(items) || items.length === 0) {
    return <EmptySectionNotice text="Pendiente de poblar matriz de oportunidades." />;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {items.map((item, idx) => (
        <article
          key={`${String(item.id || idx)}`}
          className="print-break-inside-avoid rounded-2xl bg-white border border-outside-border p-5 flex flex-col justify-between space-y-4"
        >
          <div className="space-y-2.5">
            <div className="flex items-start justify-between gap-2 border-b border-outside-border/70 pb-3">
              <div className="space-y-0.5 min-w-0">
                <div className="text-[11px] font-mono tabular-nums font-bold text-outside-muted">
                  {String(item.id || `OPP-${idx + 1}`)}
                </div>
                <h4 className="font-display font-bold text-sm sm:text-base text-outside-ink leading-snug">
                  {String(item.title || '')}
                </h4>
              </div>
              <StatusBadge label={String(item.priority || 'Pendiente')} />
            </div>

            {Boolean(item.rationale) && (
              <p className="text-xs text-outside-ink/85 leading-relaxed">{String(item.rationale)}</p>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2 pt-3 border-t border-outside-border text-xs">
            <div>
              <div className="text-[11px] text-outside-muted">Impacto</div>
              <div className="font-semibold text-outside-ink">{String(item.impact || '—')}</div>
            </div>
            <div>
              <div className="text-[11px] text-outside-muted">Factibilidad</div>
              <div className="font-semibold text-outside-ink">{String(item.feasibility || '—')}</div>
            </div>
            <div>
              <div className="text-[11px] text-outside-muted">Alineación</div>
              <div className="font-semibold text-outside-ink">{String(item.alignment || '—')}</div>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

export function KpiTreeCards({ items }: { items: Array<Record<string, unknown>> }) {
  if (!Array.isArray(items) || items.length === 0) {
    return <EmptySectionNotice text="Pendiente de definir indicadores en el Measurement Model." />;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {items.map((kpi, idx) => (
        <article
          key={`${String(kpi.kpiName || idx)}`}
          className="print-break-inside-avoid rounded-2xl bg-white border border-outside-border p-5 flex flex-col justify-between space-y-4"
        >
          <div className="space-y-2.5">
            <div className="flex items-start justify-between gap-2 border-b border-outside-border/70 pb-3">
              <div className="space-y-0.5 min-w-0">
                {Boolean(kpi.kpiCategory) && (
                  <div className="text-[11px] font-semibold text-outside-muted">
                    {String(kpi.kpiCategory)}
                  </div>
                )}
                <h4 className="font-display font-bold text-sm sm:text-base text-outside-ink leading-snug">
                  {String(kpi.kpiName || '')}
                </h4>
              </div>
              <StatusBadge label={String(kpi.causalRole || 'Indicador')} />
            </div>

            {Boolean(kpi.definition) && (
              <p className="text-xs text-outside-ink/85 leading-relaxed">{String(kpi.definition)}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 pt-3 border-t border-outside-border text-xs">
            <div>
              <div className="text-[11px] text-outside-muted">Baseline</div>
              <div className="font-mono tabular-nums font-medium text-outside-ink/85 mt-0.5">
                {String(kpi.baseline || '—')}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-outside-muted">Meta</div>
              <div className="font-mono tabular-nums font-bold text-outside-ink mt-0.5">
                {String(kpi.target || '—')}
              </div>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

const CASE_PROFILE_KNOWN_KEYS = new Set([
  'reference',
  'segment',
  'mechanismAndBenefits',
  'appAndDigital',
  'behaviorTarget',
  'transferableLesson',
]);

export function CaseProfilesCards({ items }: { items: Array<Record<string, unknown>> }) {
  if (!Array.isArray(items) || items.length === 0) {
    return <EmptySectionNotice text="Pendiente de cargar referentes en el Benchmark Report." />;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {items.map((row, idx) => {
        const extraEntries = Object.entries(row).filter(([k]) => !CASE_PROFILE_KNOWN_KEYS.has(k));

        return (
          <article
            key={`${String(row.reference || idx)}`}
            className="print-break-inside-avoid rounded-2xl bg-white border border-outside-border p-5 space-y-3"
          >
            <div className="border-b border-outside-border/70 pb-3 space-y-0.5">
              {Boolean(row.segment) && (
                <div className="text-[11px] font-semibold text-outside-muted">
                  {String(row.segment)}
                </div>
              )}
              <h4 className="font-display font-bold text-sm sm:text-base text-outside-ink leading-snug">
                {String(row.reference || `Referente ${idx + 1}`)}
              </h4>
            </div>

            <div className="space-y-2.5 text-xs leading-relaxed">
              {Boolean(row.mechanismAndBenefits) && (
                <div>
                  <span className="font-semibold text-outside-ink">Mecanismo y beneficios: </span>
                  <span className="text-outside-ink/85">{String(row.mechanismAndBenefits)}</span>
                </div>
              )}
              {Boolean(row.appAndDigital) && (
                <div>
                  <span className="font-semibold text-outside-ink">Experiencia digital: </span>
                  <span className="text-outside-ink/85">{String(row.appAndDigital)}</span>
                </div>
              )}
              {Boolean(row.behaviorTarget) && (
                <div>
                  <span className="font-semibold text-outside-ink">Comportamiento objetivo: </span>
                  <span className="text-outside-ink/85">{String(row.behaviorTarget)}</span>
                </div>
              )}
              {Boolean(row.transferableLesson) && (
                <div className="pt-2 border-t border-outside-border/60">
                  <span className="font-semibold text-outside-ink">Aprendizaje transferible: </span>
                  <span className="text-outside-ink/85">{String(row.transferableLesson)}</span>
                </div>
              )}
              {extraEntries.map(([k, v]) => (
                <div key={k}>
                  <span className="font-semibold text-outside-ink">{formatKeyLabel(k)}: </span>
                  <span className="text-outside-ink/85">
                    {Array.isArray(v) ? v.map(String).join(' · ') : String(v)}
                  </span>
                </div>
              ))}
            </div>
          </article>
        );
      })}
    </div>
  );
}

export function ScenariosComparison({ items }: { items: Array<Record<string, unknown>> }) {
  if (!Array.isArray(items) || items.length === 0) {
    return <EmptySectionNotice text="Pendiente de definir escenarios comparables." />;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {items.map((sc, idx) => {
        const isRec = Boolean(sc.isRecommended);
        return (
          <article
            key={`${String(sc.id || idx)}`}
            className={`print-break-inside-avoid rounded-2xl p-5 sm:p-6 border space-y-4 ${
              isRec
                ? 'bg-outside-ink text-outside-canvas border-outside-ink hero-card'
                : 'bg-white text-outside-ink border-outside-border'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1">
                <div
                  className={`text-[11px] font-mono font-bold ${
                    isRec ? 'text-outside-lime' : 'text-outside-muted'
                  }`}
                >
                  {String(sc.id || `ESC-${idx + 1}`)} {isRec ? '· Escenario Recomendado' : ''}
                </div>
                <h4
                  className={`font-display font-bold text-base sm:text-lg leading-snug ${
                    isRec ? 'text-white' : 'text-outside-ink'
                  }`}
                >
                  {String(sc.name || '')}
                </h4>
              </div>
            </div>

            <div
              className={`grid grid-cols-2 gap-3 pt-3 border-t text-xs ${
                isRec ? 'border-white/15' : 'border-outside-border'
              }`}
            >
              <div>
                <div className={isRec ? 'text-outside-lavender font-semibold' : 'text-outside-muted font-semibold'}>
                  Impacto esperado
                </div>
                <div className="mt-0.5 font-medium">{String(sc.impact || '—')}</div>
              </div>
              <div>
                <div className={isRec ? 'text-outside-lavender font-semibold' : 'text-outside-muted font-semibold'}>
                  Esfuerzo requerido
                </div>
                <div className="mt-0.5 font-medium">{String(sc.effort || '—')}</div>
              </div>
            </div>

            {Boolean(sc.tradeOffs) && (
              <div
                className={`pt-3 border-t text-xs leading-relaxed ${
                  isRec ? 'border-white/15 text-white/85' : 'border-outside-border text-outside-ink/85'
                }`}
              >
                <span className="font-semibold">Trade-offs: </span>
                {String(sc.tradeOffs)}
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}

export function ActorsExchangeGrid({ items }: { items: Array<Record<string, unknown>> }) {
  if (!Array.isArray(items) || items.length === 0) {
    return <EmptySectionNotice text="Pendiente de poblar actores del ecosistema." />;
  }

  return (
    <div className="space-y-4">
      {items.map((actor, idx) => {
        const delivers = Array.isArray(actor.delivers) ? actor.delivers.map(String) : [];
        const receives = Array.isArray(actor.receives) ? actor.receives.map(String) : [];
        return (
          <article
            key={`${String(actor.name || idx)}`}
            className="print-break-inside-avoid rounded-2xl bg-white border border-outside-border p-5 sm:p-6 space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-outside-border pb-3">
              <div>
                <h4 className="font-display font-bold text-base sm:text-lg text-outside-ink">
                  {String(actor.name || `Actor ${idx + 1}`)}
                </h4>
                {Boolean(actor.role) && <p className="text-xs text-outside-muted">{String(actor.role)}</p>}
              </div>
              {Boolean(actor.keyBehaviorRequired) && (
                <div className="text-xs text-outside-ink bg-outside-stone px-3 py-1.5 rounded-lg max-w-md">
                  <span className="font-semibold">Comportamiento clave: </span>
                  {String(actor.keyBehaviorRequired)}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs sm:text-sm">
              <div className="space-y-2">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-outside-muted">
                  Entrega al sistema →
                </div>
                <ul className="space-y-1.5 list-disc list-inside text-outside-ink/90">
                  {delivers.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2 md:border-l md:border-outside-border md:pl-5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-outside-muted">
                  ← Recibe del sistema
                </div>
                <ul className="space-y-1.5 list-disc list-inside text-outside-ink/90">
                  {receives.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

export function JourneyStagesFlow({ items }: { items: Array<Record<string, unknown>> }) {
  if (!Array.isArray(items) || items.length === 0) {
    return <EmptySectionNotice text="Pendiente de mapear etapas del Experience Blueprint." />;
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {items.map((st, idx) => (
        <article
          key={`${String(st.stageId || idx)}`}
          className="print-break-inside-avoid rounded-2xl bg-white border border-outside-border overflow-hidden flex flex-col"
        >
          <div className="px-5 py-3.5 bg-outside-stone border-b border-outside-border flex items-center justify-between gap-2">
            <div className="flex items-baseline gap-2.5">
              <span className="font-mono tabular-nums text-xs font-bold text-outside-muted">
                {String(st.stageId || `0${idx + 1}`)}
              </span>
              <h4 className="font-display font-bold text-sm sm:text-base text-outside-ink">
                {String(st.stageName || '')}
              </h4>
            </div>
            {Boolean(st.phase) && <StatusBadge label={String(st.phase)} />}
          </div>

          <div className="p-5 space-y-3 text-xs flex-1">
            <div>
              <span className="font-semibold text-outside-ink">Objetivo del usuario: </span>
              <span className="text-outside-ink/85">{String(st.userGoal || '—')}</span>
            </div>
            <div>
              <span className="font-semibold text-outside-ink">Comportamiento esperado: </span>
              <span className="text-outside-ink/85">{String(st.targetBehavior || '—')}</span>
            </div>
            <div>
              <span className="font-semibold text-outside-ink">Puntos de contacto: </span>
              <span className="text-outside-ink/85">{String(st.touchpoints || '—')}</span>
            </div>
            <div>
              <span className="font-semibold text-outside-ink">Valor entregado: </span>
              <span className="text-outside-ink/85">{String(st.valueDelivered || '—')}</span>
            </div>
          </div>

          <div className="px-5 py-3.5 bg-outside-canvas border-t border-outside-border space-y-1.5 text-xs">
            <div className="text-[11px] font-semibold text-outside-muted">Backstage y Señal</div>
            <div>
              <span className="font-semibold text-outside-ink">Trigger: </span>
              <span className="text-outside-ink/85">{String(st.backstageTrigger || '—')}</span>
            </div>
            <div>
              <span className="font-semibold text-outside-ink">Señal capturada: </span>
              <span className="text-outside-ink/85">{String(st.signalCaptured || '—')}</span>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

export function BehavioralContrast({ data }: { data: Record<string, unknown> }) {
  const driving = Array.isArray(data.valueDrivingBehaviors)
    ? (data.valueDrivingBehaviors as Array<Record<string, unknown>>)
    : [];
  const limiting = Array.isArray(data.valueLimitingBehaviors)
    ? (data.valueLimitingBehaviors as Array<Record<string, unknown>>)
    : [];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="print-break-inside-avoid rounded-2xl bg-white border border-outside-border p-5 space-y-3">
        <div className="border-b border-outside-border pb-2.5 flex items-center justify-between">
          <h4 className="font-display font-bold text-sm sm:text-base text-outside-ink">
            Comportamientos Impulsores de Valor
          </h4>
          <StatusBadge label="Impulsa" />
        </div>
        {driving.length === 0 ? (
          <EmptySectionNotice />
        ) : (
          <div className="divide-y divide-outside-border/70">
            {driving.map((item, idx) => (
              <div key={idx} className="py-3 first:pt-0 last:pb-0 space-y-1 text-xs">
                <div className="font-semibold text-outside-ink">{String(item.behavior || '')}</div>
                <div className="text-outside-muted">
                  <strong>Segmento:</strong> {String(item.segment || '—')}
                </div>
                <div className="text-outside-ink/85">
                  <strong>Señal observable:</strong> {String(item.signal || '—')}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="print-break-inside-avoid rounded-2xl bg-white border border-outside-border p-5 space-y-3">
        <div className="border-b border-outside-border pb-2.5 flex items-center justify-between">
          <h4 className="font-display font-bold text-sm sm:text-base text-outside-ink">
            Comportamientos Limitantes
          </h4>
          <StatusBadge label="Limita" />
        </div>
        {limiting.length === 0 ? (
          <EmptySectionNotice />
        ) : (
          <div className="divide-y divide-outside-border/70">
            {limiting.map((item, idx) => (
              <div key={idx} className="py-3 first:pt-0 last:pb-0 space-y-1 text-xs">
                <div className="font-semibold text-outside-ink">{String(item.behavior || '')}</div>
                <div className="text-outside-muted">
                  <strong>Segmento:</strong> {String(item.segment || '—')}
                </div>
                <div className="text-outside-ink/85">
                  <strong>Señal observable:</strong> {String(item.signal || '—')}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
