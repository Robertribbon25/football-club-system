import React, { useState, useEffect } from 'react';
import { matchesAPI } from '../../utils/api';
import PageHeader from '../../components/common/PageHeader';
import Modal from '../../components/common/Modal';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';
import toast from 'react-hot-toast';

const df = { homeTeam: 'FC United', awayTeam: '', date: '', venue: '', competition: 'League', status: 'Scheduled', homeScore: '', awayScore: '', isHome: true, attendance: '', referee: '', notes: '' };

export default function MatchesPage() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [edit, setEdit] = useState(null);
  const [form, setForm] = useState(df);
  const [submitting, setSubmitting] = useState(false);
  const [filter, setFilter] = useState('');

  const fetch = async () => {
    setLoading(true);
    try {
      const res = await matchesAPI.getAll(filter ? { status: filter } : {});
      setMatches(res.data.data || []);
    } catch { toast.error('Failed to load'); } finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, [filter]);

  const openCreate = () => { setEdit(null); setForm(df); setModal(true); };
  const openEdit = (m) => {
    setEdit(m);
    setForm({ homeTeam: m.homeTeam, awayTeam: m.awayTeam, date: m.date?.split('T')[0], venue: m.venue, competition: m.competition, status: m.status, homeScore: m.homeScore ?? '', awayScore: m.awayScore ?? '', isHome: m.isHome, attendance: m.attendance || '', referee: m.referee || '', notes: m.notes || '' });
    setModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const data = { ...form, homeScore: form.homeScore !== '' ? Number(form.homeScore) : null, awayScore: form.awayScore !== '' ? Number(form.awayScore) : null };
      if (edit) { await matchesAPI.update(edit._id, data); toast.success('Match updated'); }
      else { await matchesAPI.create(data); toast.success('Match created'); }
      setModal(false); fetch();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this match?')) return;
    try { await matchesAPI.delete(id); toast.success('Deleted'); fetch(); } catch { toast.error('Failed'); }
  };

  return (
    <div>
      <PageHeader title="Match Management" subtitle={`${matches.length} matches`}
        action={<button className="btn-primary flex items-center gap-2" onClick={openCreate}><FiPlus size={16} />Add Match</button>}
      />
      <div className="flex gap-2 mb-6 flex-wrap">
        {['', 'Scheduled', 'Completed', 'Live', 'Postponed'].map(s => (
          <button key={s} onClick={() => setFilter(s)} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${filter === s ? 'bg-primary-500 text-white' : 'bg-white/5 text-white/50 hover:text-white hover:bg-white/10'}`}>
            {s || 'All'}
          </button>
        ))}
      </div>
      <div className="card">
        {loading ? <LoadingSpinner /> : (
          <div className="table-container">
            <table className="table">
              <thead><tr><th>Match</th><th>Competition</th><th>Date</th><th>Venue</th><th>Status</th><th>Score</th><th>Actions</th></tr></thead>
              <tbody>
                {matches.map(m => (
                  <tr key={m._id}>
                    <td>
                      <div className="font-medium">{m.homeTeam}</div>
                      <div className="text-white/40 text-xs">vs {m.awayTeam}</div>
                    </td>
                    <td><span className="text-primary-400">{m.competition}</span></td>
                    <td>{new Date(m.date).toLocaleDateString()} <span className="text-white/40 text-xs">{new Date(m.date).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}</span></td>
                    <td className="text-white/60">{m.venue}</td>
                    <td><Badge label={m.status} /></td>
                    <td className="font-mono font-bold">{m.homeScore !== null && m.awayScore !== null ? `${m.homeScore} - ${m.awayScore}` : '—'}</td>
                    <td>
                      <div className="flex gap-2">
                        <button onClick={() => openEdit(m)} className="p-2 text-white/40 hover:text-primary-400 hover:bg-primary-500/10 rounded-lg transition-all"><FiEdit2 size={14} /></button>
                        <button onClick={() => handleDelete(m._id)} className="p-2 text-white/40 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all"><FiTrash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {matches.length === 0 && <div className="text-center py-12 text-white/40">No matches found</div>}
          </div>
        )}
      </div>

      <Modal isOpen={modal} onClose={() => setModal(false)} title={edit ? 'Edit Match' : 'Schedule Match'} size="lg">
        <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
          {[['homeTeam','Home Team',true],['awayTeam','Away Team',true],['venue','Venue',true]].map(([f,l,r]) => (
            <div key={f}><label className="block text-sm text-white/60 mb-1">{l}</label><input className="input" value={form[f]} onChange={e => setForm({...form, [f]: e.target.value})} required={r} /></div>
          ))}
          <div><label className="block text-sm text-white/60 mb-1">Date & Time</label><input type="datetime-local" className="input" value={form.date} onChange={e => setForm({...form, date: e.target.value})} required /></div>
          <div><label className="block text-sm text-white/60 mb-1">Competition</label>
            <select className="select" value={form.competition} onChange={e => setForm({...form, competition: e.target.value})}>
              {['League','Cup','Friendly','Champions League','Europa League'].map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div><label className="block text-sm text-white/60 mb-1">Status</label>
            <select className="select" value={form.status} onChange={e => setForm({...form, status: e.target.value})}>
              {['Scheduled','Live','Completed','Postponed','Cancelled'].map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div><label className="block text-sm text-white/60 mb-1">Home Score</label><input type="number" min="0" className="input" value={form.homeScore} onChange={e => setForm({...form, homeScore: e.target.value})} /></div>
          <div><label className="block text-sm text-white/60 mb-1">Away Score</label><input type="number" min="0" className="input" value={form.awayScore} onChange={e => setForm({...form, awayScore: e.target.value})} /></div>
          <div><label className="block text-sm text-white/60 mb-1">Referee</label><input className="input" value={form.referee} onChange={e => setForm({...form, referee: e.target.value})} /></div>
          <div><label className="block text-sm text-white/60 mb-1">Attendance</label><input type="number" min="0" className="input" value={form.attendance} onChange={e => setForm({...form, attendance: e.target.value})} /></div>
          <div className="col-span-2"><label className="block text-sm text-white/60 mb-1">Notes</label><textarea className="input" rows={2} value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} /></div>
          <div className="col-span-2 flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModal(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={submitting} className="btn-primary">{submitting ? 'Saving...' : edit ? 'Update' : 'Schedule Match'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
