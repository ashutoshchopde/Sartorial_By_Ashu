import React, { useState } from 'react';
import {
  Calendar,
  Layers,
  PlusCircle,
  Settings,
  Download,
  WifiOff,
  Smartphone,
  X,
  CheckCircle2,
  Sun,
  Moon,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { UserProfileSelector } from './UserProfileSelector';
import { UserProfile, GenderType } from '../types/wardrobe';

export type ActiveTab = 'planner' | 'closet' | 'upload' | 'dress_codes';

interface NavbarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  itemCount: number;
  activeUser: UserProfile;
  users: UserProfile[];
  onSelectUser: (user: UserProfile) => void;
  onAddUser: (name: string, gender: GenderType, avatarColor: string) => Promise<void>;
  onUpdateUser: (user: UserProfile) => Promise<void>;
  onDeleteUser: (userId: string) => Promise<void>;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onTabChange,
  itemCount,
  activeUser,
  users,
  onSelectUser,
  onAddUser,
  onUpdateUser,
  onDeleteUser,
  theme,
  onToggleTheme,
}) => {
  const { isInstallable, isInstalled, install, isIOS } = usePWAInstall();
  const isOnline = useOnlineStatus();
  const [showInstallModal, setShowInstallModal] = useState(false);

  const handleInstallClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (!accepted) {
        setShowInstallModal(true);
      }
    } else {
      setShowInstallModal(true);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#f8f7f4]/95 dark:bg-slate-950/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4 lg:gap-8 h-16">
            {/* Zone 1: Editorial Wordmark */}
            <button
              type="button"
              onClick={() => onTabChange('planner')}
              className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 hover:opacity-80 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded"
            >
              Sartorial by Ashu
            </button>

            {/* Zone 2: Clean Typography Navigation Links */}
            <nav className="hidden md:flex items-center gap-6 lg:gap-7">
              <button
                type="button"
                onClick={() => onTabChange('planner')}
                className={`relative py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded ${
                  activeTab === 'planner'
                    ? 'text-slate-900 dark:text-white font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <span>Style Studio</span>
                {activeTab === 'planner' && (
                  <span className="absolute left-0 right-0 -bottom-[17px] h-0.5 bg-amber-600 dark:bg-amber-400" />
                )}
              </button>

              <button
                type="button"
                onClick={() => onTabChange('closet')}
                className={`relative py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded ${
                  activeTab === 'closet'
                    ? 'text-slate-900 dark:text-white font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <span>
                  Closet <span className="font-mono tabular-nums text-xs opacity-75">({itemCount})</span>
                </span>
                {activeTab === 'closet' && (
                  <span className="absolute left-0 right-0 -bottom-[17px] h-0.5 bg-amber-600 dark:bg-amber-400" />
                )}
              </button>

              <button
                type="button"
                onClick={() => onTabChange('dress_codes')}
                className={`relative py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded ${
                  activeTab === 'dress_codes'
                    ? 'text-slate-900 dark:text-white font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <span>Dress Codes</span>
                {activeTab === 'dress_codes' && (
                  <span className="absolute left-0 right-0 -bottom-[17px] h-0.5 bg-amber-600 dark:bg-amber-400" />
                )}
              </button>

              {!isInstalled && (
                <button
                  type="button"
                  onClick={handleInstallClick}
                  className="py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-amber-700 dark:hover:text-amber-400 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded"
                  title="Install on Android or iPhone"
                >
                  {isInstallable ? <Download className="w-3.5 h-3.5" /> : <Smartphone className="w-3.5 h-3.5" />}
                  <span>{isInstallable ? 'Install App' : 'Phone App'}</span>
                </button>
              )}
            </nav>

            {/* Zone 3: Profile Switcher, Theme Toggle & Primary Upload CTA */}
            <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
              {!isOnline && (
                <span className="hidden lg:inline-flex items-center gap-1 text-xs text-amber-700 dark:text-amber-400 font-medium whitespace-nowrap">
                  <WifiOff className="w-3.5 h-3.5" />
                  <span>Offline</span>
                </span>
              )}

              <UserProfileSelector
                activeUser={activeUser}
                users={users}
                itemCount={itemCount}
                onSelectUser={onSelectUser}
                onAddUser={onAddUser}
                onUpdateUser={onUpdateUser}
                onDeleteUser={onDeleteUser}
              />

              <button
                type="button"
                onClick={onToggleTheme}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                title={theme === 'dark' ? 'Switch to Light Atelier' : 'Switch to Dark Evening'}
                aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              >
                {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={() => onTabChange('upload')}
                className="flex items-center gap-1.5 px-3.5 sm:px-4 min-h-[40px] text-xs font-semibold rounded-xl bg-slate-900 hover:bg-slate-800 text-white dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400 transition-all active:scale-[0.98] whitespace-nowrap shrink-0 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
              >
                <PlusCircle className="w-4 h-4" />
                <span className="hidden sm:inline">Add Garments</span>
                <span className="sm:hidden">Add</span>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Bottom Navigation Bar */}
        <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 px-2">
          <div className="grid grid-cols-4 items-center h-14">
            <button
              type="button"
              onClick={() => onTabChange('planner')}
              className={`min-h-[44px] flex flex-col items-center justify-center transition-colors ${
                activeTab === 'planner' ? 'text-amber-600 dark:text-amber-400' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Calendar className="w-5 h-5" />
              <span className="text-[10px] font-medium tracking-tight mt-0.5">Studio</span>
            </button>

            <button
              type="button"
              onClick={() => onTabChange('closet')}
              className={`min-h-[44px] flex flex-col items-center justify-center transition-colors ${
                activeTab === 'closet' ? 'text-amber-600 dark:text-amber-400' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Layers className="w-5 h-5" />
              <span className="text-[10px] font-medium tracking-tight mt-0.5">Closet ({itemCount})</span>
            </button>

            <button
              type="button"
              onClick={() => onTabChange('upload')}
              className={`min-h-[44px] flex flex-col items-center justify-center transition-colors ${
                activeTab === 'upload' ? 'text-amber-600 dark:text-amber-400' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <PlusCircle className="w-5 h-5" />
              <span className="text-[10px] font-medium tracking-tight mt-0.5">Add</span>
            </button>

            <button
              type="button"
              onClick={() => onTabChange('dress_codes')}
              className={`min-h-[44px] flex flex-col items-center justify-center transition-colors ${
                activeTab === 'dress_codes' ? 'text-amber-600 dark:text-amber-400' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Settings className="w-5 h-5" />
              <span className="text-[10px] font-medium tracking-tight mt-0.5">Codes</span>
            </button>
          </div>
        </div>
      </header>

      {/* Phone Install / Offline PWA Guide Modal */}
      {showInstallModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Install Sartorial by Ashu on Your Phone
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowInstallModal(false)}
                className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                aria-label="Close install guide"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs text-slate-700 dark:text-slate-300">
              <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/50 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-emerald-900 dark:text-emerald-300 block mb-0.5">
                    Works 100% Offline as an Installed Phone App (WebAPK)
                  </strong>
                  <span>
                    Once added to your phone from Chrome or Safari, all your garments, photos, and outfit calculations run offline inside a standalone full-screen app icon.
                  </span>
                </div>
              </div>

              {isIOS ? (
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-1.5">
                  <h4 className="font-bold text-slate-900 dark:text-white">iPhone / iPad (Safari):</h4>
                  <ol className="list-decimal list-inside space-y-1">
                    <li>Open the published app link directly in <strong>Safari</strong>.</li>
                    <li>Tap the <strong>Share</strong> icon at the bottom of Safari.</li>
                    <li>Scroll down and tap <strong>Add to Home Screen</strong>.</li>
                  </ol>
                </div>
              ) : (
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-1.5">
                  <h4 className="font-bold text-slate-900 dark:text-white">Android (Chrome — Direct WebAPK Install):</h4>
                  <ol className="list-decimal list-inside space-y-1">
                    <li>Open the deployed <strong>Shared App URL</strong> directly in <strong>Google Chrome</strong>.</li>
                    <li>Tap the <strong>⋮ (three dots)</strong> menu in the top-right corner.</li>
                    <li>Tap <strong>Install app</strong> (or <strong>Add to Home screen</strong> → <strong>Install</strong>).</li>
                  </ol>
                </div>
              )}

              <div className="p-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50 space-y-1">
                <h4 className="font-bold text-amber-900 dark:text-amber-300">Need a signed .APK file for sideloading?</h4>
                <p className="text-[11px] text-amber-900/80 dark:text-amber-200/80 leading-relaxed">
                  After publishing this PWA, you can generate an Android <code>.apk</code> via <strong>pwabuilder.com</strong> using your Shared App URL, or wrap <code>npm run build</code> locally with Capacitor.
                </p>
              </div>
            </div>

            <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 flex justify-end">
              <button
                type="button"
                onClick={() => setShowInstallModal(false)}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
