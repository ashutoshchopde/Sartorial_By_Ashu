import React, { useState, useRef } from 'react';
import { Upload, X, Check, Sparkles, RefreshCw, Cpu, Cloud } from 'lucide-react';
import { analyzeGarmentImage, AnalysisMode } from '../services/imageAnalysis';
import {
  WardrobeItem,
  GarmentCategory,
  GarmentSubCategory,
  FormalityLevel,
  OccasionType,
  PatternType,
  UserProfile,
} from '../types/wardrobe';

interface ScannedDraftItem {
  tempId: string;
  file: File;
  previewUrl: string;
  category: GarmentCategory;
  subCategory: GarmentSubCategory;
  colorName: string;
  colorHex: string;
  secondaryColorHex?: string;
  formality: FormalityLevel;
  occasion: OccasionType;
  preferredDay?: number;
  pattern: PatternType;
  fabric?: string;
  confidence: number;
  engineUsed?: 'vision_ml' | 'on_device_ml';
  reason?: string;
}

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveItems: (items: WardrobeItem[]) => Promise<void>;
  activeUser: UserProfile;
}

const CATEGORY_OPTIONS: { label: string; value: GarmentCategory }[] = [
  { label: 'Top', value: 'top' },
  { label: 'Bottom', value: 'bottom' },
  { label: 'Footwear', value: 'footwear' },
  { label: 'Accessory', value: 'accessory' },
];

const SUBCATEGORY_BY_CAT: Record<GarmentCategory, { label: string; value: GarmentSubCategory }[]> = {
  top: [
    { label: 'Formal Shirt (Button-down)', value: 'formal_shirt' },
    { label: 'Blouse / Formal Top', value: 'blouse' },
    { label: 'Casual T-Shirt (Crew/V-neck)', value: 'tshirt' },
    { label: 'Polo Shirt', value: 'polo' },
    { label: 'Traditional Kurta / Kurti', value: 'kurta' },
    { label: 'Saree / Lehenga / Anarkali', value: 'saree_lehenga' },
    { label: 'Nehru Jacket / Waistcoat', value: 'nehru_jacket' },
    { label: 'Sherwani', value: 'sherwani' },
    { label: 'Blazer / Suit Jacket', value: 'blazer' },
    { label: 'Dress / One-Piece', value: 'dress' },
  ],
  bottom: [
    { label: 'Trousers (Formal/Dress)', value: 'trousers' },
    { label: 'Chinos (Smart Casual)', value: 'chinos' },
    { label: 'Jeans (Casual Denim)', value: 'jeans' },
    { label: 'Skirt (A-line / Pencil)', value: 'skirt' },
    { label: 'Traditional Pyjama / Dhoti / Churidar', value: 'pyjama_dhoti' },
  ],
  footwear: [
    { label: 'Dress Shoes (Oxfords/Derbies)', value: 'dress_shoes' },
    { label: 'Loafers (Leather/Suede)', value: 'loafers' },
    { label: 'Heels / Pumps', value: 'heels' },
    { label: 'Flats / Bellies', value: 'flats' },
    { label: 'Traditional Mojaris / Juttis', value: 'traditional_footwear' },
    { label: 'Sneakers (Minimal/Sport)', value: 'sneakers' },
    { label: 'Boots', value: 'boots' },
  ],
  accessory: [
    { label: 'Leather Belt', value: 'belt' },
    { label: 'Watch / Timepiece', value: 'watch' },
    { label: 'Socks / Hosiery', value: 'socks' },
  ],
};

const COLOR_PRESETS = [
  { name: 'White', hex: '#f8fafc' },
  { name: 'Off-White / Ivory', hex: '#fefce8' },
  { name: 'Sky Blue', hex: '#93c5fd' },
  { name: 'Navy Blue', hex: '#1e3a8a' },
  { name: 'Dark Indigo', hex: '#1e1b4b' },
  { name: 'Classic Blue', hex: '#2563eb' },
  { name: 'Black', hex: '#0f172a' },
  { name: 'Charcoal Grey', hex: '#475569' },
  { name: 'Light Grey', hex: '#cbd5e1' },
  { name: 'Khaki Beige', hex: '#d4b996' },
  { name: 'Brown / Tan', hex: '#78350f' },
  { name: 'Dark Brown', hex: '#451a03' },
  { name: 'Olive Green', hex: '#3f6212' },
  { name: 'Emerald Green', hex: '#065f46' },
  { name: 'Burgundy / Maroon', hex: '#831843' },
  { name: 'Mustard', hex: '#ca8a04' },
  { name: 'Rust / Terracotta', hex: '#c2410c' },
  { name: 'Dusty Pink', hex: '#be7c82' },
];

