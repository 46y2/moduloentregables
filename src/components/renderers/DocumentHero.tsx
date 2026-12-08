import { Code2, RotateCcw, Sparkles } from 'lucide-react';
import type { DeliverableMetadata, DeliverableSpec, OutsideStage } from '../../types/outside';

interface DocumentHeroProps {
  spec: DeliverableSpec;
  stage: OutsideStage;
  metadata: DeliverableMetadata;
  isCustomized: boolean;
  isGenerating: boolean;
  onGenerateWithAi: () => void;
  onOpenJson: () => void;
  onReset: () => void;
}

export function DocumentHero({
  spec,
  stage,
  metadata,
  isCustomized,
  isGenerating,
  onGenerateWithAi,
  onOpenJson,
  onReset,
}: DocumentHeroProps) {
  return (
    <section className="space-y-4">
      {/* Workspace Action Bar (No-Print) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-outside-border">
        <div className="flex flex-wrap items-center gap-2 text-xs text-outside-muted">
          <span className="font-semibold text-outside-ink">{stage.code}</span>
          <span aria-hidden="true">/</span>
          <span>{stage.name}</span>
          <span aria-hidden="true">/</span>
          <span className="font-mono tabular-nums">{spec.code}</span>
          {isCustomized && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-outside-ink font-medium">Borrador personalizado</span>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onGenerateWithAi}
            disabled={isGenerating}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold bg-outside-lime text-outside-ink border border-outside-ink/20 hover:bg-outside-lime/80 disabled:opacity-60 transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isGenerating ? 'Generando con IA...' : 'Generar este entregable con IA'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenJson}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-white text-outside-ink border border-outside-border hover:bg-outside-stone transition-colors cursor-pointer"
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>Editar JSON</span>
          </button>

          {isCustomized && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-outside-muted hover:text-outside-ink hover:bg-outside-stone transition-colors cursor-pointer"
              title="Restablecer ejemplo base"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restablecer</span>
            </button>
          )}
        </div>
      </div>

      {/* Editorial Document Hero */}
      <div className="hero-card outside-grid-bg rounded-2xl bg-outside-ink text-outside-canvas p-6 sm:p-10 border border-outside-ink print-break-inside-avoid">
        <div className="flex flex-wrap items-center gap-2 text-xs text-outside-lavender mb-4">
          <span className="font-semibold tracking-wide">
            {metadata.frameworkStage || `${stage.code} · ${stage.name}`}
          </span>
          <span aria-hidden="true" className="text-white/40">·</span>
          <span>{metadata.deliverable || `${spec.title} ${spec.version}`}</span>
          {metadata.horizon && (
            <>
              <span aria-hidden="true" className="text-white/40">·</span>
              <span className="text-outside-lime">{metadata.horizon}</span>
            </>
          )}
        </div>

        <h1 className="font-display font-extrabold text-2xl sm:text-4xl leading-[1.14] text-white max-w-4xl text-balance">
          {metadata.title || spec.title}
        </h1>

        {metadata.subtitle && (
          <p className="mt-3 text-sm sm:text-base text-white/80 leading-relaxed max-w-3xl">
            {metadata.subtitle}
          </p>
        )}

        <div className="mt-6 pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-4 text-xs text-white/75">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-1.5">
            {metadata.client && (
              <div>
                <span className="text-outside-lavender font-semibold">Cliente:</span> {metadata.client}
              </div>
            )}
            {metadata.date && (
              <div>
                <span className="text-outside-lavender font-semibold">Fecha:</span> {metadata.date}
              </div>
            )}
            <div>
              <span className="text-outside-lavender font-semibold">Firma:</span>{' '}
              {metadata.owner || 'OUTSIDE CO.'}
            </div>
          </div>
          <div className="text-outside-lime font-medium max-w-md">{spec.guidingPrinciple}</div>
        </div>
      </div>

      {/* Deliverable Executive Introduction (Part of the Delivered Document) */}
      <div className="print-break-inside-avoid rounded-2xl bg-outside-stone/70 border border-outside-border p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-5">
        <div className="md:col-span-5 space-y-1.5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-outside-muted">
            Pregunta clave de este entregable
          </div>
          <p className="font-display font-bold text-sm sm:text-base text-outside-ink leading-snug">
            {spec.questionAnswered}
          </p>
        </div>

        <div className="md:col-span-7 md:border-l md:border-outside-border md:pl-6 space-y-1.5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-outside-muted">
            Propósito y alcance
          </div>
          <p className="text-xs sm:text-sm text-outside-ink/85 leading-relaxed">{spec.purpose}</p>
        </div>
      </div>
    </section>
  );
}
