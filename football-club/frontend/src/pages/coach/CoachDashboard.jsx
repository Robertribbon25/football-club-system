import React, { useState, useEffect } from 'react';
import { playersAPI, matchesAPI, attendanceAPI } from '../../utils/api';
import StatCard from '../../components/common/StatCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { FiUser, FiActivity, FiClipboard, FiTarget } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';

export default function CoachDashboard() {
  const { user } = useAuth();
  const [players, setPlayers] = useState([]);
  const [matches, setMatches] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([playersAPI.getAll(), matchesAPI.getAll({ upcoming: 'true' }), attendanceAPI.getSummary()])
      .then(([p, m, a]) => {
        setPlayers(p.data.data || []);
        setMatches(m.data.data || []);
        setAttendance(a.data.data || []);
      }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  const active = players.filter(p => p.status === 'Active').length;
  const injured = players.filter(p => p.status === 'Injured').length;
  const avgAttendance = attendance.length > 0 ? Math.round(attendance.reduce((s, a) => s + a.rate, 0) / attendance.length) : 0;

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Coach Dashboard</h1>
        <p className="text-white/40 mt-1">Welcome back, {user?.name}</p>
      </div>
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total Players" value={players.length} icon={FiUser} color="primary" />
        <StatCard label="Active" value={active} icon={FiActivity} color="green" />
        <StatCard label="Injured" value={injured} icon={FiActivity} color="red" />
        <StatCard label="Avg Attendance" value={`${avgAttendance}%`} icon={FiClipboard} color="orange" />
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold text-white mb-4">Upcoming Fixtures</h3>
          {matches.length === 0 ? <p className="text-white/40 text-sm py-6 text-center">No upcoming matches</p> : (
            <div className="space-y-3">
              {matches.slice(0, 4).map(m => (
                <div key={m._id} className="flex items-center justify-between bg-white/5 rounded-xl p-4 border border-white/5">
                  <div>
                    <div className="font-medium text-white">{m.homeTeam} vs {m.awayTeam}</div>
                    <div className="text-xs text-white/40 mt-1">{m.venue} · {new Date(m.date).toLocaleDateString()}</div>
                  </div>
                  <span className="text-xs text-primary-400 font-medium">{m.competition}</span>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="card">
          <h3 className="text-lg font-semibold text-white mb-4">Player Attendance</h3>
          <div className="space-y-3">
            {attendance.slice(0, 6).map(a => (
              <div key={a.player._id} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-primary-500/20 flex items-center justify-center text-primary-400 text-sm font-bold">{a.player.name?.charAt(0)}</div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate text-white">{a.player.name}</div>
                  <div className="bg-white/10 rounded-full h-1.5 mt-1">
                    <div className={`h-1.5 rounded-full transition-all ${a.rate >= 80 ? 'bg-green-400' : a.rate >= 60 ? 'bg-yellow-400' : 'bg-red-400'}`} style={{ width: `${a.rate}%` }} />
                  </div>
                </div>
                <span className={`text-sm font-bold ${a.rate >= 80 ? 'text-green-400' : a.rate >= 60 ? 'text-yellow-400' : 'text-red-400'}`}>{a.rate}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
