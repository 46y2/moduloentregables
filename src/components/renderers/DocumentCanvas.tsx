import type {
  CapabilityDomain,
  DeliverablePayload,
  DeliverableSpec,
  LaunchTimelineData,
  LegacyMilestone,
  OutsideStage,
  PositioningMapData,
  PreDesignedKpiCategory,
} from '../../types/outside';
import { formatKeyLabel } from '../../data/labels';
import { DocumentHero } from './DocumentHero';
import { PositioningMap } from './PositioningMap';
import { CapabilityRadar } from './CapabilityRadar';
import { LaunchTimelineGantt } from './LaunchTimelineGantt';
import { KpiCatalogGrid } from './KpiCatalogGrid';
import { GenericSectionRenderer } from './GenericSectionRenderer';
import { QualityGateAudit } from './QualityGateAudit';

interface DocumentCanvasProps {
  spec: DeliverableSpec;
  stage: OutsideStage;
  data: DeliverablePayload;
  isCustomized: boolean;
  isGenerating: boolean;
  onGenerateWithAi: () => void;
  onOpenJson: () => void;
  onReset: () => void;
  onIncludeKpi: (category: string, name: string, formula: string) => void;
}

export function DocumentCanvas({
  spec,
  stage,
  data,
  isCustomized,
  isGenerating,
  onGenerateWithAi,
  onOpenJson,
  onReset,
  onIncludeKpi,
}: DocumentCanvasProps) {
  const meta = data.metadata || {};
  const contentEntries = Object.entries(data).filter(
    ([key]) => key !== 'metadata' && key !== 'deliverableType'
  );

  const existingKpiNames = new Set(
    Array.isArray(data.kpiTree)
      ? data.kpiTree
          .map((item) => (typeof item?.kpiName === 'string' ? item.kpiName : ''))
          .filter(Boolean)
      : []
  );

  return (
    <div className="space-y-10">
      <DocumentHero
        spec={spec}
        stage={stage}
        metadata={meta}
        isCustomized={isCustomized}
        isGenerating={isGenerating}
        onGenerateWithAi={onGenerateWithAi}
        onOpenJson={onOpenJson}
        onReset={onReset}
      />

      {contentEntries.map(([key, value]) => {
        if (key === 'positioningMap' && value && typeof value === 'object') {
          return <PositioningMap key={key} data={value as PositioningMapData} />;
        }

        if (key === 'preDesignedKpiLibrary' && Array.isArray(value)) {
          return (
            <section key={key} className="space-y-4">
              <div>
                <span className="text-xs font-semibold text-outside-muted">
                  {stage.code} · {spec.title}
                </span>
                <h2 className="font-display font-bold text-xl sm:text-2xl text-outside-ink mt-0.5">
                  {formatKeyLabel(key)}
                </h2>
              </div>
              <KpiCatalogGrid
                catalog={value as PreDesignedKpiCategory[]}
                existingKpiNames={existingKpiNames}
                onIncludeKpi={onIncludeKpi}
              />
            </section>
          );
        }

        if (key === 'launchTimeline' && value) {
          return (
            <section key={key} className="space-y-4">
              <div>
                <span className="text-xs font-semibold text-outside-muted">
                  {stage.code} · {spec.title}
                </span>
                <h2 className="font-display font-bold text-xl sm:text-2xl text-outside-ink mt-0.5">
                  {formatKeyLabel(key)}
                </h2>
              </div>
              <LaunchTimelineGantt data={value as LaunchTimelineData | LegacyMilestone[]} />
            </section>
          );
        }

        if (key === 'capabilityDomains' && Array.isArray(value)) {
          return (
            <div key={key} className="space-y-6">
              <GenericSectionRenderer
                sectionKey={key}
                stageCode={stage.code}
                deliverableTitle={spec.title}
                value={value}
              />
              <CapabilityRadar domains={value as CapabilityDomain[]} />
            </div>
          );
        }

        return (
          <GenericSectionRenderer
            key={key}
            sectionKey={key}
            stageCode={stage.code}
            deliverableTitle={spec.title}
            value={value}
          />
        );
      })}

      <QualityGateAudit spec={spec} />
    </div>
  );
}
