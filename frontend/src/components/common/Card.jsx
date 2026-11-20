import React from 'react';

export default function Card({
  children,
  className = '',
  title,
  subtitle,
  icon: Icon,
  action,
  headerAction,
  footer
}) {
  const rightAction = action || headerAction;

  return (
    <div className={`bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden transition-all duration-200 hover:shadow-sm ${className}`}>
      {(title || subtitle || rightAction || Icon) && (
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            {Icon && (
              <div className="w-8 h-8 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
                <Icon className="w-4 h-4" />
              </div>
            )}
            <div>
              {title && <h3 className="font-bold text-sm lg:text-base text-slate-800 leading-snug">{title}</h3>}
              {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
            </div>
          </div>
          {rightAction && <div className="shrink-0">{rightAction}</div>}
        </div>
      )}
      <div className="p-5">{children}</div>
      {footer && <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 text-xs text-slate-600">{footer}</div>}
    </div>
  );
}