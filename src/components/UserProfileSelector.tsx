import React, { useState } from 'react';
import { User, Users, Plus, Check, Edit2, Trash2, ChevronDown, Sparkles, X } from 'lucide-react';
import { UserProfile, GenderType } from '../types/wardrobe';

interface UserProfileSelectorProps {
  activeUser: UserProfile;
  users: UserProfile[];
  itemCount: number;
  onSelectUser: (user: UserProfile) => void;
  onAddUser: (name: string, gender: GenderType, avatarColor: string) => Promise<void>;
  onUpdateUser: (user: UserProfile) => Promise<void>;
  onDeleteUser: (userId: string) => Promise<void>;
}

const COLOR_CHOICES = [
  '#1e3a8a', // Oxford Navy
  '#b45309', // Amber / Cognac
  '#0f172a', // Obsidian Slate
  '#065f46', // Emerald Forest
  '#831843', // Burgundy Maroon
  '#581c87', // Deep Royal Purple
  '#c2410c', // Terracotta Rust
];

export const UserProfileSelector: React.FC<UserProfileSelectorProps> = ({
  activeUser,
  users,
  itemCount,
  onSelectUser,
  onAddUser,
  onUpdateUser,
  onDeleteUser,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserProfile | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Form states for new user
  const [newName, setNewName] = useState('');
  const [newGender, setNewGender] = useState<GenderType>('male');
  const [newColor, setNewColor] = useState(COLOR_CHOICES[0]);

  const handleCreateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    await onAddUser(newName.trim(), newGender, newColor);
    setNewName('');
    setNewGender('male');
    setNewColor(COLOR_CHOICES[0]);
    setIsAddModalOpen(false);
    setIsOpen(false);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser || !editingUser.name.trim()) return;

    await onUpdateUser(editingUser);
    setEditingUser(null);
  };

  return (
    <div className="relative">
      {/* Trigger Button */}
      <button
        onClick={() => {
          setIsOpen(!isOpen);
          setConfirmDeleteId(null);
        }}
        className="flex items-center gap-2 px-2.5 sm:px-3 min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-left shadow-xs group"
        title="Switch user wardrobe profile"
      >
        <div
          className="w-7 h-7 rounded-lg text-white font-bold text-xs flex items-center justify-center shrink-0"
          style={{ backgroundColor: activeUser.avatarColor || '#1e3a8a' }}
        >
          {activeUser.name.charAt(0).toUpperCase()}
        </div>

        <div className="flex flex-col leading-tight">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-semibold text-slate-900 dark:text-white max-w-[96px] sm:max-w-[124px] truncate">
              {activeUser.name}
            </span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
              {activeUser.gender === 'female' ? '♀' : '♂'}
            </span>
          </div>
          <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono tabular-nums whitespace-nowrap">
            {itemCount} {itemCount === 1 ? 'piece' : 'pieces'}
          </span>
        </div>

        <ChevronDown className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200 transition-transform" />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => {
              setIsOpen(false);
              setConfirmDeleteId(null);
            }}
          />
          <div className="absolute right-0 mt-2 w-72 sm:w-80 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 p-3 z-50 animate-fade-in space-y-3">
            <div className="px-2 py-1 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-white">Wardrobe Profiles</h4>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">
                  Men &amp; Women accounts with separate closets
                </p>
              </div>
              <button
                onClick={() => {
                  setIsAddModalOpen(true);
                  setIsOpen(false);
                  setConfirmDeleteId(null);
                }}
                className="flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 hover:bg-amber-100 dark:hover:bg-amber-900/50"
              >
                <Plus className="w-3 h-3" />
                <span>New</span>
              </button>
            </div>

            {/* List of Users */}
            <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
              {users.map((u) => {
                const isActive = u.id === activeUser.id;
                const isConfirming = confirmDeleteId === u.id;
                return (
                  <div
                    key={u.id}
                    className={`p-2 rounded-xl border transition-all ${
                      isActive
                        ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-300 dark:border-amber-800/60 shadow-xs'
                        : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <button
                        onClick={() => {
                          onSelectUser(u);
                          setIsOpen(false);
                          setConfirmDeleteId(null);
                        }}
                        className="flex items-center gap-2.5 flex-1 text-left min-w-0"
                      >
                        <div
                          className="w-7 h-7 rounded-lg text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-xs"
                          style={{ backgroundColor: u.avatarColor || '#1e3a8a' }}
                        >
                          {u.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="truncate min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                              {u.name}
                            </span>
                            <span
                              className={`text-[9px] font-semibold px-1 rounded ${
                                u.gender === 'female'
                                  ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                                  : 'bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                              }`}
                            >
                              {u.gender === 'female' ? '♀ Female' : '♂ Male'}
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-400">
                            {isActive ? 'Current Active Closet' : 'Click to switch'}
                          </span>
                        </div>
                      </button>

                      <div className="flex items-center gap-1 shrink-0 ml-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingUser(u);
                            setIsOpen(false);
                            setConfirmDeleteId(null);
                          }}
                          className="p-1 text-slate-400 hover:text-amber-600 dark:hover:text-amber-400 rounded"
                          title="Edit profile"
                        >
                          <Edit2 className="w-3 h-3" />
                        </button>
                        {users.length > 1 && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setConfirmDeleteId(isConfirming ? null : u.id);
                            }}
                            className="p-1 text-slate-400 hover:text-red-600 dark:hover:text-red-400 rounded"
                            title="Delete profile"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>

                    {isConfirming && (
                      <div className="mt-2 pt-2 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2 text-[11px]">
                        <span className="text-red-600 dark:text-red-400 font-medium">
                          Delete {u.name}&apos;s closet?
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setConfirmDeleteId(null);
                            }}
                            className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-medium"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setConfirmDeleteId(null);
                              onDeleteUser(u.id);
                            }}
                            className="px-2 py-0.5 rounded bg-red-600 text-white font-semibold hover:bg-red-700"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}

      {/* Add New Profile Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 w-full max-w-sm rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Add Wardrobe Profile</h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateProfile} className="space-y-4">
              {/* Name Input */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  User Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ashutosh, Priya, David"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-amber-500 font-medium"
                />
              </div>

              {/* Gender Selector: Male / Female */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Select Gender
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setNewGender('male')}
                    className={`flex items-center justify-center gap-2 p-2.5 rounded-xl border text-xs font-bold transition-all ${
                      newGender === 'male'
                        ? 'bg-blue-50 dark:bg-blue-950/50 border-blue-500 text-blue-700 dark:text-blue-300 ring-2 ring-blue-400/30'
                        : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50'
                    }`}
                  >
                    <span>♂</span>
                    <span>Male</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setNewGender('female')}
                    className={`flex items-center justify-center gap-2 p-2.5 rounded-xl border text-xs font-bold transition-all ${
                      newGender === 'female'
                        ? 'bg-rose-50 dark:bg-rose-950/50 border-rose-500 text-rose-700 dark:text-rose-300 ring-2 ring-rose-400/30'
                        : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50'
                    }`}
                  >
                    <span>♀</span>
                    <span>Female</span>
                  </button>
                </div>
              </div>

              {/* Avatar Color Picker */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Profile Color
                </label>
                <div className="flex items-center gap-2">
                  {COLOR_CHOICES.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setNewColor(color)}
                      className={`w-6 h-6 rounded-full transition-transform ${
                        newColor === color ? 'scale-125 ring-2 ring-offset-2 ring-amber-500' : 'hover:scale-110'
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-3.5 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!newName.trim()}
                  className="px-4 py-2 text-xs font-semibold rounded-xl bg-amber-600 hover:bg-amber-700 text-white shadow-sm transition-all disabled:opacity-50"
                >
                  Create Closet Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Profile Modal */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 w-full max-w-sm rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Edit Profile</h3>
              <button
                onClick={() => setEditingUser(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  User Name
                </label>
                <input
                  type="text"
                  required
                  value={editingUser.name}
                  onChange={(e) => setEditingUser({ ...editingUser, name: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-amber-500 font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Gender
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingUser({ ...editingUser, gender: 'male' })}
                    className={`flex items-center justify-center gap-2 p-2 rounded-xl border text-xs font-bold ${
                      editingUser.gender === 'male'
                        ? 'bg-blue-50 border-blue-500 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300 ring-2 ring-blue-400/30'
                        : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <span>♂ Male</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setEditingUser({ ...editingUser, gender: 'female' })}
                    className={`flex items-center justify-center gap-2 p-2 rounded-xl border text-xs font-bold ${
                      editingUser.gender === 'female'
                        ? 'bg-rose-50 border-rose-500 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300 ring-2 ring-rose-400/30'
                        : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <span>♀ Female</span>
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="px-3.5 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold rounded-xl bg-amber-600 hover:bg-amber-700 text-white shadow-sm transition-all"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
