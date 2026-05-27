import React, { useState, useEffect } from 'react';
import { financeAPI, usersAPI } from '../../utils/api';
import PageHeader from '../../components/common/PageHeader';
import Modal from '../../components/common/Modal';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { FiPlus, FiEdit2, FiTrash2, FiSearch } from 'react-icons/fi';
import toast from 'react-hot-toast';

const df = { type: 'Expense', category: 'Salary', amount: '', description: '', date: new Date().toISOString().split('T')[0], paymentMethod: 'Bank Transfer', status: 'Completed', invoiceNumber: '', relatedPlayer: '' };

export default function FinancePage() {
  const [records, setRecords] = useState([]);
  const [summary, setSummary] = useState({ income: 0, expenses: 0, balance: 0 });
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [edit, setEdit] = useState(null);
  const [form, setForm] = useState(df);
  const [players, setPlayers] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [typeFilter, setTypeFilter] = useState('');
  const [search, setSearch] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      const [finRes, playRes] = await Promise.all([financeAPI.getAll(typeFilter ? { type: typeFilter } : {}), usersAPI.getAll({ role: 'player' })]);
      setRecords(finRes.data.data || []);
      setSummary(finRes.data.summary || { income: 0, expenses: 0, balance: 0 });
      setPlayers(playRes.data.data || []);
    } catch { toast.error('Failed to load'); } finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, [typeFilter]);

  const openCreate = () => { setEdit(null); setForm(df); setModal(true); };
  const openEdit = (r) => { setEdit(r); setForm({ type: r.type, category: r.category, amount: r.amount, description: r.description, date: r.date?.split('T')[0], paymentMethod: r.paymentMethod, status: r.status, invoiceNumber: r.invoiceNumber || '', relatedPlayer: r.relatedPlayer?._id || '' }); setModal(true); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const data = { ...form, amount: Number(form.amount) };
      if (!data.relatedPlayer) delete data.relatedPlayer;
      if (edit) { await financeAPI.update(edit._id, data); toast.success('Updated'); }
      else { await financeAPI.create(data); toast.success('Transaction recorded'); }
      setModal(false); fetchData();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this transaction?')) return;
    try { await financeAPI.delete(id); toast.success('Deleted'); fetchData(); } catch { toast.error('Failed'); }
  };

  const filtered = records.filter(r => !search || r.description.toLowerCase().includes(search.toLowerCase()) || r.category.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <PageHeader title="Financial Management" subtitle="Track income and expenses"
        action={<button className="btn-primary flex items-center gap-2" onClick={openCreate}><FiPlus size={16} />Add Transaction</button>}
      />

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="card border-green-500/20">
          <div className="text-sm text-white/40 mb-1">Total Income</div>
          <div className="text-2xl font-bold text-green-400">+${summary.income.toLocaleString()}</div>
        </div>
        <div className="card border-red-500/20">
          <div className="text-sm text-white/40 mb-1">Total Expenses</div>
          <div className="text-2xl font-bold text-red-400">-${summary.expenses.toLocaleString()}</div>
        </div>
        <div className={`card ${summary.balance >= 0 ? 'border-primary-500/20' : 'border-red-500/20'}`}>
          <div className="text-sm text-white/40 mb-1">Net Balance</div>
          <div className={`text-2xl font-bold ${summary.balance >= 0 ? 'text-primary-400' : 'text-red-400'}`}>${summary.balance.toLocaleString()}</div>
        </div>
      </div>

      <div className="flex gap-4 mb-6">
        <div className="relative flex-1">
          <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" size={18} />
          <input className="input pl-12" placeholder="Search transactions..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="flex gap-2">
          {['', 'Income', 'Expense'].map(t => (
            <button key={t} onClick={() => setTypeFilter(t)} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${typeFilter === t ? 'bg-primary-500 text-white' : 'bg-white/5 text-white/50 hover:text-white'}`}>{t || 'All'}</button>
          ))}
        </div>
      </div>

      <div className="card">
        {loading ? <LoadingSpinner /> : (
          <div className="table-container">
            <table className="table">
              <thead><tr><th>Description</th><th>Category</th><th>Type</th><th>Amount</th><th>Method</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {filtered.map(r => (
                  <tr key={r._id}>
                    <td className="max-w-48 truncate font-medium">{r.description}</td>
                    <td className="text-white/60">{r.category}</td>
                    <td><Badge label={r.type} /></td>
                    <td className={`font-mono font-bold ${r.type === 'Income' ? 'text-green-400' : 'text-red-400'}`}>
                      {r.type === 'Income' ? '+' : '-'}${r.amount.toLocaleString()}
                    </td>
                    <td className="text-white/50 text-sm">{r.paymentMethod}</td>
                    <td className="text-white/40">{new Date(r.date).toLocaleDateString()}</td>
                    <td><Badge label={r.status} /></td>
                    <td>
                      <div className="flex gap-2">
                        <button onClick={() => openEdit(r)} className="p-1.5 text-white/40 hover:text-primary-400 rounded-lg transition-all"><FiEdit2 size={14} /></button>
                        <button onClick={() => handleDelete(r._id)} className="p-1.5 text-white/40 hover:text-red-400 rounded-lg transition-all"><FiTrash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && <div className="text-center py-12 text-white/40">No transactions found</div>}
          </div>
        )}
      </div>

      <Modal isOpen={modal} onClose={() => setModal(false)} title={edit ? 'Edit Transaction' : 'Add Transaction'} size="lg">
        <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
          <div><label className="block text-sm text-white/60 mb-1">Type</label>
            <select className="select" value={form.type} onChange={e => setForm({...form, type: e.target.value})}>
              <option>Income</option><option>Expense</option>
            </select>
          </div>
          <div><label className="block text-sm text-white/60 mb-1">Category</label>
            <select className="select" value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
              {['Salary','Transfer Fee','Sponsorship','Ticket Sales','Equipment','Facility','Medical','Travel','Prize Money','Merchandise','Other'].map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div><label className="block text-sm text-white/60 mb-1">Amount ($)</label><input type="number" min="0" step="0.01" className="input" value={form.amount} onChange={e => setForm({...form, amount: e.target.value})} required /></div>
          <div><label className="block text-sm text-white/60 mb-1">Date</label><input type="date" className="input" value={form.date} onChange={e => setForm({...form, date: e.target.value})} required /></div>
          <div className="col-span-2"><label className="block text-sm text-white/60 mb-1">Description</label><input className="input" value={form.description} onChange={e => setForm({...form, description: e.target.value})} required /></div>
          <div><label className="block text-sm text-white/60 mb-1">Payment Method</label>
            <select className="select" value={form.paymentMethod} onChange={e => setForm({...form, paymentMethod: e.target.value})}>
              {['Bank Transfer','Cash','Check','Card'].map(m => <option key={m}>{m}</option>)}
            </select>
          </div>
          <div><label className="block text-sm text-white/60 mb-1">Status</label>
            <select className="select" value={form.status} onChange={e => setForm({...form, status: e.target.value})}>
              {['Pending','Completed','Cancelled'].map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div><label className="block text-sm text-white/60 mb-1">Invoice Number</label><input className="input" value={form.invoiceNumber} onChange={e => setForm({...form, invoiceNumber: e.target.value})} placeholder="Optional" /></div>
          <div><label className="block text-sm text-white/60 mb-1">Related Player</label>
            <select className="select" value={form.relatedPlayer} onChange={e => setForm({...form, relatedPlayer: e.target.value})}>
              <option value="">-- None --</option>
              {players.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
            </select>
          </div>
          <div className="col-span-2 flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModal(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={submitting} className="btn-primary">{submitting ? 'Saving...' : edit ? 'Update' : 'Add Transaction'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
