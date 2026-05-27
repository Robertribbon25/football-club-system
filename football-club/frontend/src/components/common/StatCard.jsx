import React from 'react';

export default function StatCard({ label, value, icon: Icon, color = 'primary', change, sub }) {
  const colors = {
    primary: { bg: 'bg-primary-500/10', icon: 'text-primary-400', border: 'border-primary-500/20' },
    green: { bg: 'bg-green-500/10', icon: 'text-green-400', border: 'border-green-500/20' },
    orange: { bg: 'bg-orange-500/10', icon: 'text-orange-400', border: 'border-orange-500/20' },
    purple: { bg: 'bg-purple-500/10', icon: 'text-purple-400', border: 'border-purple-500/20' },
    red: { bg: 'bg-red-500/10', icon: 'text-red-400', border: 'border-red-500/20' },
    cyan: { bg: 'bg-cyan-500/10', icon: 'text-cyan-400', border: 'border-cyan-500/20' },
  };
  const c = colors[color] || colors.primary;
  return (
    <div className={`card border ${c.border} hover:bg-white/8 transition-all`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-white/40 text-sm font-medium mb-1">{label}</p>
          <p className="text-3xl font-bold text-white">{value ?? '—'}</p>
          {sub && <p className="text-white/40 text-xs mt-1">{sub}</p>}
          {change !== undefined && (
            <p className={`text-xs mt-1 ${change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {change >= 0 ? '↑' : '↓'} {Math.abs(change)}% from last month
            </p>
          )}
        </div>
        <div className={`w-12 h-12 rounded-xl ${c.bg} flex items-center justify-center`}>
          <Icon size={22} className={c.icon} />
        </div>
      </div>
    </div>
  );
}
