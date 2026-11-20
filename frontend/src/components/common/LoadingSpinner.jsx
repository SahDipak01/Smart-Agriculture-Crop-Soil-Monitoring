import React from 'react';

export default function LoadingSpinner({ message, text, size = 'md' }) {
  const displayMsg = text || message || 'Loading records...';

  const sizeClasses = {
    sm: 'w-6 h-6 border-2',
    md: 'w-10 h-10 border-3',
    lg: 'w-14 h-14 border-4'
  };

  return (
    <div className="flex flex-col items-center justify-center py-12 gap-3">
      <div className={`relative ${sizeClasses[size] || sizeClasses.md} rounded-full border-emerald-100`}>
        <div className={`w-full h-full rounded-full border-emerald-600 border-t-transparent animate-spin absolute top-0 left-0 ${sizeClasses[size] || sizeClasses.md}`}></div>
      </div>
      <p className="text-xs font-semibold text-slate-500 tracking-wide">{displayMsg}</p>
    </div>
  );
}