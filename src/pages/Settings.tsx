import React, { useState, useEffect } from 'react';
import { Bell, User, Shield, Moon, Globe, Phone, Save, Check, Mail, Camera } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';

const STORAGE_KEY = 'medtracker-settings';

interface UserSettings {
  name: string;
  email: string;
  phone: string;
  pushNotifications: boolean;
  smsReminders: boolean;
  language: string;
}

const DEFAULT_SETTINGS: UserSettings = {
  name: '',
  email: '',
  phone: '',
  pushNotifications: true,
  smsReminders: false,
  language: 'English',
};

export function loadUserSettings(): UserSettings {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return { ...DEFAULT_SETTINGS, ...JSON.parse(stored) };
  } catch {}
  return DEFAULT_SETTINGS;
}

const Toggle = ({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
}) => (
  <label className="relative inline-flex items-center cursor-pointer">
    <input type="checkbox" className="sr-only peer" checked={checked} onChange={e => onChange(e.target.checked)} />
    <div className="w-11 h-6 bg-gray-200 dark:bg-gray-700 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600 transition-colors"></div>
  </label>
);

const SettingRow = ({
  icon: Icon,
  label,
  description,
  children,
}: {
  icon: React.ElementType;
  label: string;
  description?: string;
  children: React.ReactNode;
}) => (
  <div className="flex items-center justify-between py-3.5 border-b border-gray-100 dark:border-gray-700 last:border-0">
    <div className="flex items-center gap-3">
      <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center shrink-0">
        <Icon className="w-4 h-4 text-gray-500 dark:text-gray-400" />
      </div>
      <div>
        <p className="text-sm font-medium text-gray-800 dark:text-gray-200">{label}</p>
        {description && <p className="text-xs text-gray-400 mt-0.5">{description}</p>}
      </div>
    </div>
    {children}
  </div>
);

const Settings = () => {
  const { isDark, toggleDark } = useTheme();
  const { showToast } = useToast();
  const { user } = useAuth();
  const [settings, setSettings] = useState<UserSettings>(loadUserSettings);
  const [saved, setSaved] = useState(false);

  const authName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || '';
  const authEmail = user?.email || '';

  const displayName = settings.name || authName;
  const displayEmail = settings.email || authEmail;

  const [profileDraft, setProfileDraft] = useState<Pick<UserSettings, 'name' | 'email' | 'phone'>>({
    name: displayName,
    email: displayEmail,
    phone: settings.phone,
  });

  useEffect(() => {
    setProfileDraft({ name: displayName, email: displayEmail, phone: settings.phone });
  }, [user]);

  const updateSetting = <K extends keyof UserSettings>(key: K, value: UserSettings[K]) => {
    const next = { ...settings, [key]: value };
    setSettings(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const saveProfile = () => {
    const next = { ...settings, ...profileDraft };
    setSettings(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setSaved(true);
    showToast('Profile saved successfully');
    setTimeout(() => setSaved(false), 2000);
  };

  const initials = (profileDraft.name || displayName || 'U')
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Settings</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Manage your profile and preferences</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 lg:col-span-2">
          <h2 className="font-semibold text-gray-900 dark:text-white mb-5">Profile</h2>
          <div className="flex items-center gap-5 mb-6">
            <div className="relative">
              <div className="w-20 h-20 rounded-2xl bg-blue-600 flex items-center justify-center shadow-md shadow-blue-200 dark:shadow-blue-900/40">
                <span className="text-2xl font-bold text-white">{initials}</span>
              </div>
              <button className="absolute -bottom-1 -right-1 w-7 h-7 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg flex items-center justify-center shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                <Camera className="w-3.5 h-3.5 text-gray-500 dark:text-gray-400" />
              </button>
            </div>
            <div>
              <p className="text-xl font-bold text-gray-900 dark:text-white">{displayName}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">{displayEmail}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={profileDraft.name}
                  onChange={e => setProfileDraft(p => ({ ...p, name: e.target.value }))}
                  className="w-full pl-9 pr-3 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1.5">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="email"
                  value={profileDraft.email}
                  onChange={e => setProfileDraft(p => ({ ...p, email: e.target.value }))}
                  className="w-full pl-9 pr-3 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1.5">
                Phone
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="tel"
                  value={profileDraft.phone}
                  onChange={e => setProfileDraft(p => ({ ...p, phone: e.target.value }))}
                  className="w-full pl-9 pr-3 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                />
              </div>
            </div>
          </div>

          <div className="mt-4 flex justify-end">
            <button
              onClick={saveProfile}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                saved
                  ? 'bg-emerald-500 text-white'
                  : 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm shadow-blue-200 dark:shadow-blue-900/40'
              }`}
            >
              {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
              {saved ? 'Saved!' : 'Save Changes'}
            </button>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6">
          <h2 className="font-semibold text-gray-900 dark:text-white mb-4">Notifications</h2>
          <SettingRow icon={Bell} label="Push Notifications" description="Dose reminders on this device">
            <Toggle
              checked={settings.pushNotifications}
              onChange={v => { updateSetting('pushNotifications', v); showToast(`Push notifications ${v ? 'enabled' : 'disabled'}`); }}
            />
          </SettingRow>
          <SettingRow icon={Phone} label="SMS Reminders" description="Text message alerts">
            <Toggle
              checked={settings.smsReminders}
              onChange={v => { updateSetting('smsReminders', v); showToast(`SMS reminders ${v ? 'enabled' : 'disabled'}`); }}
            />
          </SettingRow>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6">
          <h2 className="font-semibold text-gray-900 dark:text-white mb-4">Appearance</h2>
          <SettingRow icon={Moon} label="Dark Mode" description="Switch to dark theme">
            <Toggle
              checked={isDark}
              onChange={() => { toggleDark(); showToast(`${isDark ? 'Light' : 'Dark'} mode enabled`); }}
            />
          </SettingRow>
          <SettingRow icon={Globe} label="Language" description="Display language">
            <select
              value={settings.language}
              onChange={e => { updateSetting('language', e.target.value); showToast('Language updated'); }}
              className="text-sm border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-1.5 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            >
              <option>English</option>
              <option>Spanish</option>
              <option>French</option>
              <option>German</option>
            </select>
          </SettingRow>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 lg:col-span-2">
          <h2 className="font-semibold text-gray-900 dark:text-white mb-4">Privacy & Security</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <SettingRow icon={Shield} label="Two-Factor Auth" description="Extra account security">
              <Toggle checked={false} onChange={() => showToast('2FA setup coming soon', 'info')} />
            </SettingRow>
            <div className="sm:col-span-2 flex gap-3 pt-3.5">
              <button
                onClick={() => showToast('Password change email sent', 'info')}
                className="flex-1 px-4 py-2.5 text-sm font-medium text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950 hover:bg-blue-100 dark:hover:bg-blue-900 rounded-xl transition-colors"
              >
                Change Password
              </button>
              <button
                onClick={() => showToast('Data export started — check your email', 'info')}
                className="flex-1 px-4 py-2.5 text-sm font-medium text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950 hover:bg-blue-100 dark:hover:bg-blue-900 rounded-xl transition-colors"
              >
                Export My Data
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
