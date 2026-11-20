import React from 'react';

export default function Badge({ children, variant = 'slate', size = 'sm', className = '' }) {
  const variantMap = {
    slate: 'bg-slate-100 text-slate-700 border-slate-200',
    neutral: 'bg-slate-100 text-slate-700 border-slate-200',
    emerald: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    green: 'bg-green-50 text-green-800 border-green-200',
    success: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    blue: 'bg-blue-50 text-blue-800 border-blue-200',
    info: 'bg-sky-50 text-sky-800 border-sky-200',
    primary: 'bg-emerald-100 text-emerald-900 border-emerald-300',
    amber: 'bg-amber-50 text-amber-800 border-amber-200',
    warning: 'bg-amber-50 text-amber-800 border-amber-200',
    rose: 'bg-rose-50 text-rose-800 border-rose-200',
    danger: 'bg-rose-50 text-rose-800 border-rose-200',
    purple: 'bg-purple-50 text-purple-800 border-purple-200'
  };

  const sizeMap = {
    xs: 'text-[10px] px-2 py-0.5',
    sm: 'text-xs px-2.5 py-0.5',
    md: 'text-xs lg:text-sm px-3 py-1'
  };

  return (
    <span
      className={`inline-flex items-center font-bold rounded-full border ${variantMap[variant] || variantMap.slate} ${sizeMap[size] || sizeMap.sm} ${className}`}
    >
      {children}
    </span>
  );
}