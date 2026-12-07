import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BrandMark } from './components/BrandMark';
import { SidebarNav } from './components/SidebarNav';
import { TopBar } from './components/TopBar';
import { DocumentCanvas } from './components/renderers/DocumentCanvas';
import { ContextBuilderView } from './components/workspace/ContextBuilderView';
import { JsonEditorView } from './components/workspace/JsonEditorView';
import { MethodologySpecView } from './components/workspace/MethodologySpecView';
import { DELIVERABLE_CATALOG } from './data/catalog';
import { CLIENT_CONTEXT_PRESETS } from './data/presets';
import { OUTSIDE_STAGES } from './data/stages';
import type {
  ClientContext,
  DeliverablePayload,
  StageId,
  WorkspaceView,
} from './types/outside';

const STORAGE_CONTEXT_KEY = 'outside_crm_client_context_v1';
const STORAGE_DRAFTS_KEY = 'outside_crm_deliverable_drafts_v1';

function clonePayload(payload: DeliverablePayload): DeliverablePayload {
  return JSON.parse(JSON.stringify(payload)) as DeliverablePayload;
}

function loadSavedContext(): ClientContext {
  try {
    const raw = localStorage.getItem(STORAGE_CONTEXT_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ClientContext;
      if (parsed && typeof parsed.client === 'string') return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return { ...CLIENT_CONTEXT_PRESETS.metromuv };
}

function loadSavedDrafts(): Record<string, DeliverablePayload> {
  try {
    const raw = localStorage.getItem(STORAGE_DRAFTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, DeliverablePayload>;
      if (parsed && typeof parsed === 'object') return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return {};
}

export default function App() {
  const [selectedDeliverableId, setSelectedDeliverableId] = useState<string>('benchmark-report');
  const [activeView, setActiveView] = useState<WorkspaceView>('document');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [clientContext, setClientContext] = useState<ClientContext>(() => loadSavedContext());
  const [draftsByDeliverable, setDraftsByDeliverable] = useState<
    Record<string, DeliverablePayload>
  >(() => loadSavedDrafts());

  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CONTEXT_KEY, JSON.stringify(clientContext));
    } catch {
      // ignore storage quota issues
    }
  }, [clientContext]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_DRAFTS_KEY, JSON.stringify(draftsByDeliverable));
    } catch {
      // ignore storage quota issues
    }
  }, [draftsByDeliverable]);

  const spec = DELIVERABLE_CATALOG[selectedDeliverableId] || DELIVERABLE_CATALOG['benchmark-report'];
  const stage =
    OUTSIDE_STAGES.find((s) => s.id === spec.stageId) || OUTSIDE_STAGES[3];
  const selectedStageId: StageId = stage.id;

  const currentData = useMemo<DeliverablePayload>(() => {
    const draft = draftsByDeliverable[spec.id];
    if (draft) return draft;
    const base = clonePayload(spec.defaultPayload);
    if (clientContext.client) {
      base.metadata = {
        ...base.metadata,
        client: clientContext.client,
        horizon: clientContext.horizon || base.metadata?.horizon,
      };
    }
    return base;
  }, [draftsByDeliverable, spec, clientContext.client, clientContext.horizon]);

  const customizedIds = useMemo(
    () => new Set(Object.keys(draftsByDeliverable)),
    [draftsByDeliverable]
  );

  const handleSelectDeliverable = (deliverableId: string) => {
    if (!DELIVERABLE_CATALOG[deliverableId]) return;
    setSelectedDeliverableId(deliverableId);
    setGenerationError(null);
  };

  const handleSaveDraft = (nextPayload: DeliverablePayload) => {
    setDraftsByDeliverable((prev) => ({
      ...prev,
      [spec.id]: nextPayload,
    }));
  };

  const handleResetDeliverable = () => {
    setDraftsByDeliverable((prev) => {
      const next = { ...prev };
      delete next[spec.id];
      return next;
    });
    showToast(`Entregable "${spec.title}" restablecido al ejemplo base.`);
  };

  const handleSyncContextToDocument = () => {
    const next = clonePayload(currentData);
    next.metadata = {
      ...next.metadata,
      client: clientContext.client,
      horizon: clientContext.horizon,
      title: clientContext.client ? `${spec.title}: ${clientContext.client}` : spec.title,
    };
    handleSaveDraft(next);
    setActiveView('document');
    showToast('Metadata del cliente actualizada en el documento.');
  };

  const handleIncludeKpi = (category: string, name: string, formula: string) => {
    const next = clonePayload(currentData);
    if (!Array.isArray(next.kpiTree)) {
      next.kpiTree = [];
    }
    const exists = next.kpiTree.some((k) => k?.kpiName === name);
    if (exists) {
      showToast('Este KPI ya está incluido en la Arquitectura de KPIs.');
      return;
    }
    next.kpiTree.push({
      kpiName: name,
      kpiCategory: category,
      causalRole: 'Comportamiento / Resultado',
      definition: formula,
      baseline: 'Por definir en piloto',
      target: 'Definir umbral Etapa 5',
    });
    handleSaveDraft(next);
    showToast(`KPI "${name}" agregado al Measurement Model.`);
  };

  const handleGenerateWithAi = async () => {
    if (!clientContext.client.trim()) {
      setActiveView('context');
      showToast('Ingresa al menos el nombre del Cliente antes de generar con IA.');
      return;
    }

    setIsGenerating(true);
    setGenerationError(null);

    try {
      const response = await fetch('/api/generate-deliverable', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          spec: {
            id: spec.id,
            title: spec.title,
            version: spec.version,
            purpose: spec.purpose,
            questionAnswered: spec.questionAnswered,
            guidingPrinciple: spec.guidingPrinciple,
            redFlags: spec.redFlags,
            defaultPayload: spec.defaultPayload,
          },
          stage: {
            code: stage.code,
            name: stage.name,
          },
          clientContext,
        }),
      });

      const body = (await response.json()) as { payload?: DeliverablePayload; error?: string };

      if (!response.ok || !body.payload) {
        throw new Error(body.error || 'No se pudo generar el entregable.');
      }

      handleSaveDraft(body.payload);
      setActiveView('document');
      showToast(`Entregable "${spec.title}" generado con IA para ${clientContext.client}.`);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Error inesperado al generar el entregable.';
      setGenerationError(message);
      showToast(message);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleApplyJson = (parsed: DeliverablePayload) => {
    handleSaveDraft(parsed);
    setActiveView('document');
    showToast('Documento actualizado y renderizado correctamente.');
  };

  return (
    <div className="min-h-screen flex flex-col bg-outside-canvas text-outside-ink selection:bg-outside-lavender/45 selection:text-outside-ink">
      {/* Print-Only Header */}
      <div className="print-only-header hidden items-center justify-between border-b border-outside-border pb-3 mb-5">
        <div className="flex items-center gap-3">
          <BrandMark className="w-8 h-8 text-outside-ink" />
          <div>
            <div className="font-display font-extrabold text-sm tracking-tight">OUTSIDE CO.</div>
            <div className="text-[11px] text-outside-muted">
              Non-linear thinkers · Framework V2.2
            </div>
          </div>
        </div>
        <div className="text-right text-xs text-outside-muted">
          <div className="font-semibold text-outside-ink">
            {currentData.metadata?.title || spec.title}
          </div>
          <div>
            {stage.code} · {currentData.metadata?.date || ''}
          </div>
        </div>
      </div>

      <TopBar
        activeView={activeView}
        onSelectView={setActiveView}
        onExportPdf={() => window.print()}
        onOpenMobileMenu={() => setMobileMenuOpen(true)}
      />

      {/* Main Workspace: Sidebar + Content Viewport */}
      <div className="flex-1 max-w-[1440px] w-full mx-auto flex">
        <SidebarNav
          selectedStageId={selectedStageId}
          selectedDeliverableId={spec.id}
          customizedIds={customizedIds}
          clientContext={clientContext}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          onSelectDeliverable={handleSelectDeliverable}
          onNavigateView={setActiveView}
        />

        <main className="flex-1 min-w-0 px-4 sm:px-8 lg:px-10 py-8 sm:py-10">
          {generationError && activeView === 'document' && (
            <div
              role="alert"
              className="no-print mb-6 rounded-xl bg-rose-50 border border-rose-300 px-4 py-3 text-xs sm:text-sm text-rose-900"
            >
              <strong>Error al generar con IA:</strong> {generationError}
            </div>
          )}

          {activeView === 'document' && (
            <DocumentCanvas
              spec={spec}
              stage={stage}
              data={currentData}
              isCustomized={customizedIds.has(spec.id)}
              isGenerating={isGenerating}
              onGenerateWithAi={handleGenerateWithAi}
              onOpenJson={() => setActiveView('json')}
              onReset={handleResetDeliverable}
              onIncludeKpi={handleIncludeKpi}
            />
          )}

          {activeView === 'context' && (
            <ContextBuilderView
              spec={spec}
              stage={stage}
              clientContext={clientContext}
              isGenerating={isGenerating}
              generationError={generationError}
              onChangeContext={setClientContext}
              onSyncContextToDocument={handleSyncContextToDocument}
              onGenerateWithAi={handleGenerateWithAi}
              onNotify={showToast}
            />
          )}

          {activeView === 'json' && (
            <JsonEditorView
              spec={spec}
              stage={stage}
              currentData={currentData}
              onApplyJson={handleApplyJson}
              onReset={handleResetDeliverable}
              onNotify={showToast}
            />
          )}

          {activeView === 'methodology' && (
            <MethodologySpecView spec={spec} stage={stage} />
          )}
        </main>
      </div>

      {/* Footer */}
      <footer className="no-print border-t border-outside-border bg-outside-stone">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <BrandMark className="w-7 h-7 text-outside-ink" />
            <div>
              <div className="font-display font-extrabold text-sm text-outside-ink">OUTSIDE CO.</div>
              <div className="text-xs text-outside-muted">
                Non-linear thinkers · Framework V2.2
              </div>
            </div>
          </div>
          <p className="text-xs text-outside-muted sm:text-right">
            Simpleza · Elegancia · Claridad · Propósito — La sofisticación aumenta hacia adentro; la
            simplicidad hacia afuera.
          </p>
        </div>
      </footer>

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-5 right-5 z-50 max-w-sm rounded-xl bg-outside-ink text-outside-canvas border border-outside-lavender/40 px-4 py-3 shadow-xl text-xs leading-snug"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
