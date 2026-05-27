import React, { useState, useEffect } from 'react';
import { playersAPI, matchesAPI, attendanceAPI, performanceAPI } from '../../utils/api';
import StatCard from '../../components/common/StatCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Badge from '../../components/common/Badge';
import { FiTarget, FiActivity, FiClipboard, FiStar } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { Radar } from 'react-chartjs-2';
import { Chart as ChartJS, RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend } from 'chart.js';
ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

export default function PlayerDashboard() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [performances, setPerformances] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      playersAPI.getMyProfile(),
      matchesAPI.getAll({ upcoming: 'true' }),
      attendanceAPI.getAll({ player: user?._id }),
    ]).then(([prof, m, att]) => {
      const playerData = prof.data.data;
      setProfile(playerData.player);
      setPerformances(playerData.performances || []);
      setAttendance(att.data.data || []);
      setMatches(m.data.data || []);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [user]);

  if (loading) return <LoadingSpinner />;

  const stats = profile?.stats || {};
  const totalAttendance = attendance.length;
  const presentCount = attendance.filter(a => a.status === 'Present').length;
  const attendanceRate = totalAttendance > 0 ? Math.round((presentCount / totalAttendance) * 100) : 0;
  const avgRating = performances.length > 0 ? (performances.reduce((s, p) => s + p.rating, 0) / performances.length).toFixed(1) : 'N/A';

  const radarData = {
    labels: ['Goals', 'Assists', 'Passes', 'Tackles', 'Minutes', 'Matches'],
    datasets: [{
      label: 'Performance',
      data: [
        Math.min((stats.goals || 0) * 5, 100),
        Math.min((stats.assists || 0) * 5, 100),
        Math.min((stats.matchesPlayed || 0) * 4, 100),
        100,
        Math.min((stats.minutesPlayed || 0) / 20, 100),
        Math.min((stats.matchesPlayed || 0) * 4, 100),
      ],
      backgroundColor: 'rgba(59,103,255,0.15)',
      borderColor: '#3b67ff',
      borderWidth: 2,
      pointBackgroundColor: '#3b67ff',
    }]
  };

  const positionColors = { Goalkeeper: 'text-yellow-400', Defender: 'text-blue-400', Midfielder: 'text-green-400', Forward: 'text-red-400', Winger: 'text-orange-400' };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">My Dashboard</h1>
        <p className="text-white/40 mt-1">Your personal performance overview</p>
      </div>

      {profile && (
        <div className="card mb-6 bg-gradient-to-r from-primary-600/20 to-primary-800/10 border-primary-500/20">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-primary-500/30 flex items-center justify-center text-3xl font-display font-bold text-white">
              {profile.jerseyNumber || user?.name?.charAt(0)}
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-white">{user?.name}</h2>
              <div className="flex items-center gap-3 mt-1">
                <span className={`font-medium ${positionColors[profile.position] || 'text-white/40'}`}>{profile.position}</span>
                <span className="text-white/20">·</span>
                <Badge label={profile.status} />
                {profile.nationality && <span className="text-white/40 text-sm">{profile.nationality}</span>}
              </div>
            </div>
            <div className="flex gap-4 text-center">
              {profile.jerseyNumber && <div><div className="text-2xl font-bold text-primary-400">#{profile.jerseyNumber}</div><div className="text-xs text-white/40">Jersey</div></div>}
              {profile.height > 0 && <div><div className="text-2xl font-bold text-white">{profile.height}</div><div className="text-xs text-white/40">Height cm</div></div>}
              {profile.weight > 0 && <div><div className="text-2xl font-bold text-white">{profile.weight}</div><div className="text-xs text-white/40">Weight kg</div></div>}
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        <StatCard label="Goals" value={stats.goals || 0} icon={FiTarget} color="primary" />
        <StatCard label="Assists" value={stats.assists || 0} icon={FiActivity} color="green" />
        <StatCard label="Matches" value={stats.matchesPlayed || 0} icon={FiClipboard} color="orange" />
        <StatCard label="Avg Rating" value={avgRating} icon={FiStar} color="purple" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Performance Radar */}
        <div className="card">
          <h3 className="text-lg font-semibold text-white mb-4">Performance Radar</h3>
          <div className="h-56">
            <Radar data={radarData} options={{ responsive: true, maintainAspectRatio: false, scales: { r: { ticks: { display: false }, grid: { color: 'rgba(255,255,255,0.05)' }, angleLines: { color: 'rgba(255,255,255,0.05)' }, pointLabels: { color: 'rgba(255,255,255,0.5)', font: { size: 11 } } } }, plugins: { legend: { display: false } } }} />
          </div>
        </div>

        {/* Upcoming Matches */}
        <div className="card">
          <h3 className="text-lg font-semibold text-white mb-4">Upcoming Fixtures</h3>
          {matches.length === 0 ? <p className="text-white/40 text-sm text-center py-8">No upcoming matches</p> : (
            <div className="space-y-3">
              {matches.slice(0, 4).map(m => (
                <div key={m._id} className="bg-white/5 rounded-xl p-3 border border-white/5">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-medium text-white">{m.homeTeam} vs {m.awayTeam}</div>
                    <span className="text-xs text-primary-400">{m.competition}</span>
                  </div>
                  <div className="text-xs text-white/40 mt-1">{new Date(m.date).toLocaleDateString()} · {m.venue}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Attendance */}
        <div className="card">
          <h3 className="text-lg font-semibold text-white mb-2">Attendance</h3>
          <div className="text-center py-4">
            <div className={`text-5xl font-bold ${attendanceRate >= 80 ? 'text-green-400' : attendanceRate >= 60 ? 'text-yellow-400' : 'text-red-400'}`}>{attendanceRate}%</div>
            <div className="text-white/40 text-sm mt-1">{presentCount} / {totalAttendance} sessions</div>
          </div>
          <div className="space-y-2 mt-4">
            {attendance.slice(0, 5).map(a => (
              <div key={a._id} className="flex items-center justify-between text-sm">
                <span className="text-white/60 truncate mr-2">{a.session?.title}</span>
                <Badge label={a.status} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Performances */}
      {performances.length > 0 && (
        <div className="card mt-6">
          <h3 className="text-lg font-semibold text-white mb-4">Recent Performances</h3>
          <div className="table-container">
            <table className="table">
              <thead><tr><th>Date</th><th>Type</th><th>Rating</th><th>Goals</th><th>Assists</th><th>Minutes</th><th>Notes</th></tr></thead>
              <tbody>
                {performances.map(p => (
                  <tr key={p._id}>
                    <td>{new Date(p.date).toLocaleDateString()}</td>
                    <td><span className={`text-xs font-medium ${p.type === 'Match' ? 'text-primary-400' : 'text-green-400'}`}>{p.type}</span></td>
                    <td>
                      <div className="flex items-center gap-1">
                        <FiStar size={12} className={p.rating >= 7 ? 'text-yellow-400' : 'text-white/30'} />
                        <span className="font-bold">{p.rating}/10</span>
                      </div>
                    </td>
                    <td>{p.metrics?.goals}</td>
                    <td>{p.metrics?.assists}</td>
                    <td>{p.metrics?.minutesPlayed}'</td>
                    <td className="text-white/40 text-xs">{p.notes || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
