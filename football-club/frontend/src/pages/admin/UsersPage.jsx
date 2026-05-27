import React, { useState, useEffect } from 'react';
import { usersAPI } from '../../utils/api';
import PageHeader from '../../components/common/PageHeader';
import Modal from '../../components/common/Modal';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { FiPlus, FiEdit2, FiTrash2, FiSearch } from 'react-icons/fi';
import toast from 'react-hot-toast';

const roleColors = { admin: 'text-primary-400', coach: 'text-emerald-400', player: 'text-orange-400', accountant: 'text-purple-400' };

const defaultForm = { name: '', email: '', password: '', role: 'player', phone: '', address: '' };

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [modal, setModal] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [form, setForm] = useState(defaultForm);
  const [submitting, setSubmitting] = useState(false);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await usersAPI.getAll({ search, role: roleFilter });
      setUsers(res.data.data || []);
    } catch { toast.error('Failed to load users'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchUsers(); }, [search, roleFilter]);

  const openCreate = () => { setEditUser(null); setForm(defaultForm); setModal(true); };
  const openEdit = (u) => { setEditUser(u); setForm({ name: u.name, email: u.email, password: '', role: u.role, phone: u.phone || '', address: u.address || '' }); setModal(true); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editUser) {
        const data = { ...form };
        if (!data.password) delete data.password;
        await usersAPI.update(editUser._id, data);
        toast.success('User updated');
      } else {
        await usersAPI.create(form);
        toast.success('User created');
      }
      setModal(false);
      fetchUsers();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Deactivate this user?')) return;
    try { await usersAPI.delete(id); toast.success('User deactivated'); fetchUsers(); }
    catch { toast.error('Failed to delete user'); }
  };

  return (
    <div>
      <PageHeader title="User Management" subtitle={`${users.length} users total`}
        action={<button className="btn-primary flex items-center gap-2" onClick={openCreate}><FiPlus size={16} />Add User</button>}
      />

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" size={18} />
          <input className="input pl-12" placeholder="Search users..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="select w-full sm:w-48" value={roleFilter} onChange={e => setRoleFilter(e.target.value)}>
          <option value="">All Roles</option>
          <option value="admin">Admin</option>
          <option value="coach">Coach</option>
          <option value="player">Player</option>
          <option value="accountant">Accountant</option>
        </select>
      </div>

      <div className="card">
        {loading ? <LoadingSpinner /> : (
          <div className="table-container">
            <table className="table">
              <thead><tr><th>User</th><th>Role</th><th>Phone</th><th>Status</th><th>Joined</th><th>Actions</th></tr></thead>
              <tbody>
                {users.map(u => (
                  <tr key={u._id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-primary-500/20 flex items-center justify-center font-bold text-primary-400">{u.name?.charAt(0)}</div>
                        <div><div className="font-medium text-white">{u.name}</div><div className="text-xs text-white/40">{u.email}</div></div>
                      </div>
                    </td>
                    <td><span className={`capitalize font-medium ${roleColors[u.role]}`}>{u.role}</span></td>
                    <td>{u.phone || '—'}</td>
                    <td><Badge label={u.isActive ? 'Active' : 'Inactive'} /></td>
                    <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td>
                      <div className="flex items-center gap-2">
                        <button onClick={() => openEdit(u)} className="p-2 text-white/40 hover:text-primary-400 hover:bg-primary-500/10 rounded-lg transition-all"><FiEdit2 size={15} /></button>
                        <button onClick={() => handleDelete(u._id)} className="p-2 text-white/40 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all"><FiTrash2 size={15} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {users.length === 0 && <div className="text-center py-12 text-white/40">No users found</div>}
          </div>
        )}
      </div>

      <Modal isOpen={modal} onClose={() => setModal(false)} title={editUser ? 'Edit User' : 'Create User'}>
        <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
          <div className="col-span-2"><label className="block text-sm text-white/60 mb-1">Name</label><input className="input" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required /></div>
          <div><label className="block text-sm text-white/60 mb-1">Email</label><input type="email" className="input" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required /></div>
          <div><label className="block text-sm text-white/60 mb-1">Password {editUser && '(leave blank to keep)'}</label><input type="password" className="input" value={form.password} onChange={e => setForm({...form, password: e.target.value})} {...(!editUser && { required: true })} /></div>
          <div><label className="block text-sm text-white/60 mb-1">Role</label>
            <select className="select" value={form.role} onChange={e => setForm({...form, role: e.target.value})}>
              <option value="admin">Admin</option>
              <option value="coach">Coach</option>
              <option value="player">Player</option>
              <option value="accountant">Accountant</option>
            </select>
          </div>
          <div><label className="block text-sm text-white/60 mb-1">Phone</label><input className="input" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} /></div>
          <div className="col-span-2"><label className="block text-sm text-white/60 mb-1">Address</label><input className="input" value={form.address} onChange={e => setForm({...form, address: e.target.value})} /></div>
          <div className="col-span-2 flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModal(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={submitting} className="btn-primary">{submitting ? 'Saving...' : editUser ? 'Update User' : 'Create User'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
