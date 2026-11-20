import React from 'react';
import { Droplets, CheckCircle2, Circle } from 'lucide-react';

const STANDARD_STAGES = [
  'LAND_PREP',
  'SOWING',
  'GERMINATION',
  'VEGETATIVE',
  'FLOWERING',
  'FRUIT_GRAIN_FORMATION',
  'MATURITY',
  'HARVESTED'
];

export default function CropStageTimeline({ currentStage, cropStages = [] }) {
  const currentIndex = STANDARD_STAGES.indexOf(currentStage);

  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h4 className="text-sm font-bold text-slate-800">Crop Phenological Stage Timeline</h4>
          <p className="text-xs text-slate-500">Track physiological progress from sowing to harvest maturity</p>
        </div>
        <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
          Current: {currentStage?.replace(/_/g, ' ')}
        </span>
      </div>

      <div className="overflow-x-auto pb-2">
        <div className="flex items-center min-w-[650px] relative">
          {/* Background Connecting Bar */}
          <div className="absolute top-4 left-6 right-6 h-1 bg-slate-200 z-0" />
          <div
            className="absolute top-4 left-6 h-1 bg-emerald-600 z-0 transition-all duration-300"
            style={{
              width: `${Math.max(0, (currentIndex / (STANDARD_STAGES.length - 1)) * 100)}%`
            }}
          />

          {STANDARD_STAGES.map((stage, idx) => {
            const isCompleted = idx < currentIndex;
            const isCurrent = idx === currentIndex;
            const stageConfig = cropStages.find((s) => s.stageName === stage);
            const isCriticalWater = stageConfig?.isCriticalWaterStage;

            return (
              <div key={stage} className="flex-1 flex flex-col items-center relative z-10 text-center px-1">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition-transform ${
                    isCurrent
                      ? 'bg-emerald-600 text-white ring-4 ring-emerald-100 scale-110 shadow-md'
                      : isCompleted
                      ? 'bg-emerald-500 text-white'
                      : 'bg-white border-2 border-slate-300 text-slate-400'
                  }`}
                >
                  {isCompleted ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : isCurrent ? (
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-30"></span>
                  ) : null}
                  {!isCompleted && <span>{idx + 1}</span>}
                </div>

                <p
                  className={`mt-2 text-[11px] font-bold leading-tight ${
                    isCurrent ? 'text-emerald-700' : isCompleted ? 'text-slate-700' : 'text-slate-400'
                  }`}
                >
                  {stage.replace(/_/g, ' ')}
                </p>

                {isCriticalWater && (
                  <span className="mt-1 inline-flex items-center gap-0.5 text-[9px] font-bold text-sky-700 bg-sky-50 px-1.5 py-0.5 rounded border border-sky-200">
                    <Droplets className="w-2.5 h-2.5" /> Critical Water
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
