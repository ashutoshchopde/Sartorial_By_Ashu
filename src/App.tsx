import React, { useState, useEffect, Component, ErrorInfo, ReactNode } from 'react';
import { Navbar, ActiveTab } from './components/Navbar';
import { WeeklyPlanner } from './components/WeeklyPlanner';
import { ClosetView } from './components/ClosetView';
import { UploadModal } from './components/UploadModal';
import { DressCodeSettings } from './components/DressCodeSettings';
import { wardrobeDb, DEFAULT_DRESS_CODES, DEFAULT_WEEKLY_SCHEDULE, DEFAULT_USER, STORAGE_KEYS } from './services/indexedDb';
import { getSampleCapsuleForUser } from './services/sampleData';
import { WardrobeItem, DaySchedule, DressCode, UserProfile, GenderType } from './types/wardrobe';
import { RefreshCw, AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
  onReset: () => Promise<void>;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  isResetting: boolean;
  resetError: string | null;
}

class WardrobeErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null, isResetting: false, resetError: null };
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Wardrobe UI Error Boundary caught an error:', error, errorInfo);
  }

  private handleResetClick = async () => {
    this.setState({ isResetting: true, resetError: null });
    try {
      await this.props.onReset();
      this.setState({ hasError: false, error: null, isResetting: false, resetError: null });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to reset persisted wardrobe data.';
      this.setState({ isResetting: false, resetError: message });
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-6 text-center">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 max-w-md w-full shadow-lg">
            <div className="w-12 h-12 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Wardrobe Interface Reload</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 mb-5">
              A full state reset is needed to synchronize your offline wardrobe, favorites, schedule, and dress code rules.
            </p>
            {this.state.resetError && (
              <div
                role="alert"
                className="mb-4 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-3.5 py-2.5 text-left text-xs text-red-700 dark:text-red-300"
              >
                <span className="font-semibold">Reset failed: </span>
                {this.state.resetError}
              </div>
            )}
            <button
              type="button"
              disabled={this.state.isResetting}
              onClick={this.handleResetClick}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 disabled:cursor-not-allowed text-white dark:bg-amber-500 dark:text-slate-950 font-semibold text-xs shadow-sm transition-all"
            >
              <RotateCcw className={`w-4 h-4 ${this.state.isResetting ? 'animate-spin' : ''}`} />
              <span>{this.state.isResetting ? 'Resetting Persisted Data...' : 'Reset & Synchronize Wardrobe'}</span>
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('planner');
  const [users, setUsers] = useState<UserProfile[]>([DEFAULT_USER]);
  const [activeUser, setActiveUser] = useState<UserProfile>(DEFAULT_USER);
  const [wardrobeItems, setWardrobeItems] = useState<WardrobeItem[]>([]);
  const [allWardrobeItems, setAllWardrobeItems] = useState<WardrobeItem[]>([]);
  const [schedule, setSchedule] = useState<DaySchedule[]>(DEFAULT_WEEKLY_SCHEDULE);
  const [dressCodes, setDressCodes] = useState<DressCode[]>(DEFAULT_DRESS_CODES);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [initialPinnedItem, setInitialPinnedItem] = useState<{ item: WardrobeItem; nonce: number } | null>(null);
  const [resetNonce, setResetNonce] = useState(0);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.THEME) === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, theme);
    } catch {
      // ignore storage failure
    }
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleStyleAroundItem = (item: WardrobeItem) => {
    setInitialPinnedItem({ item, nonce: Date.now() });
    setActiveTab('planner');
  };

  const syncAllItems = async (currentUserId: string) => {
    const all = await wardrobeDb.getAllItems();
    setAllWardrobeItems(all);
    setWardrobeItems(all.filter((i) => (i.userId || DEFAULT_USER.id) === currentUserId));
  };

  // Load user profiles and initial data
  const loadInitialData = async (options?: { throwOnError?: boolean }) => {
    try {
      const userProfiles = await wardrobeDb.getUserProfiles();
      setUsers(userProfiles);

      let savedActiveId: string | null = null;
      try {
        savedActiveId = localStorage.getItem(STORAGE_KEYS.ACTIVE_USER_ID);
      } catch {
        savedActiveId = null;
      }
      const current = userProfiles.find((u) => u.id === savedActiveId) || userProfiles[0] || DEFAULT_USER;
      setActiveUser(current);

      const [all, sched, codes] = await Promise.all([
        wardrobeDb.getAllItems(),
        wardrobeDb.getSchedule(current.id),
        wardrobeDb.getDressCodes(),
      ]);

      setAllWardrobeItems(all || []);
      setWardrobeItems((all || []).filter((i) => (i.userId || DEFAULT_USER.id) === current.id));
      setSchedule(sched && sched.length > 0 ? sched : DEFAULT_WEEKLY_SCHEDULE);
      setDressCodes(codes && codes.length > 0 ? codes : DEFAULT_DRESS_CODES);
    } catch (err) {
      console.error('Failed to load initial data:', err);
      if (options?.throwOnError) {
        throw err instanceof Error ? err : new Error(String(err));
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  // When active user switches, load that user's wardrobe & schedule
  const handleSelectUser = async (user: UserProfile) => {
    setActiveUser(user);
    try {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_USER_ID, user.id);
    } catch {
      // ignore storage failure
    }
    try {
      const [all, sched] = await Promise.all([
        wardrobeDb.getAllItems(),
        wardrobeDb.getSchedule(user.id),
      ]);
      setAllWardrobeItems(all || []);
      setWardrobeItems((all || []).filter((i) => (i.userId || DEFAULT_USER.id) === user.id));
      setSchedule(sched && sched.length > 0 ? sched : DEFAULT_WEEKLY_SCHEDULE);
    } catch (err) {
      console.error('Failed to load data for switched user:', err);
    }
  };

  const handleAddUser = async (name: string, gender: GenderType, avatarColor: string) => {
    const newUser: UserProfile = {
      id: `user_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      name,
      gender,
      avatarColor,
      createdAt: Date.now(),
    };

    try {
      await wardrobeDb.saveUserProfile(newUser);
      const updatedUsers = await wardrobeDb.getUserProfiles();
      setUsers(updatedUsers);
      await handleSelectUser(newUser);
    } catch (err) {
      console.error('Failed to add user profile:', err);
    }
  };

  const handleUpdateUser = async (updated: UserProfile) => {
    try {
      await wardrobeDb.saveUserProfile(updated);
      const updatedUsers = await wardrobeDb.getUserProfiles();
      setUsers(updatedUsers);
      if (activeUser.id === updated.id) {
        setActiveUser(updated);
      }
    } catch (err) {
      console.error('Failed to update user profile:', err);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    try {
      await wardrobeDb.deleteUserProfile(userId);
      const remainingUsers = await wardrobeDb.getUserProfiles();
      setUsers(remainingUsers);
      if (activeUser.id === userId && remainingUsers.length > 0) {
        await handleSelectUser(remainingUsers[0]);
      } else {
        await syncAllItems(activeUser.id);
      }
    } catch (err) {
      console.error('Failed to delete user profile:', err);
    }
  };

  const handleResetDefaults = async () => {
    await wardrobeDb.resetToDefaults();
    setTheme('light');
    setActiveTab('planner');
    setInitialPinnedItem(null);
    setIsUploadOpen(false);
    setResetNonce((n) => n + 1);
    await loadInitialData({ throwOnError: true });
  };

  const handleSaveItems = async (newItems: WardrobeItem[]) => {
    try {
      const itemsWithUser = newItems.map((i) => ({ ...i, userId: activeUser.id }));
      await wardrobeDb.addMultipleItems(itemsWithUser);
      await syncAllItems(activeUser.id);
    } catch (err) {
      console.error('Error saving items:', err);
    }
  };

  const handleDeleteItem = async (id: string) => {
    try {
      await wardrobeDb.deleteItem(id);
      setWardrobeItems((prev) => prev.filter((i) => i.id !== id));
      setAllWardrobeItems((prev) => prev.filter((i) => i.id !== id));
    } catch (err) {
      console.error('Error deleting item:', err);
    }
  };

  const handleUpdateItem = async (item: WardrobeItem) => {
    try {
      await wardrobeDb.updateItem(item);
      setWardrobeItems((prev) => prev.map((i) => (i.id === item.id ? item : i)));
      setAllWardrobeItems((prev) => prev.map((i) => (i.id === item.id ? item : i)));
    } catch (err) {
      console.error('Error updating item:', err);
    }
  };

  const handleUpdateDaySchedule = async (updatedDay: DaySchedule) => {
    try {
      await wardrobeDb.saveDaySchedule(updatedDay, activeUser.id);
      setSchedule((prev) => prev.map((s) => (s.dayOfWeek === updatedDay.dayOfWeek ? updatedDay : s)));
    } catch (err) {
      console.error('Error saving schedule day:', err);
    }
  };

  const handleSaveDressCode = async (updatedCode: DressCode) => {
    try {
      await wardrobeDb.saveDressCode(updatedCode);
      setDressCodes((prev) => prev.map((c) => (c.id === updatedCode.id ? updatedCode : c)));
    } catch (err) {
      console.error('Error saving dress code:', err);
    }
  };

  const handleMarkWorn = async (itemIds: string[]) => {
    try {
      for (const id of itemIds) {
        await wardrobeDb.incrementWearCount(id);
      }
      await syncAllItems(activeUser.id);
    } catch (err) {
      console.error('Error marking items worn:', err);
    }
  };

  const handleLoadSampleCapsuleForUser = async (targetUser: UserProfile = activeUser) => {
    try {
      const sampleItems = getSampleCapsuleForUser(targetUser.gender, targetUser.id);
      await wardrobeDb.addMultipleItems(sampleItems);
      await syncAllItems(activeUser.id);
    } catch (err) {
      console.error('Error loading sample capsule:', err);
    }
  };

  const handleLoadSampleCapsulesForCouple = async (maleUser: UserProfile, femaleUser: UserProfile) => {
    try {
      const maleSamples = getSampleCapsuleForUser('male', maleUser.id);
      const femaleSamples = getSampleCapsuleForUser('female', femaleUser.id);
      await wardrobeDb.addMultipleItems([...maleSamples, ...femaleSamples]);
      await syncAllItems(activeUser.id);
    } catch (err) {
      console.error('Error loading couple sample capsules:', err);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#f8f7f4] dark:bg-slate-950 flex flex-col items-center justify-center p-4">
        <div className="flex items-center gap-3 text-slate-700 dark:text-slate-300 text-sm font-semibold">
          <RefreshCw className="w-5 h-5 animate-spin text-amber-600" />
          <span>Opening Sartorial by Ashu...</span>
        </div>
      </div>
    );
  }

  return (
    <WardrobeErrorBoundary onReset={handleResetDefaults}>
      <div className="min-h-screen bg-[#f8f7f4] dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col pb-20 md:pb-8 transition-colors duration-200">
        {/* Top Navbar with Profile Switcher */}
        <Navbar
          activeTab={activeTab}
          onTabChange={(tab) => {
            if (tab === 'upload') {
              setIsUploadOpen(true);
            } else {
              setActiveTab(tab);
            }
          }}
          itemCount={wardrobeItems.length}
          activeUser={activeUser}
          users={users}
          onSelectUser={handleSelectUser}
          onAddUser={handleAddUser}
          onUpdateUser={handleUpdateUser}
          onDeleteUser={handleDeleteUser}
          theme={theme}
          onToggleTheme={handleToggleTheme}
        />

        {/* Main Container */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {activeTab === 'planner' && (
            <WeeklyPlanner
              key={`planner_${resetNonce}`}
              schedule={schedule}
              dressCodes={dressCodes}
              wardrobeItems={wardrobeItems}
              allWardrobeItems={allWardrobeItems}
              activeUser={activeUser}
              users={users}
              onSelectUser={handleSelectUser}
              onAddUser={handleAddUser}
              onUpdateDaySchedule={handleUpdateDaySchedule}
              onMarkWorn={handleMarkWorn}
              onOpenUpload={() => setIsUploadOpen(true)}
              onLoadSampleCapsuleForUser={handleLoadSampleCapsuleForUser}
              onLoadSampleCapsulesForCouple={handleLoadSampleCapsulesForCouple}
              initialPinnedItem={initialPinnedItem}
            />
          )}

          {activeTab === 'closet' && (
            <ClosetView
              items={wardrobeItems}
              activeUser={activeUser}
              onDeleteItem={handleDeleteItem}
              onUpdateItem={handleUpdateItem}
              onOpenUpload={() => setIsUploadOpen(true)}
              onLoadSampleCapsule={() => handleLoadSampleCapsuleForUser(activeUser)}
              onStyleAroundItem={handleStyleAroundItem}
            />
          )}

          {activeTab === 'dress_codes' && (
            <DressCodeSettings
              dressCodes={dressCodes}
              schedule={schedule}
              onSaveDressCode={handleSaveDressCode}
              onSaveSchedule={handleUpdateDaySchedule}
            />
          )}
        </main>

        {/* Upload Modal (Triggerable from everywhere, bound to activeUser) */}
        <UploadModal
          isOpen={isUploadOpen}
          onClose={() => setIsUploadOpen(false)}
          onSaveItems={handleSaveItems}
          activeUser={activeUser}
        />
      </div>
    </WardrobeErrorBoundary>
  );
}
