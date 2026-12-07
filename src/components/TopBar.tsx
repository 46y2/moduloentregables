import { Menu, Printer } from 'lucide-react';
import type { WorkspaceView } from '../types/outside';
import { BrandMark } from './BrandMark';

interface TopBarProps {
  activeView: WorkspaceView;
  onSelectView: (view: WorkspaceView) => void;
  onExportPdf: () => void;
  onOpenMobileMenu: () => void;
}

const NAV_ITEMS: Array<{ id: WorkspaceView; label: string }> = [
  { id: 'document', label: 'Documento' },
  { id: 'context', label: 'Contexto CRM' },
  { id: 'json', label: 'Editor JSON' },
  { id: 'methodology', label: 'Metodología' },
];

export function TopBar({
  activeView,
  onSelectView,
  onExportPdf,
  onOpenMobileMenu,
}: TopBarProps) {
  return (
    <header className="no-print sticky top-0 z-30 bg-outside-canvas/95 backdrop-blur-md border-b border-outside-border">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="lg:hidden p-2 -ml-2 rounded-lg text-outside-ink hover:bg-outside-stone transition-colors cursor-pointer"
            aria-label="Abrir navegación de etapas"
          >
            <Menu className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => onSelectView('document')}
            className="flex items-center gap-2.5 text-outside-ink whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BrandMark className="w-7 h-7" />
            <span className="font-display font-extrabold text-base tracking-tight">OUTSIDE CO.</span>
          </button>
        </div>

        {/* Zone 2: Clean Single-Line Navigation Links */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Vistas del generador">
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'text-outside-ink font-semibold'
                    : 'text-outside-muted hover:text-outside-ink'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[19px] h-[2px] bg-outside-ink"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onExportPdf}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-outside-ink text-outside-canvas hover:bg-outside-ink/90 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-outside-lime" />
            <span>Exportar PDF</span>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Strip */}
      <div className="md:hidden border-t border-outside-border/70 px-4 py-2 flex items-center gap-4 overflow-x-auto">
        {NAV_ITEMS.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectView(item.id)}
              className={`text-xs font-medium whitespace-nowrap shrink-0 pb-1 cursor-pointer ${
                isActive
                  ? 'text-outside-ink font-semibold border-b-2 border-outside-ink'
                  : 'text-outside-muted'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </header>
  );
}
