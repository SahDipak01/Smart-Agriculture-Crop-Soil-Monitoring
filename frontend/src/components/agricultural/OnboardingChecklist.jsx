import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  CheckCircle2, Circle, ArrowRight, Sparkles, MapPin, 
  Layers, FlaskConical, Wheat, ChevronDown, ChevronUp 
} from 'lucide-react';

export default function OnboardingChecklist({ farmsCount = 0, plotsCount = 0, soilTestsCount = 0, cropsCount = 0 }) {
  const steps = [
    {
      id: 'farm',
      title: 'Register Your Agricultural Farm',
      description: 'Add your land boundaries, village, district, and pin on GPS map',
      isComplete: farmsCount > 0,
      link: '/farmer/farms',
      icon: MapPin,
      buttonText: 'Add Farm'
    },
    {
      id: 'plot',
      title: 'Define Sub-Plots & Soil Texture',
      description: 'Divide farm into manageable plots with survey/khasra numbers',
      isComplete: plotsCount > 0 || farmsCount > 0,
      link: '/farmer/farms',
      icon: Layers,
      buttonText: 'Manage Plots'
    },
    {
      id: 'soil',
      title: 'Enter First Soil Test Card',
      description: 'Input laboratory test values (pH, OC, NPK) to calculate Soil Health Index',
      isComplete: soilTestsCount > 0,
      link: '/farmer/soil-tests',
      icon: FlaskConical,
      buttonText: 'Add Soil Test'
    },
    {
      id: 'crop',
      title: 'Track Active Crop Cycle',
      description: 'Select crop, sowing date, and target yield to track growth stages',
      isComplete: cropsCount > 0,
      link: '/farmer/crops',
      icon: Wheat,
      buttonText: 'Start Crop Cycle'
    }
  ];

  const completedCount = steps.filter(s => s.isComplete).length;
  const allComplete = completedCount === steps.length;
  const progressPercent = Math.round((completedCount / steps.length) * 100);
  const [isCollapsed, setIsCollapsed] = useState(allComplete);

  // If everything is complete, default to minimized state so it doesn't clutter the dashboard
  if (allComplete && isCollapsed) {
    return (
      <div className="bg-emerald-50 border border-emerald-200/80 rounded-2xl p-4 flex items-center justify-between shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shadow-xs">
            ✓
          </div>
          <div>
            <span className="text-xs font-bold text-emerald-950 block">
              Setup Complete: 100% Monitored Farm Operations
            </span>
            <span className="text-[11px] text-emerald-700 block">
              All 4 initial setup steps are active (Farm, Plots, Soil Health Card, Crop Cycle).
            </span>
          </div>
        </div>
        <button
          onClick={() => setIsCollapsed(false)}
          className="text-xs font-bold text-emerald-800 hover:text-emerald-900 bg-white border border-emerald-300 px-3 py-1.5 rounded-xl shadow-2xs flex items-center gap-1.5 cursor-pointer transition-all hover:bg-emerald-50"
        >
          <span>View Steps</span>
          <ChevronDown className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-emerald-200/80 shadow-xs overflow-hidden">
      {/* Header with Progress Bar */}
      <div className="bg-gradient-to-r from-emerald-50 via-teal-50 to-white p-5 border-b border-emerald-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-600 text-white uppercase tracking-wider">
              <Sparkles className="w-3 h-3" /> Getting Started
            </span>
            <span className="text-xs font-bold text-emerald-800">
              {completedCount} of {steps.length} Steps Completed ({progressPercent}%)
            </span>
          </div>
          <h3 className="text-base font-extrabold text-slate-900">
            {completedCount === steps.length 
              ? '🎉 All Core Setup Steps Completed!'
              : 'Complete Your Farm Setup for Precision Advisories'}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Follow this checklist to unlock automated STCR fertilizer dosages and weather-calibrated irrigation advice.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-28 bg-emerald-100/60 rounded-full h-2.5 overflow-hidden">
            <div
              className="bg-emerald-600 h-2.5 rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          {completedCount === steps.length && (
            <button
              onClick={() => setIsCollapsed(true)}
              className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              title="Minimize checklist"
            >
              <ChevronUp className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Step Items */}
      <div className="divide-y divide-slate-100">
        {steps.map((step, index) => {
          const StepIcon = step.icon;
          return (
            <div
              key={step.id}
              className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                step.isComplete ? 'bg-slate-50/50' : 'hover:bg-emerald-50/30'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5 shrink-0">
                  {step.isComplete ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  ) : (
                    <Circle className="w-5 h-5 text-slate-300" />
                  )}
                </div>
                <div>
                  <h4 className={`text-xs sm:text-sm font-bold ${step.isComplete ? 'text-slate-600 line-through' : 'text-slate-900'}`}>
                    {step.title}
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {step.description}
                  </p>
                </div>
              </div>

              {!step.isComplete && (
                <Link to={step.link} className="shrink-0 self-end sm:self-center">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 shadow-2xs transition-colors">
                    <StepIcon className="w-3.5 h-3.5" />
                    {step.buttonText}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}