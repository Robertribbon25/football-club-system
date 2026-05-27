import React, { useState, useEffect } from 'react';
import { attendanceAPI, usersAPI } from '../utils/api';
import PageHeader from '../components/common/PageHeader';
import Modal from '../components/common/Modal';
import Badge from '../components/common/Badge';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { FiPlus, FiTrash2, FiUsers } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function AttendancePage() {
  const [records, setRecords] = useState([]);
  const [summary, setSummary] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [bulkModal, setBulkModal] = useState(false);
  const [players, setPlayers] = useState([]);
  const [view, setView] = useState('records');
  const [form, setForm] = useState({ player: '', 'session.type': 'Training', 'session.date': '', 'session.title': '', status: 'Present', notes: '' });
  const [bulkForm, setBulkForm] = useState({ sessionType: 'Training', sessionDate: '', sessionTitle: '', playerStatuses: {} });
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [recRes, sumRes, playRes] = await Promise.all([
        attendanceAPI.getAll(),
        attendanceAPI.getSummary(),
        usersAPI.getAll({ role: 'player', isActive: true }),
      ]);
      setRecords(recRes.data.data || []);
      setSummary(sumRes.data.data || []);
      setPlayers(playRes.data.data || []);
    } catch (e) { toast.error('Failed to load attendance'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const data = {
        player: form.player,
        session: { type: form['session.type'], date: form['session.date'], title: form['session.title'] },
        status: form.status,
        notes: form.notes,
      };
      await attendanceAPI.create(data);
      toast.success('Attendance recorded');
      setModal(false);
      fetchData();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    finally { setSubmitting(false); }
  };

  const handleBulkCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const records = players.map(p => ({
        player: p._id,
        session: { type: bulkForm.sessionType, date: bulkForm.sessionDate, title: bulkForm.sessionTitle },
        status: bulkForm.playerStatuses[p._id] || 'Present',
      }));
      await attendanceAPI.bulkCreate({ records });
      toast.success(`Recorded attendance for ${records.length} players`);
      setBulkModal(false);
      fetchData();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this record?')) return;
    try { await attendanceAPI.delete(id); toast.success('Deleted'); fetchData(); }
    catch { toast.error('Failed'); }
  };

  const initBulkStatuses = () => {
    const statuses = {};
    players.forEach(p => { statuses[p._id] = 'Present'; });
    setBulkForm(bf => ({ ...bf, playerStatuses: statuses }));
    setBulkModal(true);
  };

  return (
    <div>
      <PageHeader title="Attendance Tracking" subtitle="Monitor player and staff attendance"
        action={
          <div className="flex gap-3">
            <button className="btn-secondary flex items-center gap-2" onClick={initBulkStatuses}><FiUsers size={16} />Bulk Record</button>
            <button className="btn-primary flex items-center gap-2" onClick={() => setModal(true)}><FiPlus size={16} />Add Record</button>
          </div>
        }
      />

      <div className="flex gap-2 mb-6">
        <button onClick={() => setView('records')} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${view === 'records' ? 'bg-primary-500 text-white' : 'bg-white/5 text-white/50 hover:text-white'}`}>Records</button>
        <button onClick={() => setView('summary')} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${view === 'summary' ? 'bg-primary-500 text-white' : 'bg-white/5 text-white/50 hover:text-white'}`}>Summary</button>
      </div>

      {loading ? <LoadingSpinner /> : view === 'records' ? (
        <div className="card">
          <div className="table-container">
            <table className="table">
              <thead><tr><th>Player</th><th>Session</th><th>Type</th><th>Date</th><th>Status</th><th>Notes</th><th></th></tr></thead>
              <tbody>
                {records.map(r => (
                  <tr key={r._id}>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-primary-500/20 flex items-center justify-center text-primary-400 text-sm font-bold">{r.player?.name?.charAt(0)}</div>
                        <span>{r.player?.name}</span>
                      </div>
                    </td>
                    <td>{r.session?.title}</td>
                    <td><span className="text-white/60">{r.session?.type}</span></td>
                    <td>{r.session?.date ? new Date(r.session.date).toLocaleDateString() : '—'}</td>
                    <td><Badge label={r.status} /></td>
                    <td className="text-white/40 text-xs">{r.notes || '—'}</td>
                    <td><button onClick={() => handleDelete(r._id)} className="p-1.5 text-white/30 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all"><FiTrash2 size={14} /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {records.length === 0 && <div className="text-center py-12 text-white/40">No attendance records</div>}
          </div>
        </div>
      ) : (
        <div className="card">
          <div className="table-container">
            <table className="table">
              <thead><tr><th>Player</th><th>Total Sessions</th><th>Present</th><th>Absent</th><th>Late</th><th>Attendance Rate</th></tr></thead>
              <tbody>
                {summary.map(s => (
                  <tr key={s.player._id}>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-primary-500/20 flex items-center justify-center text-primary-400 font-bold text-sm">{s.player.name?.charAt(0)}</div>
                        <span>{s.player.name}</span>
                      </div>
                    </td>
                    <td>{s.total}</td>
                    <td className="text-green-400">{s.present}</td>
                    <td className="text-red-400">{s.absent}</td>
                    <td className="text-yellow-400">{s.late}</td>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="flex-1 max-w-24 bg-white/10 rounded-full h-2">
                          <div className={`h-2 rounded-full ${s.rate >= 80 ? 'bg-green-400' : s.rate >= 60 ? 'bg-yellow-400' : 'bg-red-400'}`} style={{ width: `${s.rate}%` }} />
                        </div>
                        <span className={`text-sm font-bold ${s.rate >= 80 ? 'text-green-400' : s.rate >= 60 ? 'text-yellow-400' : 'text-red-400'}`}>{s.rate}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {summary.length === 0 && <div className="text-center py-12 text-white/40">No summary available</div>}
          </div>
        </div>
      )}

      {/* Single Record Modal */}
      <Modal isOpen={modal} onClose={() => setModal(false)} title="Record Attendance">
        <form onSubmit={handleCreate} className="space-y-4">
          <div><label className="block text-sm text-white/60 mb-1">Player</label>
            <select className="select" value={form.player} onChange={e => setForm({...form, player: e.target.value})} required>
              <option value="">-- Select Player --</option>
              {players.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm text-white/60 mb-1">Session Type</label>
              <select className="select" value={form['session.type']} onChange={e => setForm({...form, 'session.type': e.target.value})}>
                {['Training','Match','Meeting'].map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div><label className="block text-sm text-white/60 mb-1">Status</label>
              <select className="select" value={form.status} onChange={e => setForm({...form, status: e.target.value})}>
                {['Present','Absent','Late','Excused'].map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div><label className="block text-sm text-white/60 mb-1">Session Title</label><input className="input" value={form['session.title']} onChange={e => setForm({...form, 'session.title': e.target.value})} required /></div>
          <div><label className="block text-sm text-white/60 mb-1">Date</label><input type="date" className="input" value={form['session.date']} onChange={e => setForm({...form, 'session.date': e.target.value})} required /></div>
          <div><label className="block text-sm text-white/60 mb-1">Notes</label><textarea className="input" rows={2} value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} /></div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModal(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={submitting} className="btn-primary">{submitting ? 'Saving...' : 'Record Attendance'}</button>
          </div>
        </form>
      </Modal>

      {/* Bulk Record Modal */}
      <Modal isOpen={bulkModal} onClose={() => setBulkModal(false)} title="Bulk Attendance Record" size="lg">
        <form onSubmit={handleBulkCreate} className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div><label className="block text-sm text-white/60 mb-1">Type</label>
              <select className="select" value={bulkForm.sessionType} onChange={e => setBulkForm({...bulkForm, sessionType: e.target.value})}>
                {['Training','Match','Meeting'].map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div><label className="block text-sm text-white/60 mb-1">Title</label><input className="input" value={bulkForm.sessionTitle} onChange={e => setBulkForm({...bulkForm, sessionTitle: e.target.value})} required /></div>
            <div><label className="block text-sm text-white/60 mb-1">Date</label><input type="date" className="input" value={bulkForm.sessionDate} onChange={e => setBulkForm({...bulkForm, sessionDate: e.target.value})} required /></div>
          </div>
          <div className="border border-white/10 rounded-xl overflow-hidden">
            <div className="bg-white/5 px-4 py-2 text-xs text-white/40 uppercase tracking-wider font-medium grid grid-cols-2">
              <span>Player</span><span>Status</span>
            </div>
            <div className="max-h-64 overflow-y-auto divide-y divide-white/5">
              {players.map(p => (
                <div key={p._id} className="grid grid-cols-2 items-center px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-primary-500/20 flex items-center justify-center text-primary-400 text-xs font-bold">{p.name?.charAt(0)}</div>
                    <span className="text-sm">{p.name}</span>
                  </div>
                  <select className="select text-sm py-1.5" value={bulkForm.playerStatuses[p._id] || 'Present'}
                    onChange={e => setBulkForm({...bulkForm, playerStatuses: {...bulkForm.playerStatuses, [p._id]: e.target.value}})}>
                    {['Present','Absent','Late','Excused'].map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setBulkModal(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={submitting} className="btn-primary">{submitting ? 'Saving...' : `Record for ${players.length} Players`}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
