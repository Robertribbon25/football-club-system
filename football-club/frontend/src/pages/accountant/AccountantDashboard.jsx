import React, { useState, useEffect } from 'react';
import { financeAPI } from '../../utils/api';
import StatCard from '../../components/common/StatCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Badge from '../../components/common/Badge';
import { FiDollarSign, FiTrendingUp, FiTrendingDown, FiPieChart } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { Doughnut, Bar } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title } from 'chart.js';
ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

export default function AccountantDashboard() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([financeAPI.getSummary(), financeAPI.getAll()])
      .then(([s, r]) => { setSummary(s.data.data); setRecent(r.data.data?.slice(0, 8) || []); })
      .catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  const catData = summary?.categoryData || [];
  const incCats = catData.filter(c => c._id.type === 'Income');
  const expCats = catData.filter(c => c._id.type === 'Expense');

  const donutData = {
    labels: expCats.map(c => c._id.category),
    datasets: [{ data: expCats.map(c => c.total), backgroundColor: ['#3b67ff','#f97316','#10b981','#a855f7','#ec4899','#06b6d4','#f59e0b'], borderWidth: 0 }]
  };

  const monthlyData = summary?.monthlyData || [];
  const months = [...new Set(monthlyData.map(d => `${d._id.year}-${String(d._id.month).padStart(2,'0')}`))].sort().slice(-6);
  const barData = {
    labels: months.map(m => { const [y, mo] = m.split('-'); return new Date(y, mo-1).toLocaleDateString('en-US', {month:'short', year:'2-digit'}); }),
    datasets: [
      { label: 'Income', data: months.map(m => { const [y, mo] = m.split('-'); const d = monthlyData.find(x => x._id.year == y && x._id.month == mo && x._id.type === 'Income'); return d?.total || 0; }), backgroundColor: '#3b67ff', borderRadius: 4 },
      { label: 'Expense', data: months.map(m => { const [y, mo] = m.split('-'); const d = monthlyData.find(x => x._id.year == y && x._id.month == mo && x._id.type === 'Expense'); return d?.total || 0; }), backgroundColor: '#f97316', borderRadius: 4 },
    ]
  };
  const chartOpts = { responsive: true, maintainAspectRatio: false, plugins: { legend: { labels: { color: 'rgba(255,255,255,0.6)', font: { size: 12 } } } }, scales: { x: { ticks: { color: 'rgba(255,255,255,0.4)' }, grid: { display: false } }, y: { ticks: { color: 'rgba(255,255,255,0.4)', callback: v => `$${(v/1000).toFixed(0)}k` }, grid: { color: 'rgba(255,255,255,0.05)' } } } };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Financial Dashboard</h1>
        <p className="text-white/40 mt-1">Welcome, {user?.name}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <StatCard label="Total Income" value={`$${((summary?.income || 0)/1000).toFixed(1)}k`} icon={FiTrendingUp} color="green" />
        <StatCard label="Total Expenses" value={`$${((summary?.expenses || 0)/1000).toFixed(1)}k`} icon={FiTrendingDown} color="red" />
        <StatCard label="Net Balance" value={`$${((summary?.balance || 0)/1000).toFixed(1)}k`} icon={FiDollarSign} color={summary?.balance >= 0 ? 'green' : 'red'} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-6">
        <div className="xl:col-span-2 card">
          <h3 className="text-lg font-semibold text-white mb-6">Monthly Overview</h3>
          <div className="h-64"><Bar data={barData} options={chartOpts} /></div>
        </div>
        <div className="card">
          <h3 className="text-lg font-semibold text-white mb-4">Expense Breakdown</h3>
          {expCats.length > 0 ? (
            <>
              <div className="h-48"><Doughnut data={donutData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, cutout: '65%' }} /></div>
              <div className="mt-4 space-y-2">
                {expCats.slice(0, 5).map((c, i) => (
                  <div key={i} className="flex items-center justify-between text-xs">
                    <span className="text-white/60">{c._id.category}</span>
                    <span className="font-medium">${c.total.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </>
          ) : <p className="text-white/40 text-sm text-center py-8">No expense data</p>}
        </div>
      </div>

      <div className="card">
        <h3 className="text-lg font-semibold text-white mb-4">Recent Transactions</h3>
        <div className="table-container">
          <table className="table">
            <thead><tr><th>Description</th><th>Category</th><th>Type</th><th>Amount</th><th>Date</th><th>Status</th></tr></thead>
            <tbody>
              {recent.map(r => (
                <tr key={r._id}>
                  <td className="font-medium max-w-48 truncate">{r.description}</td>
                  <td className="text-white/60">{r.category}</td>
                  <td><Badge label={r.type} /></td>
                  <td className={`font-mono font-bold ${r.type === 'Income' ? 'text-green-400' : 'text-red-400'}`}>
                    {r.type === 'Income' ? '+' : '-'}${r.amount.toLocaleString()}
                  </td>
                  <td className="text-white/40">{new Date(r.date).toLocaleDateString()}</td>
                  <td><Badge label={r.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          {recent.length === 0 && <div className="text-center py-12 text-white/40">No transactions</div>}
        </div>
      </div>
    </div>
  );
}
