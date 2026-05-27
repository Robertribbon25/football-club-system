import React, { useState, useEffect } from 'react';
import { matchesAPI } from '../utils/api';
import PageHeader from '../components/common/PageHeader';
import Badge from '../components/common/Badge';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { FiCalendar, FiMapPin, FiUsers } from 'react-icons/fi';

export default function SchedulePage() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('upcoming');

  useEffect(() => {
    setLoading(true);
    const params = filter === 'upcoming' ? { upcoming: 'true' } : filter === 'completed' ? { status: 'Completed' } : {};
    matchesAPI.getAll(params).then(res => setMatches(res.data.data || [])).catch(() => {}).finally(() => setLoading(false));
  }, [filter]);

  const groupByMonth = (matches) => {
    return matches.reduce((acc, m) => {
      const key = new Date(m.date).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      if (!acc[key]) acc[key] = [];
      acc[key].push(m);
      return acc;
    }, {});
  };

  const grouped = groupByMonth(matches);

  const compColors = { League: 'text-primary-400', Cup: 'text-yellow-400', Friendly: 'text-green-400', 'Champions League': 'text-purple-400', 'Europa League': 'text-orange-400' };

  return (
    <div>
      <PageHeader title="Match Schedule" subtitle="Upcoming fixtures and results" />
      <div className="flex gap-2 mb-8">
        {[['upcoming','Upcoming'],['completed','Results'],['','All Matches']].map(([v,l]) => (
          <button key={v} onClick={() => setFilter(v)} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${filter === v ? 'bg-primary-500 text-white' : 'bg-white/5 text-white/50 hover:text-white'}`}>{l}</button>
        ))}
      </div>

      {loading ? <LoadingSpinner /> : Object.keys(grouped).length === 0 ? (
        <div className="text-center py-20 text-white/40">
          <FiCalendar size={48} className="mx-auto mb-4 opacity-20" />
          <p className="text-lg">No matches found</p>
        </div>
      ) : (
        <div className="space-y-8">
          {Object.entries(grouped).map(([month, monthMatches]) => (
            <div key={month}>
              <h2 className="text-lg font-bold text-white/60 mb-4 uppercase tracking-widest">{month}</h2>
              <div className="space-y-3">
                {monthMatches.map(m => (
                  <div key={m._id} className="card hover:bg-white/8 transition-all">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                      {/* Date */}
                      <div className="flex-shrink-0 w-16 text-center">
                        <div className="text-2xl font-bold text-white">{new Date(m.date).getDate()}</div>
                        <div className="text-xs text-white/40 uppercase">{new Date(m.date).toLocaleDateString('en-US', { weekday: 'short' })}</div>
                      </div>
                      {/* Match Info */}
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className={`text-xs font-semibold uppercase tracking-wider ${compColors[m.competition] || 'text-white/40'}`}>{m.competition}</span>
                          <Badge label={m.status} />
                          {m.isHome ? <span className="text-xs text-green-400/70 bg-green-500/10 px-2 py-0.5 rounded-full">HOME</span> : <span className="text-xs text-orange-400/70 bg-orange-500/10 px-2 py-0.5 rounded-full">AWAY</span>}
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="text-lg font-bold text-white">{m.homeTeam}</span>
                          {m.status === 'Completed' ? (
                            <span className="text-2xl font-display text-primary-400">{m.homeScore} — {m.awayScore}</span>
                          ) : (
                            <span className="text-white/20 font-bold">VS</span>
                          )}
                          <span className="text-lg font-bold text-white">{m.awayTeam}</span>
                        </div>
                        <div className="flex items-center gap-4 mt-2 text-xs text-white/40">
                          <span className="flex items-center gap-1"><FiMapPin size={11} />{m.venue}</span>
                          <span>{new Date(m.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          {m.attendance > 0 && <span className="flex items-center gap-1"><FiUsers size={11} />{m.attendance.toLocaleString()}</span>}
                          {m.referee && <span>Ref: {m.referee}</span>}
                        </div>
                      </div>
                      {/* Result indicator */}
                      {m.status === 'Completed' && (
                        <div className="flex-shrink-0">
                          {m.homeScore > m.awayScore ? <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center text-green-400 font-bold text-lg">W</div>
                          : m.homeScore === m.awayScore ? <div className="w-12 h-12 rounded-xl bg-yellow-500/20 flex items-center justify-center text-yellow-400 font-bold text-lg">D</div>
                          : <div className="w-12 h-12 rounded-xl bg-red-500/20 flex items-center justify-center text-red-400 font-bold text-lg">L</div>}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
