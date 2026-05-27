import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../utils/api';
import PageHeader from '../components/common/PageHeader';
import toast from 'react-hot-toast';
import { FiUser, FiMail, FiPhone, FiMapPin, FiLock, FiSave } from 'react-icons/fi';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [profileForm, setProfileForm] = useState({ name: user?.name || '', phone: user?.phone || '', address: user?.address || '' });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [saving, setSaving] = useState(false);
  const [changingPw, setChangingPw] = useState(false);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await authAPI.updateMe(profileForm);
      updateUser(res.data.data);
      toast.success('Profile updated successfully');
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    finally { setSaving(false); }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) { toast.error('Passwords do not match'); return; }
    setChangingPw(true);
    try {
      await authAPI.changePassword({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      toast.success('Password changed successfully');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    finally { setChangingPw(false); }
  };

  const roleColors = { admin: 'from-primary-600 to-primary-800', coach: 'from-emerald-600 to-emerald-800', player: 'from-orange-500 to-orange-700', accountant: 'from-purple-600 to-purple-800' };
  const roleColor = roleColors[user?.role] || roleColors.admin;

  return (
    <div>
      <PageHeader title="My Profile" subtitle="Manage your account information" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <div className="card text-center">
          <div className={`w-24 h-24 rounded-2xl bg-gradient-to-br ${roleColor} flex items-center justify-center text-4xl font-bold text-white mx-auto mb-4`}>
            {user?.name?.charAt(0)?.toUpperCase()}
          </div>
          <h3 className="text-xl font-bold text-white">{user?.name}</h3>
          <p className="text-white/40 text-sm mb-4">{user?.email}</p>
          <div className={`inline-block px-3 py-1 rounded-full bg-gradient-to-r ${roleColor} text-xs font-medium uppercase tracking-wider`}>
            {user?.role}
          </div>
          <div className="mt-6 space-y-3 text-left">
            <div className="flex items-center gap-3 text-sm text-white/60">
              <FiMail size={15} className="text-white/30" />
              <span>{user?.email}</span>
            </div>
            {user?.phone && <div className="flex items-center gap-3 text-sm text-white/60"><FiPhone size={15} className="text-white/30" /><span>{user.phone}</span></div>}
            {user?.address && <div className="flex items-center gap-3 text-sm text-white/60"><FiMapPin size={15} className="text-white/30" /><span>{user.address}</span></div>}
            <div className="flex items-center gap-3 text-sm text-white/60">
              <FiUser size={15} className="text-white/30" />
              <span>Joined {user?.joinDate ? new Date(user.joinDate).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : 'N/A'}</span>
            </div>
          </div>
        </div>

        {/* Edit Profile */}
        <div className="lg:col-span-2 space-y-6">
          <div className="card">
            <h3 className="text-lg font-semibold text-white mb-5 flex items-center gap-2"><FiUser size={18} className="text-primary-400" />Edit Profile</h3>
            <form onSubmit={handleProfileSave} className="space-y-4">
              <div>
                <label className="block text-sm text-white/60 mb-1">Full Name</label>
                <input className="input" value={profileForm.name} onChange={e => setProfileForm({...profileForm, name: e.target.value})} required />
              </div>
              <div>
                <label className="block text-sm text-white/60 mb-1">Phone Number</label>
                <input className="input" value={profileForm.phone} onChange={e => setProfileForm({...profileForm, phone: e.target.value})} placeholder="+1 234 567 8900" />
              </div>
              <div>
                <label className="block text-sm text-white/60 mb-1">Address</label>
                <input className="input" value={profileForm.address} onChange={e => setProfileForm({...profileForm, address: e.target.value})} placeholder="Your address" />
              </div>
              <div className="flex justify-end pt-2">
                <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
                  <FiSave size={16} />{saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>

          <div className="card">
            <h3 className="text-lg font-semibold text-white mb-5 flex items-center gap-2"><FiLock size={18} className="text-primary-400" />Change Password</h3>
            <form onSubmit={handlePasswordChange} className="space-y-4">
              <div>
                <label className="block text-sm text-white/60 mb-1">Current Password</label>
                <input type="password" className="input" value={pwForm.currentPassword} onChange={e => setPwForm({...pwForm, currentPassword: e.target.value})} required />
              </div>
              <div>
                <label className="block text-sm text-white/60 mb-1">New Password</label>
                <input type="password" className="input" value={pwForm.newPassword} onChange={e => setPwForm({...pwForm, newPassword: e.target.value})} minLength={6} required />
              </div>
              <div>
                <label className="block text-sm text-white/60 mb-1">Confirm New Password</label>
                <input type="password" className="input" value={pwForm.confirmPassword} onChange={e => setPwForm({...pwForm, confirmPassword: e.target.value})} required />
              </div>
              <div className="flex justify-end pt-2">
                <button type="submit" disabled={changingPw} className="btn-primary flex items-center gap-2">
                  <FiLock size={16} />{changingPw ? 'Changing...' : 'Change Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
