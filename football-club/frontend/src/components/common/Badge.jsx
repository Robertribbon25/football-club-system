import React from 'react';
const configs = {
  Active: 'bg-green-500/20 text-green-400 border-green-500/30',
  Inactive: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
  Injured: 'bg-red-500/20 text-red-400 border-red-500/30',
  Suspended: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  Loan: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  Scheduled: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  Completed: 'bg-green-500/20 text-green-400 border-green-500/30',
  Live: 'bg-red-500/20 text-red-400 border-red-500/30',
  Postponed: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  Cancelled: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
  Income: 'bg-green-500/20 text-green-400 border-green-500/30',
  Expense: 'bg-red-500/20 text-red-400 border-red-500/30',
  Present: 'bg-green-500/20 text-green-400 border-green-500/30',
  Absent: 'bg-red-500/20 text-red-400 border-red-500/30',
  Late: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  Excused: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
};
export default function Badge({ label }) {
  const cls = configs[label] || 'bg-white/10 text-white/60 border-white/20';
  return <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${cls}`}>{label}</span>;
}
