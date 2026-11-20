import React from 'react';

export default function LoadingSpinner({ message = 'Loading records...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 gap-3">
      <div className="relative w-10 h-10">
        <div className="w-10 h-10 rounded-full border-3 border-emerald-100"></div>
        <div className="w-10 h-10 rounded-full border-3 border-emerald-600 border-t-transparent animate-spin absolute top-0 left-0"></div>
      </div>
      <p className="text-xs font-semibold text-slate-500">{message}</p>
    </div>
  );
}