const FABRIC_OPTIONS = [
  'Medium-Weight Cotton / Poplin',
  'Twill / Wool Blend',
  'Textured Linen / Tweed',
  'Chanderi / Raw Silk / Brocade',
  'Structured Knit / Heavy Denim',
  'Suede / Full-Grain Leather',
];

export const UploadModal: React.FC<UploadModalProps> = ({ isOpen, onClose, onSaveItems, activeUser }) => {
  const [drafts, setDrafts] = useState<ScannedDraftItem[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [analysisMode, setAnalysisMode] = useState<AnalysisMode>('auto');
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    setIsAnalyzing(true);
    const newDrafts: ScannedDraftItem[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!file.type.startsWith('image/')) continue;

      try {
        const analysis = await analyzeGarmentImage(file, {
          mode: analysisMode,
          gender: activeUser.gender,
        });
        const previewUrl = URL.createObjectURL(file);

        newDrafts.push({
          tempId: `${Date.now()}-${i}-${Math.random().toString(36).substring(2, 6)}`,
          file,
          previewUrl,
          category: analysis.category,
          subCategory: analysis.subCategory,
          colorName: analysis.colorName,
          colorHex: analysis.colorHex,
          secondaryColorHex: analysis.secondaryColorHex,
          formality: analysis.formality,
          occasion: analysis.occasion,
          preferredDay: -1,
          pattern: analysis.pattern,
          fabric: analysis.fabric || '',
          confidence: analysis.confidence,
          engineUsed: analysis.engineUsed,
          reason: analysis.reason,
        });
      } catch (err) {
        console.error('Failed to analyze image:', err);
      }
    }

    setDrafts((prev) => [...prev, ...newDrafts]);
    setIsAnalyzing(false);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const updateDraft = (tempId: string, updates: Partial<ScannedDraftItem>) => {
    setDrafts((prev) =>
      prev.map((item) => {
        if (item.tempId !== tempId) return item;
        const updated = { ...item, ...updates };

        // If category changed, ensure subCategory is valid for new category
        if (updates.category && updates.category !== item.category) {
          const availableSubs = SUBCATEGORY_BY_CAT[updates.category];
          updated.subCategory = availableSubs[0]?.value || 'formal_shirt';
        }

        return updated;
      })
    );
  };

  const removeDraft = (tempId: string) => {
    setDrafts((prev) => {
      const target = prev.find((i) => i.tempId === tempId);
      if (target?.previewUrl) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((i) => i.tempId !== tempId);
    });
  };

  const handleSaveAll = async () => {
    if (drafts.length === 0) return;
    setIsSaving(true);

    try {
      const itemsToSave: WardrobeItem[] = [];

      for (const draft of drafts) {
        // Convert File to Base64 data URL for durable IndexedDB storage
        const base64Data = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(draft.file);
        });

        itemsToSave.push({
          id: `item_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
          userId: activeUser.id,
          imageData: base64Data,
          fileName: draft.file.name,
          category: draft.category,
          subCategory: draft.subCategory,
          colorName: draft.colorName,
          colorHex: draft.colorHex,
          secondaryColorHex: draft.secondaryColorHex,
          formality: draft.formality,
          occasion: draft.occasion,
          preferredDay: draft.preferredDay !== undefined && draft.preferredDay !== -1 ? draft.preferredDay : undefined,
          pattern: draft.pattern,
          fabric: draft.fabric || undefined,
          wearCount: 0,
          createdAt: Date.now(),
        });
      }

      await onSaveItems(itemsToSave);

      // Clean up object URLs
      drafts.forEach((d) => URL.revokeObjectURL(d.previewUrl));
      setDrafts([]);
      onClose();
    } catch (err) {
      console.error('Failed to save items to IndexedDB:', err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/70 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-slate-900 w-full max-w-4xl max-h-[92vh] rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Add Clothes to {activeUser.name}&apos;s Closet
              </h2>
              <span
                className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                  activeUser.gender === 'female'
                    ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                    : 'bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                }`}
              >
                {activeUser.gender === 'female' ? '♀ Female' : '♂ Male'}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              ML garment vision detects type, true color, checks/stripes, and formal vs. casual styling; closet photos remain stored locally.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px]">
              <button
                type="button"
                onClick={() => setAnalysisMode('auto')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-md font-semibold transition-colors ${
                  analysisMode === 'auto'
                    ? 'bg-white dark:bg-slate-900 text-amber-700 dark:text-amber-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
                title="Uses Gemini Vision ML when online, with K-Means On-Device ML fallback offline"
              >
                <Cloud className="w-3 h-3" />
                <span>Vision ML</span>
              </button>
              <button
                type="button"
                onClick={() => setAnalysisMode('offline')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-md font-semibold transition-colors ${
                  analysisMode === 'offline'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
                title="Strictly 100% offline K-Means & directional pattern analysis"
              >
                <Cpu className="w-3 h-3" />
                <span>Offline ML</span>
              </button>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Drag & Drop Intake Zone */}
          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
              dragActive
                ? 'border-amber-500 bg-amber-50/50 dark:bg-amber-950/20'
                : 'border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-600 bg-slate-50/50 dark:bg-slate-800/30'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/*"
              className="hidden"
              onChange={(e) => handleFiles(e.target.files)}
            />
            <div className="flex flex-col items-center justify-center">
              <div className="w-12 h-12 rounded-full bg-amber-100 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400 flex items-center justify-center mb-3">
                <Upload className="w-6 h-6" />
              </div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                Drop your clothing photos here, or <span className="text-amber-600 dark:text-amber-400 underline">browse files</span>
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md">
                Upload shirts, t-shirts, trousers, chinos, shoes, belts, watches, or socks. ML identifies color, checks/stripes, and formal/casual fit.
              </p>
            </div>
          </div>

          {/* Quick Athletic Fit & Structured Fabric Checklist */}
          <div className="rounded-xl border border-amber-200 dark:border-amber-900/50 bg-amber-50/70 dark:bg-amber-950/20 p-3.5 text-xs space-y-1.5">
            <div className="font-bold text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>Athletic Fit &amp; Fabric Checklist (Before You Tag)</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px] text-amber-900/80 dark:text-amber-200/80">
              <p><strong>• Skim, Don&apos;t Squeeze:</strong> No button pulling (&quot;X&quot; creases).</p>
              <p><strong>• Structured Fabrics:</strong> Prefer medium-weight cotton, poplin, twill &amp; wool blends.</p>
              <p><strong>• Mid-to-High Rise:</strong> Trousers/chinos sitting at natural waist above belly.</p>
              <p><strong>• Nehru Jacket / Vertical Lines:</strong> Open blazers &amp; Nehru jackets elongate the torso.</p>
            </div>
          </div>

          {isAnalyzing && (
            <div className="flex items-center justify-center gap-3 p-4 bg-amber-50 dark:bg-amber-950/30 rounded-xl text-amber-900 dark:text-amber-300 text-sm">
              <RefreshCw className="w-4 h-4 animate-spin text-amber-600" />
              <span>
                {analysisMode === 'auto'
                  ? 'Running Vision ML model to detect color, checks/stripes, and formal vs. informal fit...'
                  : 'Running offline K-Means & directional pattern ML model...'}
              </span>
            </div>
          )}

          {/* List of Scanned Items for Verification */}
          {drafts.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Identified Items ({drafts.length})
                </h3>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Verify or refine the ML-detected attributes below
                </span>
              </div>

              <div className="space-y-3">
                {drafts.map((draft) => (
                  <div
                    key={draft.tempId}
                    className="flex flex-col gap-3 p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm"
                  >
                    {/* ML Detection Reason Strip */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800 text-[11px]">
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-semibold ${
                            draft.engineUsed === 'vision_ml'
                              ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {draft.engineUsed === 'vision_ml' ? <Cloud className="w-3 h-3" /> : <Cpu className="w-3 h-3" />}
                          <span>
                            {draft.engineUsed === 'vision_ml' ? 'Vision ML' : 'On-Device ML'} · {Math.round(draft.confidence * 100)}%
                          </span>
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 font-semibold capitalize">
                          {draft.pattern}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold capitalize">
                          {draft.formality === 'casual' ? 'Informal / Casual' : draft.formality.replace('_', ' ')}
                        </span>
                      </div>
                      {draft.reason && (
                        <span className="text-slate-500 dark:text-slate-400 truncate max-w-md" title={draft.reason}>
                          {draft.reason}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                    {/* Thumbnail */}
                    <div className="relative w-20 h-20 rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0 border border-slate-200 dark:border-slate-700">
                      <img
                        src={draft.previewUrl}
                        alt="Garment preview"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute bottom-1 right-1 flex items-center -space-x-1">
                        {draft.secondaryColorHex && (
                          <div
                            className="w-3.5 h-3.5 rounded-full border border-white dark:border-slate-900 shadow-sm"
                            style={{ backgroundColor: draft.secondaryColorHex }}
                            title="Secondary color"
                          />
                        )}
                        <div
                          className="w-4 h-4 rounded-full border-2 border-white dark:border-slate-900 shadow-sm"
                          style={{ backgroundColor: draft.colorHex }}
                          title={`Detected color: ${draft.colorName}`}
                        />
                      </div>
                    </div>

                    {/* Classification Controls Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 flex-1 w-full">
                      {/* Sub-Category Picker */}
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
                          Garment Type
                        </label>
                        <select
                          value={draft.subCategory}
                          onChange={(e) => {
                            const newSub = e.target.value as GarmentSubCategory;
                            let newCat: GarmentCategory = 'top';
                            if (['trousers', 'chinos', 'jeans', 'skirt', 'pyjama_dhoti'].includes(newSub)) newCat = 'bottom';
                            if (['dress_shoes', 'loafers', 'heels', 'flats', 'sneakers', 'boots', 'traditional_footwear'].includes(newSub)) newCat = 'footwear';
                            if (['belt', 'watch', 'socks'].includes(newSub)) newCat = 'accessory';
                            updateDraft(draft.tempId, { subCategory: newSub, category: newCat });
                          }}
                          className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-amber-500 font-medium"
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
                            <option value="jeans">Jeans (Denim)</option>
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

                      {/* Occasion / Type */}
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
                          Occasion / Type
                        </label>
                        <select
                          value={draft.occasion}
                          onChange={(e) => updateDraft(draft.tempId, { occasion: e.target.value as OccasionType })}
                          className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-amber-500 font-medium"
                        >
                          <option value="business_formal">Business Formal</option>
                          <option value="traditional">Traditional / Ethnic</option>
                          <option value="smart_casual">Smart Casual</option>
                          <option value="casual">Casual</option>
                          <option value="party">Party / Evening</option>
                          <option value="date_night">Date Night</option>
                        </select>
                      </div>

                      {/* Assigned Day (Separate) */}
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
                          Assigned Day
                        </label>
                        <select
                          value={draft.preferredDay !== undefined ? draft.preferredDay : -1}
                          onChange={(e) => updateDraft(draft.tempId, { preferredDay: parseInt(e.target.value, 10) })}
                          className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-amber-500 font-medium"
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

                      {/* Primary Color */}
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
                          Color
                        </label>
                        <select
                          value={draft.colorName}
                          onChange={(e) => {
                            const preset = COLOR_PRESETS.find((p) => p.name === e.target.value);
                            updateDraft(draft.tempId, {
                              colorName: e.target.value,
                              colorHex: preset?.hex || draft.colorHex,
                            });
                          }}
                          className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-amber-500 font-medium"
                        >
                          {!COLOR_PRESETS.some((p) => p.name === draft.colorName) && (
                            <option value={draft.colorName}>{draft.colorName}</option>
                          )}
                          {COLOR_PRESETS.map((c) => (
                            <option key={c.name} value={c.name}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Fabric / Structure */}
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
                          Fabric
                        </label>
                        <select
                          value={draft.fabric || ''}
                          onChange={(e) => updateDraft(draft.tempId, { fabric: e.target.value })}
                          className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-amber-500 font-medium"
                        >
                          <option value="">Standard / Unspecified</option>
                          {FABRIC_OPTIONS.map((f) => (
                            <option key={f} value={f}>
                              {f}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Design / Pattern */}
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
                          Design / Pattern
                        </label>
                        <select
                          value={draft.pattern}
                          onChange={(e) => updateDraft(draft.tempId, { pattern: e.target.value as PatternType })}
                          className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-amber-500 font-medium"
                        >
                          <option value="solid">Solid / Plain</option>
                          <option value="checked">Checked / Plaid</option>
                          <option value="striped">Striped</option>
                          <option value="textured">Textured / Weave</option>
                          <option value="graphic">Graphic / Print</option>
                        </select>
                      </div>

                      {/* Formality Tier */}
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
                          Formality
                        </label>
                        <select
                          value={draft.formality}
                          onChange={(e) => updateDraft(draft.tempId, { formality: e.target.value as FormalityLevel })}
                          className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-amber-500 font-medium"
                        >
                          <option value="formal">Formal</option>
                          <option value="smart_casual">Smart Casual</option>
                          <option value="casual">Informal / Casual</option>
                        </select>
                      </div>
                    </div>

                    {/* Remove Action */}
                    <button
                      onClick={() => removeDraft(draft.tempId)}
                      className="text-slate-400 hover:text-red-600 dark:hover:text-red-400 p-2 transition-colors shrink-0"
                      title="Remove this image"
                    >
                      <X className="w-4 h-4" />
                    </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
          >
            Cancel
          </button>

          <div className="flex items-center gap-3">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              Add More Images
            </button>

            <button
              onClick={handleSaveAll}
              disabled={drafts.length === 0 || isSaving}
              className={`flex items-center gap-2 px-5 py-2 text-xs font-semibold rounded-lg text-white shadow-sm transition-colors ${
                drafts.length === 0 || isSaving
                  ? 'bg-slate-300 dark:bg-slate-800 cursor-not-allowed'
                  : 'bg-amber-600 hover:bg-amber-700 active:scale-95'
              }`}
            >
              <Check className="w-3.5 h-3.5" />
              <span>{isSaving ? 'Saving to Closet...' : `Save ${drafts.length} Item${drafts.length === 1 ? '' : 's'} to Closet`}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
