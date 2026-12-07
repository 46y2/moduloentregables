import { Check, Copy, Plus, RefreshCw, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { buildAiPrompt } from '../../data/catalog';
import { CLIENT_CONTEXT_PRESETS, createBlankClientContext } from '../../data/presets';
import type { ClientContext, DeliverableSpec, OutsideStage } from '../../types/outside';

interface ContextBuilderViewProps {
  spec: DeliverableSpec;
  stage: OutsideStage;
  clientContext: ClientContext;
  isGenerating: boolean;
  generationError: string | null;
  onChangeContext: (next: ClientContext) => void;
  onSyncContextToDocument: () => void;
  onGenerateWithAi: () => void;
  onNotify: (message: string) => void;
}

export function ContextBuilderView({
  spec,
  stage,
  clientContext,
  isGenerating,
  generationError,
  onChangeContext,
  onSyncContextToDocument,
  onGenerateWithAi,
  onNotify,
}: ContextBuilderViewProps) {
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const promptText = buildAiPrompt(spec, clientContext);

  const handleField = (field: keyof ClientContext, value: string) => {
    onChangeContext({
      ...clientContext,
      [field]: value,
    });
  };

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(promptText);
      setCopiedPrompt(true);
      onNotify('Prompt + Schema JSON copiado al portapapeles.');
      setTimeout(() => setCopiedPrompt(false), 2000);
    } catch {
      onNotify('No se pudo copiar automáticamente; selecciona el texto manualmente.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-outside-border pb-4">
        <div>
          <span className="text-xs font-semibold text-outside-muted">
            Payload CRM · {stage.code} · {spec.title}
          </span>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-outside-ink mt-1">
            Contexto del Cliente y Generación IA
          </h1>
          <p className="text-sm text-outside-muted mt-1">
            Define los antecedentes del proyecto para generar el entregable automáticamente con Gemini o
            exportar el prompt estructurado.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              onChangeContext({ ...CLIENT_CONTEXT_PRESETS.metromuv });
              onNotify('Preset MetroMUV cargado.');
            }}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-outside-border text-outside-ink hover:bg-outside-stone transition-colors cursor-pointer"
          >
            Preset MetroMUV
          </button>
          <button
            type="button"
            onClick={() => {
              onChangeContext({ ...CLIENT_CONTEXT_PRESETS.cduc });
              onNotify('Preset CDUC cargado.');
            }}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-outside-border text-outside-ink hover:bg-outside-stone transition-colors cursor-pointer"
          >
            Preset CDUC
          </button>
          <button
            type="button"
            onClick={() => {
              onChangeContext(createBlankClientContext());
              onNotify('Formulario limpiado para nuevo cliente.');
            }}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-outside-stone border border-outside-border text-outside-ink hover:bg-outside-alabaster transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Nuevo cliente</span>
          </button>
        </div>
      </div>

      {generationError && (
        <div
          role="alert"
          className="rounded-xl bg-rose-50 border border-rose-300 px-4 py-3 text-xs sm:text-sm text-rose-900"
        >
          <strong className="font-semibold">Error al generar con IA:</strong> {generationError}
        </div>
      )}

      {/* CRM Context Form */}
      <div className="rounded-2xl bg-white border border-outside-border p-5 sm:p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="ctx-client" className="block text-xs font-semibold text-outside-ink">
              Cliente / Organización
            </label>
            <input
              id="ctx-client"
              type="text"
              value={clientContext.client}
              onChange={(e) => handleField('client', e.target.value)}
              placeholder="Ej. MetroMUV (Metro Emisora de Medios de Pago S.A.)"
              className="w-full rounded-lg bg-outside-canvas border border-outside-border px-3 py-2.5 text-sm text-outside-ink focus:outline-none focus:border-outside-ink"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="ctx-industry" className="block text-xs font-semibold text-outside-ink">
              Industria / Entorno Competitivo
            </label>
            <input
              id="ctx-industry"
              type="text"
              value={clientContext.industry}
              onChange={(e) => handleField('industry', e.target.value)}
              placeholder="Ej. Medios de Pago Prepago & Movilidad Urbana"
              className="w-full rounded-lg bg-outside-canvas border border-outside-border px-3 py-2.5 text-sm text-outside-ink focus:outline-none focus:border-outside-ink"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="ctx-horizon" className="block text-xs font-semibold text-outside-ink">
              Horizonte / Alcance
            </label>
            <input
              id="ctx-horizon"
              type="text"
              value={clientContext.horizon}
              onChange={(e) => handleField('horizon', e.target.value)}
              placeholder="Ej. Q1–Q2 (Piloto 8 semanas)"
              className="w-full rounded-lg bg-outside-canvas border border-outside-border px-3 py-2.5 text-sm text-outside-ink focus:outline-none focus:border-outside-ink"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="ctx-sponsor" className="block text-xs font-semibold text-outside-ink">
              Mandante / Patrocinador
            </label>
            <input
              id="ctx-sponsor"
              type="text"
              value={clientContext.sponsor}
              onChange={(e) => handleField('sponsor', e.target.value)}
              placeholder="Ej. Gerencia Comercial & Producto"
              className="w-full rounded-lg bg-outside-canvas border border-outside-border px-3 py-2.5 text-sm text-outside-ink focus:outline-none focus:border-outside-ink"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="ctx-challenge" className="block text-xs font-semibold text-outside-ink">
            Solicitud / Desafío y Contexto de Negocio
          </label>
          <textarea
            id="ctx-challenge"
            rows={3}
            value={clientContext.challenge}
            onChange={(e) => handleField('challenge', e.target.value)}
            placeholder="Describe el mandato inicial, la brecha actual y el objetivo estratégico..."
            className="w-full rounded-lg bg-outside-canvas border border-outside-border px-3 py-2.5 text-sm text-outside-ink leading-relaxed focus:outline-none focus:border-outside-ink"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="ctx-environment" className="block text-xs font-semibold text-outside-ink">
            Activos, Datos, Competidores y Restricciones Conocidas
          </label>
          <textarea
            id="ctx-environment"
            rows={3}
            value={clientContext.environment}
            onChange={(e) => handleField('environment', e.target.value)}
            placeholder="Lista activos existentes, referentes directos/análogos y restricciones operativas..."
            className="w-full rounded-lg bg-outside-canvas border border-outside-border px-3 py-2.5 text-sm text-outside-ink leading-relaxed focus:outline-none focus:border-outside-ink"
          />
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-outside-border">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onGenerateWithAi}
              disabled={isGenerating || !clientContext.client.trim()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold bg-outside-ink text-outside-lime hover:bg-outside-ink/90 disabled:opacity-60 transition-colors cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>
                {isGenerating
                  ? `Generando ${spec.title}...`
                  : `Generar "${spec.title}" con IA`}
              </span>
            </button>

            <button
              type="button"
              onClick={onSyncContextToDocument}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold bg-outside-stone text-outside-ink border border-outside-border hover:bg-outside-alabaster transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Solo actualizar metadata</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopyPrompt}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold text-outside-ink hover:bg-outside-stone border border-outside-border transition-colors cursor-pointer"
          >
            {copiedPrompt ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedPrompt ? 'Prompt copiado' : 'Copiar Prompt + Schema JSON'}</span>
          </button>
        </div>
      </div>

      {/* Prompt Preview */}
      <div className="rounded-2xl bg-outside-ink text-outside-canvas p-5 space-y-3 border border-outside-ink">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-display font-bold text-outside-lavender">
            Vista previa del Prompt Estructurado ({stage.code} · {spec.title})
          </span>
          <span className="font-mono text-[11px] text-white/60">
            Formato: JSON estricto Framework Outside V2.2
          </span>
        </div>
        <pre className="code-scroll max-h-80 overflow-y-auto text-[11px] font-mono text-white/85 whitespace-pre-wrap leading-relaxed">
          {promptText}
        </pre>
      </div>
    </div>
  );
}
