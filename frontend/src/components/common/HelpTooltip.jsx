import React, { useState } from 'react';
import { HelpCircle, X } from 'lucide-react';

export default function HelpTooltip({ term, explanation, className = '' }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <span className={`relative inline-flex items-center align-middle ${className}`}>
      <button
        type="button"
        onClick={() => setIsOpen(prev => !prev)}
        onMouseEnter={() => setIsOpen(true)}
        onMouseLeave={() => setIsOpen(false)}
        className="text-slate-400 hover:text-emerald-600 focus:outline-none p-0.5 rounded-full hover:bg-emerald-50 transition-colors ml-1 cursor-pointer"
        aria-label={`What is ${term}?`}
      >
        <HelpCircle className="w-3.5 h-3.5" />
      </button>

      {isOpen && (
        <div
          role="tooltip"
          className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50 w-56 sm:w-64 p-3 bg-slate-900 text-white rounded-xl shadow-xl text-xs leading-relaxed pointer-events-auto"
        >
          <div className="flex justify-between items-start mb-1">
            <span className="font-bold text-emerald-400 text-[11px] uppercase tracking-wider">{term}</span>
            <button
              onClick={() => setIsOpen(false)}
              className="text-slate-400 hover:text-white p-0.5"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
          <p className="text-slate-200 text-[11px]">{explanation}</p>
          <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-slate-900" />
        </div>
      )}
    </span>
  );
}