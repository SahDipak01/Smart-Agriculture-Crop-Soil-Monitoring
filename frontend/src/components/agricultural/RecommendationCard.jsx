import React from 'react';
import Badge from '../common/Badge';
import Button from '../common/Button';
import { getPriorityBadge } from '../../utils/formatters';
import { Lightbulb, CheckCircle2, BookOpen, ArrowRight } from 'lucide-react';

export default function RecommendationCard({ recommendation, onApply, onDismiss }) {
  if (!recommendation) return null;

  return (
    <div
      className={`rounded-2xl border p-5 transition-all shadow-xs ${
        recommendation.isApplied
          ? 'bg-slate-50 border-slate-200 opacity-80'
          : recommendation.priority === 'URGENT'
          ? 'bg-white border-rose-200 hover:border-rose-300'
          : 'bg-white border-slate-200 hover:border-emerald-300'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span
            className={`text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${getPriorityBadge(
              recommendation.priority
            )}`}
          >
            {recommendation.priority}
          </span>
          <Badge variant="slate" size="xs">
            {recommendation.category?.replace(/_/g, ' ')}
          </Badge>
          {recommendation.isApplied && (
            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
              <CheckCircle2 className="w-3 h-3" /> Closed-Loop Applied
            </span>
          )}
        </div>

        <span className="text-[10px] text-slate-400 font-medium whitespace-nowrap">
          Confidence: {recommendation.confidenceScore}%
        </span>
      </div>

      <h4 className="mt-2.5 text-sm font-bold text-slate-900 leading-snug">
        {recommendation.title}
      </h4>

      <p className="mt-1 text-xs text-slate-600 leading-relaxed">
        {recommendation.reason}
      </p>

      {/* Supporting Data Block */}
      {recommendation.supportingData?.keyParam && (
        <div className="mt-3 p-2.5 bg-slate-50 rounded-xl border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between text-[11px] gap-2">
          <div>
            <span className="text-slate-400 font-semibold">{recommendation.supportingData.keyParam}: </span>
            <span className="font-bold text-slate-800">{recommendation.supportingData.measuredValue}</span>
          </div>
          <div className="text-slate-500 font-medium">
            Benchmark: <span className="text-emerald-700 font-bold">{recommendation.supportingData.targetBenchmark}</span>
          </div>
        </div>
      )}

      {/* Suggested Action & Dosage */}
      <div className="mt-3.5 space-y-1.5 border-t border-slate-100 pt-3">
        <div className="text-xs text-slate-800 font-semibold flex items-start gap-1.5">
          <ArrowRight className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <span>{recommendation.suggestedAction}</span>
        </div>

        {recommendation.dosageOrQuantity && (
          <p className="text-xs font-bold text-emerald-800 pl-5.5">
            Dosage: {recommendation.dosageOrQuantity}
          </p>
        )}
      </div>

      {/* Footer: Citation & Action Buttons */}
      <div className="mt-4 pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-1.5 text-[10px] text-slate-400 truncate max-w-md">
          <BookOpen className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{recommendation.scientificReference}</span>
        </div>

        {!recommendation.isApplied && (
          <div className="flex items-center gap-2 self-end sm:self-auto">
            {onDismiss && (
              <Button size="sm" variant="ghost" onClick={() => onDismiss(recommendation._id)}>
                Dismiss
              </Button>
            )}
            {onApply && (
              <Button size="sm" variant="primary" onClick={() => onApply(recommendation._id)}>
                Mark as Applied
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
