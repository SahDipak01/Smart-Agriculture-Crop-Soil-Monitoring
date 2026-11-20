export const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return 'N/A';
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
};

export const formatDateTime = (dateString) => {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return 'N/A';
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

export const formatNumber = (num, decimals = 1) => {
  if (num === null || num === undefined || isNaN(num)) return '0';
  return Number(num).toLocaleString('en-IN', {
    maximumFractionDigits: decimals,
    minimumFractionDigits: decimals > 0 && num % 1 !== 0 ? decimals : 0
  });
};

export const getHealthScoreColor = (score) => {
  if (score >= 80) return { bg: 'bg-emerald-50 text-emerald-700 border-emerald-200', fill: '#10b981', text: 'Optimal' };
  if (score >= 60) return { bg: 'bg-green-50 text-green-700 border-green-200', fill: '#22c55e', text: 'Good' };
  if (score >= 45) return { bg: 'bg-amber-50 text-amber-700 border-amber-200', fill: '#f59e0b', text: 'Moderate' };
  return { bg: 'bg-rose-50 text-rose-700 border-rose-200', fill: '#ef4444', text: 'Deficient' };
};

export const getPriorityBadge = (priority) => {
  switch (priority) {
    case 'URGENT':
      return 'bg-rose-100 text-rose-800 border-rose-200 font-semibold';
    case 'HIGH':
      return 'bg-amber-100 text-amber-800 border-amber-200 font-semibold';
    case 'MEDIUM':
      return 'bg-blue-100 text-blue-800 border-blue-200';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
};
