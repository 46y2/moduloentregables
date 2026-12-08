import { formatKeyLabel, SECTION_DESCRIPTIONS } from '../../data/labels';

const TITLE_KEYS = [
  'name',
  'title',
  'stageName',
  'hypothesisId',
  'principleId',
  'patternId',
  'artifactId',
  'reference',
  'kpiName',
  'decision',
  'wave',
  'momentName',
  'domainName',
  'category',
  'categoryName',
  'learningId',
];

const SECONDARY_META_KEYS = [
  'kpiCategory',
  'causalRole',
  'status',
  'priority',
  'phase',
  'evidenceLevel',
  'segment',
  'artifactType',
  'originType',
  'severity',
  'valueType',
];

function RenderValue({ value }: { value: unknown }) {
  if (value === null || value === undefined) return null;

  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    return (
      <p className="text-xs sm:text-sm text-outside-ink/90 leading-relaxed">{String(value)}</p>
    );
  }

  if (Array.isArray(value)) {
    if (value.length === 0) {
      return (
        <div className="rounded-xl bg-outside-stone/60 border border-dashed border-outside-border px-4 py-3 text-xs text-outside-muted">
          Pendiente de poblar. Puedes completarlo desde Contexto CRM (Generar con IA) o en el Editor JSON.
        </div>
      );
    }

    if (typeof value[0] === 'string' || typeof value[0] === 'number') {
      return (
        <ul className="space-y-1.5 list-disc list-inside text-xs sm:text-sm text-outside-ink/90">
          {value.map((item, idx) => (
            <li key={`${String(item)}-${idx}`}>{String(item)}</li>
          ))}
        </ul>
      );
    }

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {value.map((rawItem, idx) => {
          const obj = (rawItem && typeof rawItem === 'object' ? rawItem : {}) as Record<
            string,
            unknown
          >;
          const entries = Object.entries(obj);
          const idEntry = entries.find(([k]) => k === 'id');
          const titleEntry = entries.find(([k]) => TITLE_KEYS.includes(k)) || entries[0];
          const metaEntry = entries.find(([k]) => SECONDARY_META_KEYS.includes(k));

          return (
            <article
              key={`${String(titleEntry?.[1] || idx)}-${idx}`}
              className="print-break-inside-avoid rounded-xl bg-white border border-outside-border p-4 sm:p-5 space-y-3"
            >
              <div className="space-y-1 pb-2.5 border-b border-outside-border/70">
                {(idEntry || metaEntry) && (
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-semibold text-outside-muted">
                      {metaEntry ? String(metaEntry[1]) : ''}
                    </span>
                    {idEntry && (
                      <span className="font-mono tabular-nums font-bold text-outside-muted">
                        {String(idEntry[1])}
                      </span>
                    )}
                  </div>
                )}
                <h4 className="font-display font-bold text-sm sm:text-base text-outside-ink leading-snug">
                  {String(titleEntry ? titleEntry[1] : `Elemento ${idx + 1}`)}
                </h4>
              </div>

              <div className="space-y-2.5">
                {entries
                  .filter(
                    ([k]) =>
                      k !== titleEntry?.[0] &&
                      k !== metaEntry?.[0] &&
                      k !== idEntry?.[0]
                  )
                  .map(([k, v]) => {
                    if (Array.isArray(v)) {
                      if (v.length > 0 && typeof v[0] === 'object') {
                        return (
                          <div key={k} className="space-y-1.5 pt-1">
                            <div className="text-[11px] font-semibold text-outside-muted">
                              {formatKeyLabel(k)}
                            </div>
                            <RenderValue value={v} />
                          </div>
                        );
                      }
                      return (
                        <div key={k} className="text-xs leading-relaxed">
                          <span className="font-semibold text-outside-ink">
                            {formatKeyLabel(k)}:{' '}
                          </span>
                          <span className="text-outside-ink/85">
                            {v.length > 0 ? v.map(String).join(' · ') : 'Pendiente'}
                          </span>
                        </div>
                      );
                    }

                    if (typeof v === 'object' && v !== null) {
                      return (
                        <div key={k} className="pt-2 border-t border-outside-border/60 space-y-1">
                          <div className="text-[11px] font-semibold text-outside-muted">
                            {formatKeyLabel(k)}
                          </div>
                          <RenderValue value={v} />
                        </div>
                      );
                    }

                    return (
                      <div key={k} className="text-xs leading-relaxed">
                        <span className="font-semibold text-outside-ink">
                          {formatKeyLabel(k)}:{' '}
                        </span>
                        <span className="text-outside-ink/85">{String(v)}</span>
                      </div>
                    );
                  })}
              </div>
            </article>
          );
        })}
      </div>
    );
  }

  if (typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>);
    if (entries.length === 0) return null;

    return (
      <div className="rounded-2xl bg-white border border-outside-border divide-y divide-outside-border overflow-hidden">
        {entries.map(([k, v]) => {
          const isComplex = Array.isArray(v) || (typeof v === 'object' && v !== null);
          return (
            <div key={k} className="p-4 sm:p-5 space-y-2">
              <div className="text-xs font-semibold text-outside-muted">{formatKeyLabel(k)}</div>
              {isComplex ? <RenderValue value={v} /> : <RenderValue value={v} />}
            </div>
          );
        })}
      </div>
    );
  }

  return null;
}

interface SectionHeaderProps {
  sectionKey: string;
  stageCode: string;
  deliverableTitle: string;
}

export function SectionHeader({ sectionKey, stageCode, deliverableTitle }: SectionHeaderProps) {
  const description = SECTION_DESCRIPTIONS[sectionKey];
  return (
    <div className="space-y-1">
      <span className="text-xs font-semibold text-outside-muted">
        {stageCode} · {deliverableTitle}
      </span>
      <h2 className="font-display font-bold text-xl sm:text-2xl text-outside-ink">
        {formatKeyLabel(sectionKey)}
      </h2>
      {description && (
        <p className="text-xs sm:text-sm text-outside-muted max-w-3xl leading-relaxed">
          {description}
        </p>
      )}
    </div>
  );
}

interface GenericSectionRendererProps {
  sectionKey: string;
  stageCode: string;
  deliverableTitle: string;
  value: unknown;
}

export function GenericSectionRenderer({
  sectionKey,
  stageCode,
  deliverableTitle,
  value,
}: GenericSectionRendererProps) {
  return (
    <section className="space-y-4">
      <SectionHeader
        sectionKey={sectionKey}
        stageCode={stageCode}
        deliverableTitle={deliverableTitle}
      />
      <RenderValue value={value} />
    </section>
  );
}
