import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  FiHome, FiUsers, FiUser, FiCalendar, FiDollarSign, FiActivity,
  FiClipboard, FiMenu, FiX, FiLogOut, FiChevronRight, FiShield,
  FiTarget, FiBarChart2, FiSettings
} from 'react-icons/fi';

const navConfig = {
  admin: [
    { label: 'Dashboard', icon: FiHome, path: '/admin' },
    { label: 'Users', icon: FiUsers, path: '/admin/users' },
    { label: 'Players', icon: FiUser, path: '/admin/players' },
    { label: 'Coaches', icon: FiShield, path: '/admin/coaches' },
    { label: 'Matches', icon: FiTarget, path: '/admin/matches' },
    { label: 'Schedule', icon: FiCalendar, path: '/admin/schedule' },
    { label: 'Attendance', icon: FiClipboard, path: '/admin/attendance' },
    { label: 'Performance', icon: FiActivity, path: '/admin/performance' },
    { label: 'Finance', icon: FiDollarSign, path: '/admin/finance' },
    { label: 'Profile', icon: FiSettings, path: '/admin/profile' },
  ],
  coach: [
    { label: 'Dashboard', icon: FiHome, path: '/coach' },
    { label: 'Players', icon: FiUser, path: '/coach/players' },
    { label: 'Matches', icon: FiTarget, path: '/coach/matches' },
    { label: 'Schedule', icon: FiCalendar, path: '/coach/schedule' },
    { label: 'Attendance', icon: FiClipboard, path: '/coach/attendance' },
    { label: 'Performance', icon: FiActivity, path: '/coach/performance' },
    { label: 'Profile', icon: FiSettings, path: '/coach/profile' },
  ],
  player: [
    { label: 'My Dashboard', icon: FiHome, path: '/player' },
    { label: 'Schedule', icon: FiCalendar, path: '/player/schedule' },
    { label: 'Profile', icon: FiSettings, path: '/player/profile' },
  ],
  accountant: [
    { label: 'Dashboard', icon: FiHome, path: '/accountant' },
    { label: 'Finance', icon: FiDollarSign, path: '/accountant/finance' },
    { label: 'Profile', icon: FiSettings, path: '/accountant/profile' },
  ],
};

const roleColors = {
  admin: 'from-primary-600 to-primary-800',
  coach: 'from-emerald-600 to-emerald-800',
  player: 'from-accent-500 to-orange-700',
  accountant: 'from-purple-600 to-purple-800',
};

const roleLabels = { admin: 'Administrator', coach: 'Head Coach', player: 'Player', accountant: 'Accountant' };

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navItems = navConfig[user?.role] || [];
  const roleColor = roleColors[user?.role] || roleColors.admin;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const Sidebar = () => (
    <div className={`flex flex-col h-full ${sidebarOpen ? '' : ''}`}>
      {/* Logo */}
      <div className={`p-6 bg-gradient-to-r ${roleColor}`}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-2xl font-display font-bold">⚽</div>
          <div>
            <div className="font-display text-xl tracking-wider">FC UNITED</div>
            <div className="text-xs text-white/60">{roleLabels[user?.role]}</div>
          </div>
        </div>
      </div>
      
      {/* User Info */}
      <div className="p-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${roleColor} flex items-center justify-center font-bold text-sm`}>
            {user?.name?.charAt(0)?.toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium truncate">{user?.name}</div>
            <div className="text-xs text-white/40 truncate">{user?.email}</div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 overflow-y-auto">
        <div className="space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === `/${user?.role}`}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group
                ${isActive ? `bg-gradient-to-r ${roleColor} text-white shadow-lg` : 'text-white/50 hover:text-white hover:bg-white/5'}`
              }
              onClick={() => setSidebarOpen(false)}
            >
              <item.icon size={18} />
              <span className="flex-1">{item.label}</span>
              <FiChevronRight size={14} className="opacity-0 group-hover:opacity-100 transition-opacity" />
            </NavLink>
          ))}
        </div>
      </nav>

      {/* Logout */}
      <div className="p-3 border-t border-white/10">
        <button onClick={handleLogout} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-400 hover:bg-red-500/10 w-full transition-all">
          <FiLogOut size={18} />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 bg-dark-900 border-r border-white/10 flex-shrink-0">
        <Sidebar />
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/60" onClick={() => setSidebarOpen(false)} />
          <div className="relative w-64 bg-dark-900 border-r border-white/10 flex flex-col z-10">
            <button onClick={() => setSidebarOpen(false)} className="absolute top-4 right-4 text-white/50 hover:text-white">
              <FiX size={20} />
            </button>
            <Sidebar />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="h-16 bg-dark-900/80 backdrop-blur-sm border-b border-white/10 flex items-center px-6 gap-4 flex-shrink-0">
          <button className="lg:hidden text-white/50 hover:text-white" onClick={() => setSidebarOpen(true)}>
            <FiMenu size={22} />
          </button>
          <div className="flex-1" />
          <div className="flex items-center gap-3">
            <div className={`px-3 py-1 rounded-full bg-gradient-to-r ${roleColor} text-xs font-medium uppercase tracking-wider`}>
              {roleLabels[user?.role]}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6">
          <div className="animate-fade-in max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
