import type { DeliverableSpec, OutsideStage } from '../../types/outside';

interface MethodologySpecViewProps {
  spec: DeliverableSpec;
  stage: OutsideStage;
}

export function MethodologySpecView({ spec, stage }: MethodologySpecViewProps) {
  return (
    <div className="space-y-6">
      <div className="border-b border-outside-border pb-4">
        <div className="text-xs font-semibold text-outside-muted">
          {stage.code} · {stage.name} · Código {spec.code} · {spec.version}
        </div>
        <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-outside-ink mt-1">
          Ficha Metodológica: {spec.title}
        </h1>
        <p className="text-sm text-outside-muted mt-1">{spec.purpose}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl bg-white border border-outside-border p-5 space-y-2">
          <div className="text-xs font-semibold text-outside-muted">Pregunta que responde</div>
          <p className="text-sm font-medium text-outside-ink leading-relaxed">
            {spec.questionAnswered}
          </p>
        </div>

        <div className="rounded-xl bg-outside-ink text-outside-canvas p-5 space-y-2">
          <div className="text-xs font-semibold text-outside-lime">Principio rector</div>
          <p className="text-sm text-white/90 leading-relaxed">{spec.guidingPrinciple}</p>
        </div>
      </div>

      <div className="rounded-xl bg-white border border-outside-border p-5 sm:p-6 space-y-3">
        <h2 className="font-display font-bold text-lg text-outside-ink">
          Proceso de Construcción Estándar
        </h2>
        <ol className="space-y-2 list-decimal list-inside text-sm text-outside-ink/90">
          {spec.processSteps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl bg-white border border-outside-border p-5 space-y-3">
          <h3 className="font-display font-bold text-base text-outside-ink">Criterios de Calidad</h3>
          <ul className="space-y-2 list-disc list-inside text-xs sm:text-sm text-outside-ink/85">
            {spec.qualityCriteria.map((criterion) => (
              <li key={criterion}>{criterion}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl bg-outside-alabaster border border-outside-border p-5 space-y-3">
          <h3 className="font-display font-bold text-base text-outside-ink">Red Flags a Evitar</h3>
          <ul className="space-y-2 list-disc list-inside text-xs sm:text-sm text-outside-ink/85">
            {spec.redFlags.map((flag) => (
              <li key={flag}>{flag}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="rounded-xl bg-outside-stone border border-outside-border p-5 space-y-2 text-xs sm:text-sm">
        <div className="font-semibold text-outside-ink">
          Pregunta de Validación de {stage.code}:{' '}
          <span className="font-normal text-outside-muted">{stage.validationQuestion}</span>
        </div>
        <div className="font-semibold text-outside-ink">
          Salida / Siguiente Paso:{' '}
          <span className="font-normal text-outside-muted">{spec.outputNext}</span>
        </div>
        <div className="font-semibold text-outside-ink">
          Principios de la Etapa:{' '}
          <span className="font-normal text-outside-muted">{stage.principles.join(' · ')}</span>
        </div>
      </div>
    </div>
  );
}
