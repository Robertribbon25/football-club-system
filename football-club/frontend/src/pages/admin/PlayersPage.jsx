import React, { useState, useEffect } from 'react';
import { playersAPI, usersAPI } from '../../utils/api';
import PageHeader from '../../components/common/PageHeader';
import Modal from '../../components/common/Modal';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { FiPlus, FiEdit2, FiSearch } from 'react-icons/fi';
import toast from 'react-hot-toast';

const positionColors = { Goalkeeper: 'text-yellow-400', Defender: 'text-blue-400', Midfielder: 'text-green-400', Forward: 'text-red-400', Winger: 'text-orange-400' };

export default function PlayersPage() {
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [position, setPosition] = useState('');
  const [modal, setModal] = useState(false);
  const [editPlayer, setEditPlayer] = useState(null);
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ userId: '', position: 'Forward', jerseyNumber: '', nationality: '', height: '', weight: '', salary: '', status: 'Active', contractStart: '', contractEnd: '', bio: '' });
  const [submitting, setSubmitting] = useState(false);

  const fetchPlayers = async () => {
    setLoading(true);
    try {
      const res = await playersAPI.getAll({ search, status, position });
      setPlayers(res.data.data || []);
    } catch { toast.error('Failed to load players'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchPlayers(); }, [search, status, position]);

  const openCreate = async () => {
    setEditPlayer(null);
    const res = await usersAPI.getAll({ role: 'player' });
    setUsers(res.data.data || []);
    setForm({ userId: '', position: 'Forward', jerseyNumber: '', nationality: '', height: '', weight: '', salary: '', status: 'Active', contractStart: '', contractEnd: '', bio: '' });
    setModal(true);
  };

  const openEdit = (p) => {
    setEditPlayer(p);
    setForm({ position: p.position, jerseyNumber: p.jerseyNumber || '', nationality: p.nationality || '', height: p.height || '', weight: p.weight || '', salary: p.salary || '', status: p.status, contractStart: p.contractStart?.split('T')[0] || '', contractEnd: p.contractEnd?.split('T')[0] || '', bio: p.bio || '' });
    setModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editPlayer) {
        await playersAPI.update(editPlayer._id, form);
        toast.success('Player updated');
      } else {
        await playersAPI.create({ userId: form.userId, ...form });
        toast.success('Player profile created');
      }
      setModal(false);
      fetchPlayers();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    finally { setSubmitting(false); }
  };

  const inp = (field, label, type = 'text', extra = {}) => (
    <div>
      <label className="block text-sm text-white/60 mb-1">{label}</label>
      <input type={type} className="input" value={form[field]} onChange={e => setForm({...form, [field]: e.target.value})} {...extra} />
    </div>
  );

  return (
    <div>
      <PageHeader title="Player Management" subtitle={`${players.length} players registered`}
        action={<button className="btn-primary flex items-center gap-2" onClick={openCreate}><FiPlus size={16} />Add Player</button>}
      />
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
          <input className="input pl-12" placeholder="Search players..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="select w-full sm:w-40" value={position} onChange={e => setPosition(e.target.value)}>
          <option value="">All Positions</option>
          {['Goalkeeper','Defender','Midfielder','Forward','Winger'].map(p => <option key={p}>{p}</option>)}
        </select>
        <select className="select w-full sm:w-36" value={status} onChange={e => setStatus(e.target.value)}>
          <option value="">All Status</option>
          {['Active','Injured','Suspended','Loan','Inactive'].map(s => <option key={s}>{s}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {loading ? <div className="col-span-3"><LoadingSpinner /></div> : players.map(p => (
          <div key={p._id} className="card hover:bg-white/8 transition-all group">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-primary-500/20 flex items-center justify-center font-bold text-primary-400 text-lg">
                  {p.jerseyNumber || p.user?.name?.charAt(0)}
                </div>
                <div>
                  <div className="font-semibold text-white">{p.user?.name}</div>
                  <div className={`text-sm font-medium ${positionColors[p.position] || 'text-white/40'}`}>{p.position}</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge label={p.status} />
                <button onClick={() => openEdit(p)} className="opacity-0 group-hover:opacity-100 p-1.5 text-white/40 hover:text-primary-400 transition-all"><FiEdit2 size={15} /></button>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3 border-t border-white/10 pt-4">
              <div className="text-center"><div className="text-xl font-bold text-white">{p.stats?.goals || 0}</div><div className="text-xs text-white/40">Goals</div></div>
              <div className="text-center"><div className="text-xl font-bold text-white">{p.stats?.assists || 0}</div><div className="text-xs text-white/40">Assists</div></div>
              <div className="text-center"><div className="text-xl font-bold text-white">{p.stats?.matchesPlayed || 0}</div><div className="text-xs text-white/40">Matches</div></div>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-3 text-xs text-white/40">
              {p.nationality && <span>🌍 {p.nationality}</span>}
              {p.salary > 0 && <span>💰 ${p.salary?.toLocaleString()}/mo</span>}
            </div>
          </div>
        ))}
        {!loading && players.length === 0 && <div className="col-span-3 text-center py-16 text-white/40">No players found</div>}
      </div>

      <Modal isOpen={modal} onClose={() => setModal(false)} title={editPlayer ? 'Edit Player' : 'Add Player Profile'} size="lg">
        <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
          {!editPlayer && (
            <div className="col-span-2">
              <label className="block text-sm text-white/60 mb-1">Select User</label>
              <select className="select" value={form.userId} onChange={e => setForm({...form, userId: e.target.value})} required>
                <option value="">-- Select User --</option>
                {users.map(u => <option key={u._id} value={u._id}>{u.name} ({u.email})</option>)}
              </select>
            </div>
          )}
          <div>
            <label className="block text-sm text-white/60 mb-1">Position</label>
            <select className="select" value={form.position} onChange={e => setForm({...form, position: e.target.value})}>
              {['Goalkeeper','Defender','Midfielder','Forward','Winger'].map(p => <option key={p}>{p}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm text-white/60 mb-1">Status</label>
            <select className="select" value={form.status} onChange={e => setForm({...form, status: e.target.value})}>
              {['Active','Injured','Suspended','Loan','Inactive'].map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          {inp('jerseyNumber', 'Jersey Number', 'number')}
          {inp('nationality', 'Nationality')}
          {inp('height', 'Height (cm)', 'number')}
          {inp('weight', 'Weight (kg)', 'number')}
          {inp('salary', 'Monthly Salary ($)', 'number')}
          {inp('contractStart', 'Contract Start', 'date')}
          {inp('contractEnd', 'Contract End', 'date')}
          <div className="col-span-2"><label className="block text-sm text-white/60 mb-1">Bio</label><textarea className="input" rows={3} value={form.bio} onChange={e => setForm({...form, bio: e.target.value})} /></div>
          <div className="col-span-2 flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModal(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={submitting} className="btn-primary">{submitting ? 'Saving...' : editPlayer ? 'Update' : 'Create Profile'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
