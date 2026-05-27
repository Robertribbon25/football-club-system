import React, { useState, useEffect } from 'react';
import { performanceAPI, usersAPI, matchesAPI } from '../utils/api';
import PageHeader from '../components/common/PageHeader';
import Modal from '../components/common/Modal';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { FiPlus, FiTrash2, FiStar } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function PerformancePage() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [players, setPlayers] = useState([]);
  const [matches, setMatches] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    player: '', match: '', type: 'Match', date: new Date().toISOString().split('T')[0], session: '', rating: 7,
    metrics: { goals: 0, assists: 0, shots: 0, shotsOnTarget: 0, passes: 0, passAccuracy: 0, tackles: 0, interceptions: 0, fouls: 0, yellowCards: 0, redCards: 0, minutesPlayed: 90, distanceCovered: 0, sprintSpeed: 0 },
    notes: ''
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [perfRes, playRes, matchRes] = await Promise.all([
        performanceAPI.getAll(),
        usersAPI.getAll({ role: 'player', isActive: true }),
        matchesAPI.getAll({ status: 'Completed' }),
      ]);
      setRecords(perfRes.data.data || []);
      setPlayers(playRes.data.data || []);
      setMatches(matchRes.data.data || []);
    } catch { toast.error('Failed to load'); } finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const data = { ...form, metrics: form.metrics };
      if (!form.match) delete data.match;
      await performanceAPI.create(data);
      toast.success('Performance recorded');
      setModal(false);
      fetchData();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete?')) return;
    try { await performanceAPI.delete(id); toast.success('Deleted'); fetchData(); } catch { toast.error('Failed'); }
  };

  const setMetric = (key, val) => setForm(f => ({ ...f, metrics: { ...f.metrics, [key]: Number(val) } }));

  const ratingColor = (r) => r >= 8 ? 'text-green-400' : r >= 6 ? 'text-yellow-400' : 'text-red-400';

  return (
    <div>
      <PageHeader title="Performance Tracking" subtitle="Track player metrics and ratings"
        action={<button className="btn-primary flex items-center gap-2" onClick={() => setModal(true)}><FiPlus size={16} />Add Record</button>}
      />

      <div className="card">
        {loading ? <LoadingSpinner /> : (
          <div className="table-container">
            <table className="table">
              <thead><tr><th>Player</th><th>Type</th><th>Date</th><th>Rating</th><th>Goals</th><th>Assists</th><th>Passes</th><th>Tackles</th><th>Minutes</th><th>Notes</th><th></th></tr></thead>
              <tbody>
                {records.map(r => (
                  <tr key={r._id}>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-primary-500/20 flex items-center justify-center text-primary-400 text-sm font-bold">{r.player?.name?.charAt(0)}</div>
                        <span>{r.player?.name}</span>
                      </div>
                    </td>
                    <td><span className={`text-xs font-medium ${r.type === 'Match' ? 'text-primary-400' : 'text-green-400'}`}>{r.type}</span></td>
                    <td>{new Date(r.date).toLocaleDateString()}</td>
                    <td>
                      <div className="flex items-center gap-1">
                        <FiStar size={13} className={ratingColor(r.rating)} />
                        <span className={`font-bold ${ratingColor(r.rating)}`}>{r.rating}</span>
                      </div>
                    </td>
                    <td>{r.metrics?.goals}</td>
                    <td>{r.metrics?.assists}</td>
                    <td>{r.metrics?.passes} <span className="text-white/30 text-xs">({r.metrics?.passAccuracy}%)</span></td>
                    <td>{r.metrics?.tackles}</td>
                    <td>{r.metrics?.minutesPlayed}'</td>
                    <td className="text-white/40 text-xs max-w-32 truncate">{r.notes || '—'}</td>
                    <td><button onClick={() => handleDelete(r._id)} className="p-1.5 text-white/30 hover:text-red-400 rounded-lg transition-all"><FiTrash2 size={14} /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {records.length === 0 && <div className="text-center py-12 text-white/40">No performance records</div>}
          </div>
        )}
      </div>

      <Modal isOpen={modal} onClose={() => setModal(false)} title="Add Performance Record" size="lg">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm text-white/60 mb-1">Player</label>
              <select className="select" value={form.player} onChange={e => setForm({...form, player: e.target.value})} required>
                <option value="">-- Select Player --</option>
                {players.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
              </select>
            </div>
            <div><label className="block text-sm text-white/60 mb-1">Type</label>
              <select className="select" value={form.type} onChange={e => setForm({...form, type: e.target.value})}>
                <option>Match</option><option>Training</option>
              </select>
            </div>
            <div><label className="block text-sm text-white/60 mb-1">Date</label><input type="date" className="input" value={form.date} onChange={e => setForm({...form, date: e.target.value})} required /></div>
            <div>
              <label className="block text-sm text-white/60 mb-1">Rating (1-10): <span className={`font-bold ${ratingColor(form.rating)}`}>{form.rating}</span></label>
              <input type="range" min="1" max="10" className="w-full accent-primary-500" value={form.rating} onChange={e => setForm({...form, rating: Number(e.target.value)})} />
            </div>
            {form.type === 'Match' && (
              <div className="col-span-2"><label className="block text-sm text-white/60 mb-1">Match (optional)</label>
                <select className="select" value={form.match} onChange={e => setForm({...form, match: e.target.value})}>
                  <option value="">-- Select Match --</option>
                  {matches.map(m => <option key={m._id} value={m._id}>{m.homeTeam} vs {m.awayTeam} ({new Date(m.date).toLocaleDateString()})</option>)}
                </select>
              </div>
            )}
          </div>
          <div>
            <h4 className="text-sm font-medium text-white/60 mb-3 uppercase tracking-wider">Performance Metrics</h4>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
              {[['goals','Goals'],['assists','Assists'],['shots','Shots'],['shotsOnTarget','On Target'],['passes','Passes'],['passAccuracy','Pass%'],['tackles','Tackles'],['interceptions','Interceptions'],['fouls','Fouls'],['yellowCards','Yellow'],['redCards','Red'],['minutesPlayed','Minutes'],['distanceCovered','Distance(km)'],['sprintSpeed','Speed(km/h)']].map(([k,l]) => (
                <div key={k}>
                  <label className="block text-xs text-white/40 mb-1">{l}</label>
                  <input type="number" min="0" className="input text-sm py-1.5" value={form.metrics[k]} onChange={e => setMetric(k, e.target.value)} />
                </div>
              ))}
            </div>
          </div>
          <div><label className="block text-sm text-white/60 mb-1">Notes</label><textarea className="input" rows={2} value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} /></div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModal(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={submitting} className="btn-primary">{submitting ? 'Saving...' : 'Save Record'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
