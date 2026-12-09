import React, { useState } from 'react';
import { Settings, ShieldCheck, Check, Sparkles, RefreshCw } from 'lucide-react';
import { DressCode, DaySchedule, FormalityLevel } from '../types/wardrobe';

interface DressCodeSettingsProps {
  dressCodes: DressCode[];
  schedule: DaySchedule[];
  onSaveDressCode: (dressCode: DressCode) => Promise<void>;
  onSaveSchedule: (schedule: DaySchedule) => Promise<void>;
}

export const DressCodeSettings: React.FC<DressCodeSettingsProps> = ({
  dressCodes,
  schedule,
  onSaveDressCode,
  onSaveSchedule,
}) => {
  const [selectedCodeId, setSelectedCodeId] = useState<string>(dressCodes[0]?.id || 'business_formal');
  const [editingCode, setEditingCode] = useState<DressCode | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const activeCode = dressCodes.find((c) => c.id === selectedCodeId) || dressCodes[0];

  const handleStartEdit = (code: DressCode) => {
    setEditingCode({ ...code });
  };

  const handleSave = async () => {
    if (!editingCode) return;
    await onSaveDressCode(editingCode);
    setEditingCode(null);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2500);
  };

  const handleDayThemeChange = async (dayOfWeek: number, newCodeId: string) => {
    const dayItem = schedule.find((s) => s.dayOfWeek === dayOfWeek);
    if (!dayItem) return;

    await onSaveSchedule({
      ...dayItem,
      dressCodeId: newCodeId,
      customOutfit: undefined,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-sm">
        <h1 className="font-display text-2xl font-semibold text-slate-900 dark:text-white tracking-tight">
          Dress Code &amp; Day Themes
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Customize which dress code applies to each day of the week, and adjust formality and styling rules.
        </p>
      </div>

      {/* 7 Days Schedule Configuration */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
          Weekly Day Assignments
        </h2>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {schedule.map((day) => {
            const currentCode = dressCodes.find((c) => c.id === day.dressCodeId);

            return (
              <div
                key={day.dayOfWeek}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-slate-900 dark:text-white w-24">
                    {day.dayName}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {currentCode?.name || 'Default'}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={day.dressCodeId}
                    onChange={(e) => handleDayThemeChange(day.dayOfWeek, e.target.value)}
                    className="px-3 py-1.5 min-h-[38px] text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                  >
                    {dressCodes.map((code) => (
                      <option key={code.id} value={code.id}>
                        {code.name} ({code.targetFormality.replace('_', ' ')})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Dress Code Definitions Details */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Dress Code Style Rules
          </h2>
          {saveSuccess && (
            <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
              <Check className="w-3.5 h-3.5" /> Rule saved
            </span>
          )}
        </div>

        {/* Code Tabs */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl overflow-x-auto">
          {dressCodes.map((code) => (
            <button
              key={code.id}
              type="button"
              onClick={() => {
                setSelectedCodeId(code.id);
                setEditingCode(null);
              }}
              className={`px-3.5 py-1.5 min-h-[36px] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                selectedCodeId === code.id
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {code.name}
            </button>
          ))}
        </div>

        {/* Active Code Inspector */}
        {activeCode && (
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">{activeCode.name}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{activeCode.description}</p>
              </div>

              {!editingCode && (
                <button
                  onClick={() => handleStartEdit(activeCode)}
                  className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Edit Rules
                </button>
              )}
            </div>

            {editingCode ? (
              <div className="space-y-3 pt-3 border-t border-slate-200 dark:border-slate-700">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Target Formality
                  </label>
                  <select
                    value={editingCode.targetFormality}
                    onChange={(e) =>
                      setEditingCode({ ...editingCode, targetFormality: e.target.value as FormalityLevel })
                    }
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="formal">Formal</option>
                    <option value="smart_casual">Smart Casual</option>
                    <option value="casual">Casual</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Styling Vibe Description
                  </label>
                  <input
                    type="text"
                    value={editingCode.recommendedVibe}
                    onChange={(e) => setEditingCode({ ...editingCode, recommendedVibe: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="checkbox"
                    id="beltMatch"
                    checked={editingCode.requireBeltMatch}
                    onChange={(e) => setEditingCode({ ...editingCode, requireBeltMatch: e.target.checked })}
                    className="rounded text-amber-600 focus:ring-amber-500"
                  />
                  <label htmlFor="beltMatch" className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    Require leather shoe & belt matching for this dress code
                  </label>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    onClick={() => setEditingCode(null)}
                    className="px-3 py-1.5 text-xs text-slate-500 hover:text-slate-800 dark:hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    className="px-4 py-1.5 text-xs font-semibold rounded-lg bg-amber-600 hover:bg-amber-700 text-white"
                  >
                    Save Code
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-700 dark:text-slate-300 pt-2 border-t border-slate-200 dark:border-slate-800">
                <div>
                  <span className="font-semibold text-slate-900 dark:text-white">Allowed Tops: </span>
                  <span>{activeCode.allowedTops.map((t) => t.replace('_', ' ')).join(', ')}</span>
                </div>
                <div>
                  <span className="font-semibold text-slate-900 dark:text-white">Allowed Bottoms: </span>
                  <span>{activeCode.allowedBottoms.map((b) => b.replace('_', ' ')).join(', ')}</span>
                </div>
                <div>
                  <span className="font-semibold text-slate-900 dark:text-white">Allowed Footwear: </span>
                  <span>{activeCode.allowedFootwear.map((f) => f.replace('_', ' ')).join(', ')}</span>
                </div>
                <div>
                  <span className="font-semibold text-slate-900 dark:text-white">Shoe-Belt Matching: </span>
                  <span>{activeCode.requireBeltMatch ? 'Mandatory matching' : 'Optional / Flexible'}</span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
