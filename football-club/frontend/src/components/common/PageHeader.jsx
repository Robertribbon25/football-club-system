import React from 'react';
export default function PageHeader({ title, subtitle, action }) {
  return (
    <div className="flex items-start justify-between mb-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-1">{title}</h1>
        {subtitle && <p className="text-white/40">{subtitle}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}
