import React, { useState, useMemo } from 'react';
import {
  Search,
  PlusCircle,
  Trash2,
  Edit2,
  Shirt,
  Sparkles,
  Wand2,
  X,
  CheckCircle2,
  Palette,
} from 'lucide-react';
import {
  WardrobeItem,
  GarmentCategory,
  FormalityLevel,
  GarmentSubCategory,
  OccasionType,
  PatternType,
  UserProfile,
} from '../types/wardrobe';

interface ClosetViewProps {
  items: WardrobeItem[];
  activeUser: UserProfile;
  onDeleteItem: (id: string) => Promise<void>;
  onUpdateItem: (item: WardrobeItem) => Promise<void>;
  onOpenUpload: () => void;
  onLoadSampleCapsule?: () => Promise<void>;
  onStyleAroundItem: (item: WardrobeItem) => void;
}

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const ClosetView: React.FC<ClosetViewProps> = ({
  items,
  activeUser,
  onDeleteItem,
  onUpdateItem,
  onOpenUpload,
  onLoadSampleCapsule,
  onStyleAroundItem,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<GarmentCategory | 'all'>('all');
  const [selectedFormality, setSelectedFormality] = useState<FormalityLevel | 'all'>('all');
  const [selectedOccasion, setSelectedOccasion] = useState<OccasionType | 'all'>('all');
  const [selectedDay, setSelectedDay] = useState<string>('all');
  const [selectedColor, setSelectedColor] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingItem, setEditingItem] = useState<WardrobeItem | null>(null);
  const [inspectingItem, setInspectingItem] = useState<WardrobeItem | null>(null);

  // Unique wardrobe color swatches for visual color filtering
  const colorSwatches = useMemo(() => {
    const map = new Map<string, { colorName: string; colorHex: string; count: number }>();
    items.forEach((item) => {
      const key = item.colorName.trim().toLowerCase();
      const existing = map.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(key, {
          colorName: item.colorName,
          colorHex: item.colorHex,
          count: 1,
        });
      }
    });
    return Array.from(map.entries()).map(([key, val]) => ({ key, ...val }));
  }, [items]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
      const matchesFormality = selectedFormality === 'all' || item.formality === selectedFormality;
      const matchesOccasion = selectedOccasion === 'all' || item.occasion === selectedOccasion;
      const matchesDay =
        selectedDay === 'all' ||
        (item.preferredDay !== undefined && item.preferredDay.toString() === selectedDay);
      const matchesColor =
        selectedColor === 'all' || item.colorName.trim().toLowerCase() === selectedColor;
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        !q ||
        item.subCategory.toLowerCase().includes(q) ||
        item.colorName.toLowerCase().includes(q) ||
        item.formality.toLowerCase().includes(q) ||
        (item.fabric && item.fabric.toLowerCase().includes(q)) ||
        (item.occasion && item.occasion.toLowerCase().includes(q));

      return (
        matchesCategory &&
        matchesFormality &&
        matchesOccasion &&
        matchesDay &&
        matchesColor &&
        matchesSearch
      );
    });
  }, [items, selectedCategory, selectedFormality, selectedOccasion, selectedDay, selectedColor, searchQuery]);

  const countsByCategory = useMemo(() => {
    return {
      all: items.length,
      top: items.filter((i) => i.category === 'top').length,
      bottom: items.filter((i) => i.category === 'bottom').length,
      footwear: items.filter((i) => i.category === 'footwear').length,
      accessory: items.filter((i) => i.category === 'accessory').length,
    };
  }, [items]);

  const handleSaveEdit = async () => {
    if (!editingItem) return;
    await onUpdateItem(editingItem);
    if (inspectingItem?.id === editingItem.id) {
      setInspectingItem(editingItem);
    }
    setEditingItem(null);
  };

  const handleQuickLogWear = async (item: WardrobeItem) => {
    const updated: WardrobeItem = {
      ...item,
      wearCount: (item.wearCount || 0) + 1,
      lastWornAt: Date.now(),
    };
    await onUpdateItem(updated);
    setInspectingItem(updated);
  };

  const clearAllFilters = () => {
    setSelectedCategory('all');
    setSelectedFormality('all');
    setSelectedOccasion('all');
    setSelectedDay('all');
    setSelectedColor('all');
    setSearchQuery('');
  };

  const hasActiveFilters =
    selectedCategory !== 'all' ||
    selectedFormality !== 'all' ||
    selectedOccasion !== 'all' ||
    selectedDay !== 'all' ||
    selectedColor !== 'all' ||
    searchQuery.trim().length > 0;

  return (
    <div className="space-y-6">
      {/* Top Closet Header */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-slate-900 dark:text-white tracking-tight">
            {activeUser.name}&apos;s Wardrobe
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-1">
            <span>{activeUser.gender === 'female' ? 'Womenswear' : 'Menswear'}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{items.length} garments offline</span>
            <span aria-hidden="true">·</span>
            <span>Click any piece to inspect or build an outfit around it</span>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {items.length === 0 && onLoadSampleCapsule && (
            <button
              type="button"
              onClick={onLoadSampleCapsule}
              className="flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-xs font-semibold rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span>Load Starter Capsule</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenUpload}
            className="flex items-center gap-2 px-4 py-2 min-h-[40px] text-xs font-semibold rounded-xl bg-slate-900 hover:bg-slate-800 text-white dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400 shadow-sm transition-transform active:scale-[0.98] whitespace-nowrap"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Upload New Pieces</span>
          </button>
        </div>
      </div>

      {/* Filter Controls Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Category Segmented Filter */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl overflow-x-auto">
            {(
              [
                { label: 'All', value: 'all', count: countsByCategory.all },
                { label: 'Tops', value: 'top', count: countsByCategory.top },
                { label: 'Bottoms', value: 'bottom', count: countsByCategory.bottom },
                { label: 'Footwear', value: 'footwear', count: countsByCategory.footwear },
                { label: 'Accessories', value: 'accessory', count: countsByCategory.accessory },
              ] as const
            ).map((tab) => (
              <button
                key={tab.value}
                type="button"
                onClick={() => setSelectedCategory(tab.value)}
                className={`px-3 py-1.5 min-h-[36px] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  selectedCategory === tab.value
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.label} <span className="font-mono tabular-nums opacity-75">({tab.count})</span>
              </button>
            ))}
          </div>

          {/* Dropdown Filters: Occasion, Day & Formality */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <select
              aria-label="Filter by occasion"
              value={selectedOccasion}
              onChange={(e) => setSelectedOccasion(e.target.value as OccasionType | 'all')}
              className="px-3 py-1.5 min-h-[38px] text-xs font-medium rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
            >
              <option value="all">All Occasions</option>
              <option value="business_formal">Business Formal</option>
              <option value="traditional">Traditional</option>
              <option value="smart_casual">Smart Casual</option>
              <option value="casual">Casual</option>
              <option value="party">Party</option>
              <option value="date_night">Date Night</option>
            </select>

            <select
              aria-label="Filter by day"
              value={selectedDay}
              onChange={(e) => setSelectedDay(e.target.value)}
              className="px-3 py-1.5 min-h-[38px] text-xs font-medium rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
            >
              <option value="all">All Days</option>
              <option value="1">Monday</option>
              <option value="2">Tuesday</option>
              <option value="3">Wednesday</option>
              <option value="4">Thursday</option>
              <option value="5">Friday</option>
              <option value="6">Saturday</option>
              <option value="0">Sunday</option>
            </select>

            <select
              aria-label="Filter by formality"
              value={selectedFormality}
              onChange={(e) => setSelectedFormality(e.target.value as FormalityLevel | 'all')}
              className="px-3 py-1.5 min-h-[38px] text-xs font-medium rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
            >
              <option value="all">All Formality</option>
              <option value="formal">Formal</option>
              <option value="smart_casual">Smart Casual</option>
              <option value="casual">Casual</option>
            </select>
          </div>
        </div>

        {/* Visual Color Swatch Filter Strip */}
        {colorSwatches.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <span className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 shrink-0">
              <Palette className="w-3.5 h-3.5" />
              <span>Color:</span>
            </span>
            <button
              type="button"
              onClick={() => setSelectedColor('all')}
              className={`px-2.5 py-1 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                selectedColor === 'all'
                  ? 'bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              All
            </button>
            {colorSwatches.map((swatch) => {
              const active = selectedColor === swatch.key;
              return (
                <button
                  key={swatch.key}
                  type="button"
                  onClick={() => setSelectedColor(active ? 'all' : swatch.key)}
                  title={`Filter by ${swatch.colorName} (${swatch.count})`}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs transition-all whitespace-nowrap shrink-0 border ${
                    active
                      ? 'border-amber-600 dark:border-amber-400 bg-amber-50 dark:bg-amber-950/40 text-slate-900 dark:text-white font-semibold'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-slate-300 dark:border-slate-600 shrink-0"
                    style={{ backgroundColor: swatch.colorHex }}
                  />
                  <span>{swatch.colorName}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Search Input */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search by color, garment, fabric, or occasion..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="px-3 py-2.5 text-xs font-semibold text-amber-700 dark:text-amber-400 hover:underline whitespace-nowrap shrink-0"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Garments Grid */}
      {filteredItems.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-12 text-center border border-slate-200 dark:border-slate-800 shadow-sm">
          <Shirt className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">No garments match</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
            {items.length === 0
              ? 'Your closet is currently empty. Upload photos or load a starter capsule to get started.'
              : 'Try clearing or adjusting your category, color, or formality filters.'}
          </p>
          <div className="mt-5 flex items-center justify-center gap-3">
            {items.length === 0 ? (
              <button
                type="button"
                onClick={onOpenUpload}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Upload Photos Now</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={clearAllFilters}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                Reset Filters
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="group bg-white dark:bg-slate-900 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between"
            >
              <button
                type="button"
                onClick={() => setInspectingItem(item)}
                className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
              >
                {/* Image Frame */}
                <div className="aspect-square bg-slate-100 dark:bg-slate-800 relative overflow-hidden">
                  <img
                    src={item.imageData}
                    alt={`${item.colorName} ${item.subCategory.replace('_', ' ')}`}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                  />
                  <div
                    className="absolute top-2.5 right-2.5 w-4 h-4 rounded-full border-2 border-white dark:border-slate-900 shadow-sm"
                    style={{ backgroundColor: item.colorHex }}
                    title={item.colorName}
                  />
                </div>

                {/* Unboxed Editorial Metadata */}
                <div className="p-3.5 space-y-1">
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-white capitalize truncate">
                    {item.subCategory.replace('_', ' ')}
                  </h4>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    <span>{item.colorName}</span>
                    <span aria-hidden="true"> · </span>
                    <span className="capitalize">{item.pattern || 'solid'}</span>
                    <span aria-hidden="true"> · </span>
                    <span className="capitalize">{item.formality.replace('_', ' ')}</span>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums truncate">
                    Worn {item.wearCount}x
                    {item.occasion ? ` · ${item.occasion.replace('_', ' ')}` : ''}
                  </div>
                </div>
              </button>

              {/* Quick Actions Footer */}
              <div className="px-3 py-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-1 bg-slate-50/50 dark:bg-slate-800/30">
                <button
                  type="button"
                  onClick={() => onStyleAroundItem(item)}
                  className="flex items-center gap-1 text-[11px] font-semibold text-amber-700 dark:text-amber-400 hover:underline py-1 px-1.5 rounded"
                  title="Open Style Studio with this garment pinned"
                >
                  <Wand2 className="w-3 h-3" />
                  <span>Style Look</span>
                </button>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setEditingItem(item)}
                    className="text-slate-400 hover:text-slate-900 dark:hover:text-white p-1.5 rounded transition-colors"
                    title="Edit garment details"
                    aria-label="Edit garment details"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteItem(item.id)}
                    className="text-slate-400 hover:text-red-600 dark:hover:text-red-400 p-1.5 rounded transition-colors"
                    title="Delete garment"
                    aria-label="Delete garment"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Garment Spotlight Inspector Modal */}
      {inspectingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden grid grid-cols-1 sm:grid-cols-2">
            <div className="aspect-square bg-slate-100 dark:bg-slate-800 relative">
              <img
                src={inspectingItem.imageData}
                alt={`${inspectingItem.colorName} ${inspectingItem.subCategory.replace('_', ' ')}`}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setInspectingItem(null)}
                className="sm:hidden absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 dark:bg-slate-900/90 text-slate-700 dark:text-slate-200 flex items-center justify-center shadow"
                aria-label="Close inspector"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 sm:p-6 flex flex-col justify-between gap-4">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 capitalize">
                      {inspectingItem.category} · {(inspectingItem.occasion || 'smart_casual').replace('_', ' ')}
                    </div>
                    <h3 className="font-display text-xl font-semibold text-slate-900 dark:text-white capitalize mt-0.5">
                      {inspectingItem.subCategory.replace('_', ' ')}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setInspectingItem(null)}
                    className="hidden sm:flex p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg"
                    aria-label="Close inspector"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-2.5 text-xs border-t border-b border-slate-100 dark:border-slate-800 py-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 dark:text-slate-400">Color</span>
                    <span className="flex items-center gap-2 font-medium text-slate-900 dark:text-white">
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-slate-300 dark:border-slate-600"
                        style={{ backgroundColor: inspectingItem.colorHex }}
                      />
                      <span>{inspectingItem.colorName}</span>
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 dark:text-slate-400">Pattern</span>
                    <span className="font-medium text-slate-900 dark:text-white capitalize">
                      {inspectingItem.pattern || 'solid'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 dark:text-slate-400">Formality</span>
                    <span className="font-medium text-slate-900 dark:text-white capitalize">
                      {inspectingItem.formality.replace('_', ' ')}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 dark:text-slate-400">Fabric</span>
                    <span className="font-medium text-slate-900 dark:text-white text-right">
                      {inspectingItem.fabric || 'Standard'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 dark:text-slate-400">Assigned Day</span>
                    <span className="font-medium text-slate-900 dark:text-white">
                      {inspectingItem.preferredDay !== undefined && inspectingItem.preferredDay !== -1
                        ? DAY_NAMES[inspectingItem.preferredDay]
                        : 'Flexible (Any Day)'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 dark:text-slate-400">Rotation</span>
                    <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                      Worn {inspectingItem.wearCount} times
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    const target = inspectingItem;
                    setInspectingItem(null);
                    onStyleAroundItem(target);
                  }}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] text-xs font-semibold rounded-xl bg-slate-900 hover:bg-slate-800 text-white dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400 transition-all active:scale-[0.98]"
                >
                  <Wand2 className="w-4 h-4" />
                  <span>Build Outfit Around This Piece</span>
                </button>

                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => handleQuickLogWear(inspectingItem)}
                    className="flex items-center justify-center gap-1 px-2.5 py-2 text-xs font-medium rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>+1 Wear</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingItem(inspectingItem);
                      setInspectingItem(null);
                    }}
                    className="flex items-center justify-center gap-1 px-2.5 py-2 text-xs font-medium rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      const id = inspectingItem.id;
                      setInspectingItem(null);
                      await onDeleteItem(id);
                    }}
                    className="flex items-center justify-center gap-1 px-2.5 py-2 text-xs font-medium rounded-xl border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Item Modal */}
      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Edit Garment Details</h3>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                aria-label="Close edit modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                  Garment Category
                </label>
                <select
                  value={editingItem.subCategory}
                  onChange={(e) => {
                    const sub = e.target.value as GarmentSubCategory;
                    let cat: GarmentCategory = 'top';
                    if (['trousers', 'chinos', 'jeans', 'skirt', 'pyjama_dhoti'].includes(sub)) cat = 'bottom';
                    if (
                      ['dress_shoes', 'loafers', 'heels', 'flats', 'sneakers', 'boots', 'traditional_footwear'].includes(
                        sub
                      )
                    ) {
                      cat = 'footwear';
                    }
                    if (['belt', 'watch', 'socks'].includes(sub)) cat = 'accessory';
                    setEditingItem({ ...editingItem, subCategory: sub, category: cat });
                  }}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  <optgroup label="Tops">
                    <option value="formal_shirt">Formal Shirt</option>
                    <option value="blouse">Blouse / Top</option>
                    <option value="tshirt">Casual T-Shirt</option>
                    <option value="polo">Polo Shirt</option>
                    <option value="kurta">Traditional Kurta / Kurti</option>
                    <option value="saree_lehenga">Saree / Lehenga / Anarkali</option>
                    <option value="nehru_jacket">Nehru Jacket / Waistcoat</option>
                    <option value="sherwani">Sherwani</option>
                    <option value="blazer">Blazer / Jacket</option>
                    <option value="dress">Dress / One-Piece</option>
                  </optgroup>
                  <optgroup label="Bottoms">
                    <option value="trousers">Trousers (Formal)</option>
                    <option value="chinos">Chinos (Smart Casual)</option>
                    <option value="jeans">Jeans (Casual Denim)</option>
                    <option value="skirt">Skirt</option>
                    <option value="pyjama_dhoti">Traditional Pyjama / Churidar</option>
                  </optgroup>
                  <optgroup label="Footwear">
                    <option value="dress_shoes">Dress Shoes (Oxfords/Derbies)</option>
                    <option value="loafers">Loafers (Leather/Suede)</option>
                    <option value="heels">Heels / Pumps</option>
                    <option value="flats">Flats / Bellies</option>
                    <option value="traditional_footwear">Traditional Juttis / Mojaris</option>
                    <option value="sneakers">Sneakers</option>
                    <option value="boots">Chelsea / Dress Boots</option>
                  </optgroup>
                  <optgroup label="Accessories">
                    <option value="belt">Leather Belt</option>
                    <option value="watch">Wristwatch / Timepiece</option>
                    <option value="socks">Socks / Hosiery</option>
                  </optgroup>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                  Primary Color Name
                </label>
                <input
                  type="text"
                  list="sartorial-color-presets"
                  value={editingItem.colorName}
                  onChange={(e) => setEditingItem({ ...editingItem, colorName: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
                <datalist id="sartorial-color-presets">
                  <option value="White" />
                  <option value="Off-White / Ivory" />
                  <option value="Navy Blue" />
                  <option value="Charcoal Grey" />
                  <option value="Olive Green" />
                  <option value="Khaki Beige" />
                  <option value="Burgundy / Maroon" />
                  <option value="Emerald Green" />
                  <option value="Mustard" />
                  <option value="Rust / Terracotta" />
                  <option value="Dusty Pink" />
                </datalist>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                  Fabric &amp; Structure
                </label>
                <select
                  value={editingItem.fabric || ''}
                  onChange={(e) => setEditingItem({ ...editingItem, fabric: e.target.value || undefined })}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  <option value="">Standard / Unspecified</option>
                  <option value="Medium-Weight Cotton / Poplin">Medium-Weight Cotton / Poplin</option>
                  <option value="Twill / Wool Blend">Twill / Wool Blend</option>
                  <option value="Textured Linen / Tweed">Textured Linen / Tweed</option>
                  <option value="Chanderi / Raw Silk / Brocade">Chanderi / Raw Silk / Brocade</option>
                  <option value="Structured Knit / Heavy Denim">Structured Knit / Heavy Denim</option>
                  <option value="Suede / Full-Grain Leather">Suede / Full-Grain Leather</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                  Occasion / Dress Type
                </label>
                <select
                  value={editingItem.occasion || 'business_formal'}
                  onChange={(e) => setEditingItem({ ...editingItem, occasion: e.target.value as OccasionType })}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  <option value="business_formal">Business Formal</option>
                  <option value="traditional">Traditional / Ethnic</option>
                  <option value="smart_casual">Smart Casual</option>
                  <option value="casual">Casual</option>
                  <option value="party">Party / Evening</option>
                  <option value="date_night">Date Night</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                  Assigned Day (Separate)
                </label>
                <select
                  value={editingItem.preferredDay !== undefined ? editingItem.preferredDay : -1}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10);
                    setEditingItem({ ...editingItem, preferredDay: val === -1 ? undefined : val });
                  }}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  <option value="-1">Any Day / Flexible</option>
                  <option value="1">Monday</option>
                  <option value="2">Tuesday</option>
                  <option value="3">Wednesday</option>
                  <option value="4">Thursday</option>
                  <option value="5">Friday</option>
                  <option value="6">Saturday</option>
                  <option value="0">Sunday</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                  Design / Pattern
                </label>
                <select
                  value={editingItem.pattern || 'solid'}
                  onChange={(e) => setEditingItem({ ...editingItem, pattern: e.target.value as PatternType })}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  <option value="solid">Solid / Plain</option>
                  <option value="checked">Checked / Plaid</option>
                  <option value="striped">Striped</option>
                  <option value="textured">Textured / Weave</option>
                  <option value="graphic">Graphic / Print</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                  Dress Formality
                </label>
                <select
                  value={editingItem.formality}
                  onChange={(e) => setEditingItem({ ...editingItem, formality: e.target.value as FormalityLevel })}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  <option value="formal">Formal</option>
                  <option value="smart_casual">Smart Casual</option>
                  <option value="casual">Informal / Casual</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="px-3.5 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveEdit}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-amber-600 hover:bg-amber-700 text-white"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
