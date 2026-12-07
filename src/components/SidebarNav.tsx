import { Check, ChevronRight, X } from 'lucide-react';
import { OUTSIDE_STAGES } from '../data/stages';
import { getDeliverablesForStage } from '../data/catalog';
import type { ClientContext, StageId, WorkspaceView } from '../types/outside';

interface SidebarNavProps {
  selectedStageId: StageId;
  selectedDeliverableId: string;
  customizedIds: Set<string>;
  clientContext: ClientContext;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onSelectDeliverable: (deliverableId: string) => void;
  onNavigateView: (view: WorkspaceView) => void;
}

export function SidebarNav({
  selectedStageId,
  selectedDeliverableId,
  customizedIds,
  clientContext,
  mobileOpen,
  onCloseMobile,
  onSelectDeliverable,
  onNavigateView,
}: SidebarNavProps) {
  const sidebarBody = (
    <div className="flex flex-col h-full bg-outside-canvas border-r border-outside-border">
      {/* Active Client Context Summary */}
      <div className="p-5 border-b border-outside-border space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold tracking-wider text-outside-muted">
            Proyecto activo
          </span>
          <button
            type="button"
            onClick={() => {
              onNavigateView('context');
              onCloseMobile();
            }}
            className="text-xs font-semibold text-outside-ink underline underline-offset-4 hover:text-outside-muted transition-colors cursor-pointer"
          >
            Editar
          </button>
        </div>
        <div className="font-display font-bold text-sm text-outside-ink leading-snug line-clamp-2">
          {clientContext.client || 'Proyecto sin nombre'}
        </div>
        <div className="text-xs text-outside-muted truncate">
          {clientContext.horizon || 'Sin horizonte definido'}
        </div>
      </div>

      {/* Framework V2.2 Stages & Deliverables */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {OUTSIDE_STAGES.map((stage) => {
          const deliverables = getDeliverablesForStage(stage.id);
          const isStageActive = stage.id === selectedStageId;
          return (
            <div key={stage.id} className="space-y-1.5">
              <div className="px-2 flex items-baseline justify-between gap-2">
                <span
                  className={`text-[11px] font-bold tracking-wide ${
                    isStageActive ? 'text-outside-ink' : 'text-outside-muted'
                  }`}
                >
                  {stage.code} · {stage.name}
                </span>
                <span className="text-[11px] font-mono tabular-nums text-outside-muted">
                  {deliverables.length}
                </span>
              </div>

              <div className="space-y-0.5">
                {deliverables.map((deliv) => {
                  const isActive = deliv.id === selectedDeliverableId;
                  const isCustomized = customizedIds.has(deliv.id);
                  return (
                    <button
                      key={deliv.id}
                      type="button"
                      onClick={() => {
                        onSelectDeliverable(deliv.id);
                        onCloseMobile();
                      }}
                      className={`w-full text-left px-2.5 py-2 rounded-lg text-xs transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                        isActive
                          ? 'bg-outside-ink text-outside-canvas font-semibold'
                          : 'text-outside-ink/85 hover:bg-outside-stone'
                      }`}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <span
                          className={`font-mono text-[11px] tabular-nums shrink-0 ${
                            isActive ? 'text-outside-lime' : 'text-outside-muted'
                          }`}
                        >
                          {deliv.code}
                        </span>
                        <span className="truncate">{deliv.title}</span>
                      </span>
                      <span className="shrink-0 flex items-center gap-1">
                        {isCustomized && (
                          <Check
                            className={`w-3.5 h-3.5 ${
                              isActive ? 'text-outside-lime' : 'text-outside-ink'
                            }`}
                            aria-label="Entregable editado o generado"
                          />
                        )}
                        {isActive && <ChevronRight className="w-3.5 h-3.5 text-outside-lavender" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer note inside sidebar */}
      <div className="p-4 border-t border-outside-border text-[11px] text-outside-muted">
        Framework Outside V2.2 · 16 entregables
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="no-print hidden lg:block w-72 shrink-0 sticky top-16 h-[calc(100vh-4rem)]">
        {sidebarBody}
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      {mobileOpen && (
        <div className="no-print lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-outside-ink/50 backdrop-blur-[2px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-80 max-w-[85vw] h-full bg-outside-canvas shadow-xl z-10 flex flex-col">
            <div className="flex items-center justify-between px-4 py-3 border-b border-outside-border">
              <span className="font-display font-bold text-sm text-outside-ink">
                Etapas y Entregables
              </span>
              <button
                type="button"
                onClick={onCloseMobile}
                className="p-1.5 rounded-lg text-outside-muted hover:text-outside-ink hover:bg-outside-stone cursor-pointer"
                aria-label="Cerrar menú"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-hidden">{sidebarBody}</div>
          </aside>
        </div>
      )}
    </>
  );
}
