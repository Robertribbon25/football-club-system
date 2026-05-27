import React, { useState, useEffect } from 'react';
import { usersAPI, matchesAPI } from '../../utils/api';
import StatCard from '../../components/common/StatCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { FiUsers, FiUser, FiDollarSign, FiCalendar, FiActivity, FiTarget } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler } from 'chart.js';
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [matches, setMatches] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, matchRes] = await Promise.all([
          usersAPI.getDashboardStats(),
          matchesAPI.getAll({ status: 'Scheduled' }),
        ]);
        setStats(statsRes.data.data);
        setMatches(matchRes.data.data?.slice(0, 5) || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <LoadingSpinner text="Loading dashboard..." />;

  const chartData = {
    labels: ['Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    datasets: [
      { label: 'Income', data: [120000, 145000, 135000, 190000, 160000], borderColor: '#3b67ff', backgroundColor: 'rgba(59,103,255,0.1)', fill: true, tension: 0.4 },
      { label: 'Expenses', data: [95000, 102000, 98000, 110000, 115000], borderColor: '#f97316', backgroundColor: 'rgba(249,115,22,0.1)', fill: true, tension: 0.4 },
    ]
  };
  const chartOptions = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { labels: { color: 'rgba(255,255,255,0.6)', font: { size: 12 } } } },
    scales: {
      x: { ticks: { color: 'rgba(255,255,255,0.4)' }, grid: { color: 'rgba(255,255,255,0.05)' } },
      y: { ticks: { color: 'rgba(255,255,255,0.4)', callback: v => `$${(v/1000).toFixed(0)}k` }, grid: { color: 'rgba(255,255,255,0.05)' } }
    }
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Welcome back, <span className="text-primary-400">{user?.name?.split(' ')[0]}</span> 👋</h1>
        <p className="text-white/40 mt-1">Here's what's happening at FC United today</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 mb-8">
        <StatCard label="Total Players" value={stats?.totalPlayers} icon={FiUser} color="primary" />
        <StatCard label="Active Players" value={stats?.activePlayers} icon={FiActivity} color="green" />
        <StatCard label="Injured Players" value={stats?.injuredPlayers} icon={FiActivity} color="red" />
        <StatCard label="Coaching Staff" value={stats?.totalCoaches} icon={FiUsers} color="cyan" />
        <StatCard label="Upcoming Matches" value={stats?.upcomingMatches} icon={FiCalendar} color="orange" />
        <StatCard label="Revenue Balance" value={`$${((stats?.balance || 0) / 1000).toFixed(0)}k`} icon={FiDollarSign} color="purple" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Chart */}
        <div className="xl:col-span-2 card">
          <h3 className="text-lg font-semibold text-white mb-6">Financial Overview</h3>
          <div className="h-64">
            <Line data={chartData} options={chartOptions} />
          </div>
        </div>

        {/* Upcoming Matches */}
        <div className="card">
          <h3 className="text-lg font-semibold text-white mb-4">Upcoming Fixtures</h3>
          {matches.length === 0 ? (
            <p className="text-white/40 text-sm text-center py-8">No upcoming matches</p>
          ) : (
            <div className="space-y-3">
              {matches.map(match => (
                <div key={match._id} className="bg-white/5 rounded-xl p-4 border border-white/10">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-primary-400 font-medium">{match.competition}</span>
                    <span className="text-xs text-white/40">{new Date(match.date).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-white">{match.homeTeam}</span>
                    <span className="text-white/30 text-xs">VS</span>
                    <span className="text-sm font-medium text-white">{match.awayTeam}</span>
                  </div>
                  <p className="text-xs text-white/30 mt-1 text-center">{match.venue}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Results */}
      {stats?.recentMatches?.length > 0 && (
        <div className="card mt-6">
          <h3 className="text-lg font-semibold text-white mb-4">Recent Results</h3>
          <div className="table-container">
            <table className="table">
              <thead><tr><th>Opponents</th><th>Competition</th><th>Result</th><th>Score</th><th>Venue</th><th>Date</th></tr></thead>
              <tbody>
                {stats.recentMatches.map(m => {
                  const won = m.homeScore > m.awayScore;
                  const drew = m.homeScore === m.awayScore;
                  return (
                    <tr key={m._id}>
                      <td className="font-medium">{m.isHome ? m.awayTeam : m.homeTeam}</td>
                      <td><span className="text-primary-400">{m.competition}</span></td>
                      <td><span className={`font-bold ${won ? 'text-green-400' : drew ? 'text-yellow-400' : 'text-red-400'}`}>{won ? 'WIN' : drew ? 'DRAW' : 'LOSS'}</span></td>
                      <td className="font-mono">{m.homeScore} - {m.awayScore}</td>
                      <td className="text-white/40">{m.venue}</td>
                      <td className="text-white/40">{new Date(m.date).toLocaleDateString()}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
