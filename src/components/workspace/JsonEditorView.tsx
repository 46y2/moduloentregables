import { useEffect, useState, type ChangeEvent } from 'react';
import { Check, Copy, Download, RotateCcw, Upload, Wand2 } from 'lucide-react';
import type { DeliverablePayload, DeliverableSpec, OutsideStage } from '../../types/outside';

interface JsonEditorViewProps {
  spec: DeliverableSpec;
  stage: OutsideStage;
  currentData: DeliverablePayload;
  onApplyJson: (next: DeliverablePayload) => void;
  onReset: () => void;
  onNotify: (message: string) => void;
}

export function JsonEditorView({
  spec,
  stage,
  currentData,
  onApplyJson,
  onReset,
  onNotify,
}: JsonEditorViewProps) {
  const [draft, setDraft] = useState(() => JSON.stringify(currentData, null, 2));
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setDraft(JSON.stringify(currentData, null, 2));
    setError(null);
  }, [currentData]);

  const handleFormat = () => {
    try {
      const parsed = JSON.parse(draft);
      setDraft(JSON.stringify(parsed, null, 2));
      setError(null);
      onNotify('JSON formateado correctamente.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sintaxis JSON inválida.');
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(draft);
      setCopied(true);
      onNotify('JSON copiado al portapapeles.');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      onNotify('No se pudo copiar; copia manualmente desde el editor.');
    }
  };

  const handleDownload = () => {
    try {
      const parsed = JSON.parse(draft);
      const blob = new Blob([JSON.stringify(parsed, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${spec.id}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setError(null);
      onNotify(`Descargado ${spec.id}.json`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Corrige el JSON antes de descargar.');
    }
  };

  const handleImportFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      try {
        const parsed = JSON.parse(text);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          throw new Error('El JSON raíz debe ser un objeto válido.');
        }
        setDraft(JSON.stringify(parsed, null, 2));
        setError(null);
        onApplyJson(parsed as DeliverablePayload);
        onNotify(`Archivo "${file.name}" cargado y renderizado.`);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Archivo JSON inválido.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleApply = () => {
    try {
      const parsed = JSON.parse(draft);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        throw new Error('El JSON raíz debe ser un objeto válido.');
      }
      setError(null);
      onApplyJson(parsed as DeliverablePayload);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error de sintaxis JSON.');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-outside-border pb-4">
        <div>
          <span className="text-xs font-semibold text-outside-muted">
            Payload Estructurado · {stage.code} · {spec.title}
          </span>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-outside-ink mt-1">
            Editor JSON en Vivo
          </h1>
          <p className="text-sm text-outside-muted mt-1">
            Edita, pega, importa o descarga el payload JSON del entregable actual y renderízalo en el
            documento.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleFormat}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-white border border-outside-border text-outside-ink hover:bg-outside-stone cursor-pointer"
          >
            <Wand2 className="w-3.5 h-3.5" />
            <span>Formatear</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-white border border-outside-border text-outside-ink hover:bg-outside-stone cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copiado' : 'Copiar'}</span>
          </button>

          <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-white border border-outside-border text-outside-ink hover:bg-outside-stone cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>Importar .json</span>
            <input type="file" accept=".json,application/json" onChange={handleImportFile} className="sr-only" />
          </label>

          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-white border border-outside-border text-outside-ink hover:bg-outside-stone cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Descargar</span>
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl bg-rose-50 border border-rose-300 px-4 py-3 text-xs sm:text-sm text-rose-900"
        >
          <strong>Error de sintaxis JSON:</strong> {error}
        </div>
      )}

      <div className="rounded-2xl bg-outside-ink border border-outside-ink overflow-hidden">
        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          spellCheck={false}
          aria-label="Editor JSON del entregable"
          className="code-scroll w-full h-[520px] bg-[#15121D] text-[#F4F2FA] font-mono text-xs leading-relaxed p-5 focus:outline-none resize-y"
        />

        <div className="px-5 py-3.5 bg-[#1B1726] border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-white/10 text-white hover:bg-white/15 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restablecer ejemplo base</span>
          </button>

          <button
            type="button"
            onClick={handleApply}
            className="px-4 py-2 rounded-lg text-xs font-bold bg-outside-lime text-outside-ink hover:bg-outside-lavender transition-colors cursor-pointer"
          >
            Renderizar Documento
          </button>
        </div>
      </div>
    </div>
  );
}
