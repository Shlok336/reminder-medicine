import React, { useState } from 'react';
import { Calendar, LayoutDashboard, PlusCircle, Settings, Bell, BarChart2, Sun, Moon, LogOut } from 'lucide-react';
import { useMedicineContext } from '../context/MedicineContext';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { loadUserSettings } from '../pages/Settings';

interface SidebarProps {
  onAddMedicine: () => void;
  onPageChange: (page: string) => void;
  currentPage: string;
}

const ThemeToggle: React.FC = () => {
  const { isDark, toggleDark } = useTheme();
  const [animating, setAnimating] = useState(false);

  const handleToggle = () => {
    setAnimating(true);
    toggleDark();
    setTimeout(() => setAnimating(false), 500);
  };

  return (
    <div className="px-1 mb-4">
      <p className="text-[10px] font-semibold uppercase tracking-widest text-gray-400 dark:text-gray-600 mb-2 px-1">
        Appearance
      </p>
      <button
        onClick={handleToggle}
        className="theme-toggle-track w-full flex items-center px-1"
        aria-label="Toggle dark mode"
      >
        <div className={`theme-toggle-thumb ${isDark ? 'theme-toggle-thumb-dark' : 'theme-toggle-thumb-light'}`}>
          <span className={`${animating ? 'animate-[iconSpin_0.5s_cubic-bezier(0.4,0,0.2,1)]' : ''}`}>
            {isDark
              ? <Moon className="w-4 h-4 text-white" />
              : <Sun className="w-4 h-4 text-white" />
            }
          </span>
        </div>
        <span
          className={`flex-1 text-center text-xs font-semibold tracking-wide transition-all duration-300 ${
            isDark
              ? 'text-sky-300 pr-1'
              : 'text-amber-600 pl-8'
          }`}
        >
          {isDark ? 'Dark Mode' : 'Light Mode'}
        </span>
      </button>
    </div>
  );
};

const Sidebar: React.FC<SidebarProps> = ({ onAddMedicine, onPageChange, currentPage }) => {
  const { medicines, getTodayStats } = useMedicineContext();
  const { user, signOut } = useAuth();
  const stats = getTodayStats();
  const activeMedicines = medicines.filter(m => m.active).length;
  const userSettings = loadUserSettings();

  const NavButton = ({ id, icon: Icon, label }: { id: string; icon: React.ElementType; label: string }) => {
    const isActive = currentPage === id;
    return (
      <button
        onClick={() => onPageChange(id)}
        className={`flex items-center gap-3 w-full px-4 py-2.5 rounded-xl transition-all text-sm font-medium ${
          isActive
            ? 'nav-active text-white'
            : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/[0.05] hover:text-gray-900 dark:hover:text-gray-100'
        }`}
      >
        <Icon
          className={`shrink-0 ${isActive ? 'text-white' : 'text-gray-400 dark:text-gray-500'}`}
          style={{ width: 18, height: 18 }}
        />
        {label}
      </button>
    );
  };

  const displayName = userSettings.name || user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User';
  const displayEmail = userSettings.email || user?.email || '';
  const initials = displayName
    .split(' ')
    .map((n: string) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <aside className="sidebar-premium w-64 flex flex-col p-5 shrink-0 relative z-10">
      {/* Logo */}
      <div className="flex items-center gap-3 mb-8">
        <div className="logo-icon-glow w-10 h-10 rounded-xl flex items-center justify-center shrink-0">
          <Bell className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-base font-bold text-gray-900 dark:text-white leading-tight tracking-tight">
            MedTracker
          </h1>
          <p className="text-[11px] text-gray-400 dark:text-sky-400/60 font-medium">Stay on schedule</p>
        </div>
      </div>

      {/* Add Medicine Button */}
      <button
        onClick={onAddMedicine}
        className="add-btn-premium w-full flex items-center justify-center gap-2 px-4 py-2.5 text-white rounded-xl font-medium text-sm mb-6"
      >
        <PlusCircle className="w-4 h-4 shrink-0" />
        Add Medicine
      </button>

      {/* Nav */}
      <nav className="space-y-1">
        <NavButton id="dashboard" icon={LayoutDashboard} label="Dashboard" />
        <NavButton id="calendar" icon={Calendar} label="Calendar" />
        <NavButton id="reminders" icon={Bell} label="Reminders" />
        <NavButton id="reports" icon={BarChart2} label="Reports" />
        <NavButton id="settings" icon={Settings} label="Settings" />
      </nav>

      {/* Divider */}
      <div className="h-px bg-gray-100 dark:bg-white/[0.05] my-4" />

      {/* Theme Toggle */}
      <ThemeToggle />

      {/* Divider */}
      <div className="h-px bg-gray-100 dark:bg-white/[0.05] mb-4" />

      {/* User Card */}
      <div className="user-card-glass rounded-xl p-4">
        <div className="flex items-center gap-2.5 mb-3">
          <div className="avatar-gradient w-8 h-8 rounded-lg flex items-center justify-center shrink-0">
            <span className="text-xs font-bold text-white">{initials}</span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate leading-tight">
              {displayName}
            </p>
            <p className="text-[10px] text-gray-400 dark:text-sky-400/50 font-medium truncate">
              {displayEmail}
            </p>
          </div>
          <button
            onClick={() => signOut()}
            title="Sign out"
            className="ml-1 p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all duration-200 shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="space-y-1.5 pt-2.5 border-t border-gray-200 dark:border-white/[0.06]">
          <div className="flex justify-between items-center">
            <span className="text-[11px] text-gray-500 dark:text-gray-500">Total medicines</span>
            <span className="text-[11px] font-bold text-gray-900 dark:text-gray-200">{medicines.length}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-[11px] text-gray-500 dark:text-gray-500">Active</span>
            <span className="text-[11px] font-bold text-blue-600 dark:text-sky-400">{activeMedicines}</span>
          </div>
          {stats.total > 0 && (
            <div className="flex justify-between items-center">
              <span className="text-[11px] text-gray-500 dark:text-gray-500">Today's doses</span>
              <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                {stats.completed}/{stats.total}
              </span>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
