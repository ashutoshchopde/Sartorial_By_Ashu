import React, { useState, useMemo, useEffect } from 'react';
import {
  Sparkles,
  RefreshCw,
  Lock,
  Unlock,
  CheckCircle2,
  AlertTriangle,
  Shirt,
  Footprints,
  PlusCircle,
  Calendar,
  BookOpen,
  Palette,
  Ruler,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Users,
  User,
  HeartHandshake,
  Briefcase,
  Crown,
  Compass,
  Wine,
  Bookmark,
  Trash2,
  SlidersHorizontal,
  Wand2,
  Pin,
  X,
} from 'lucide-react';
import {
  WardrobeItem,
  DaySchedule,
  DressCode,
  OutfitRecommendation,
  UserProfile,
  GenderType,
} from '../types/wardrobe';
import {
  generateOutfits,
  generateCoupleOutfits,
  CustomOutfitOverrides,
} from '../services/outfitEngine';
import { DEFAULT_DRESS_CODES, DEFAULT_WEEKLY_SCHEDULE, STORAGE_KEYS } from '../services/indexedDb';
import {
  ATHLETIC_FIT_RULES,
  PUNE_CATEGORY_GUIDES,
  WOMENS_CATEGORY_GUIDES,
  COUPLE_COORDINATION_RULES,
  INDIAN_SKIN_TONE_PALETTE,
  FOOLPROOF_FORMULAS,
} from '../services/stylingGuide';

export type SwapTarget = 'top' | 'bottom' | 'footwear' | 'belt' | 'watch' | 'socks';
type PlannerMode = 'solo' | 'couple';

interface SavedLook {
  id: string;
  userId: string;
  maleUserId?: string;
  femaleUserId?: string;
  mode: PlannerMode;
  occasionId: string;
  occasionName: string;
  title: string;
  score: number;
  swatches: string[];
  soloOverrides?: CustomOutfitOverrides;
  maleOverrides?: CustomOutfitOverrides;
  femaleOverrides?: CustomOutfitOverrides;
  createdAt: number;
}

function overridesBelongToWardrobe(
  overrides: CustomOutfitOverrides | undefined,
  items: WardrobeItem[]
): boolean {
  if (!overrides) return false;
  const itemIds = new Set(items.map((item) => item.id));
  const specifiedIds = [
    overrides.topId,
    overrides.bottomId,
    overrides.footwearId,
    overrides.beltId,
    overrides.watchId,
    overrides.socksId,
  ].filter((id): id is string => Boolean(id));

  if (specifiedIds.length === 0) return false;
  return specifiedIds.every((id) => itemIds.has(id));
}

interface WeeklyPlannerProps {
  schedule: DaySchedule[];
  dressCodes: DressCode[];
  wardrobeItems: WardrobeItem[];
  allWardrobeItems: WardrobeItem[];
  activeUser: UserProfile;
  users: UserProfile[];
  onSelectUser: (user: UserProfile) => Promise<void>;
  onAddUser: (name: string, gender: GenderType, avatarColor: string) => Promise<void>;
  onUpdateDaySchedule: (schedule: DaySchedule) => Promise<void>;
  onMarkWorn: (itemIds: string[]) => Promise<void>;
  onOpenUpload: () => void;
  onLoadSampleCapsuleForUser: (user: UserProfile) => Promise<void>;
  onLoadSampleCapsulesForCouple: (maleUser: UserProfile, femaleUser: UserProfile) => Promise<void>;
  initialPinnedItem?: { item: WardrobeItem; nonce: number } | null;
}

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const SAVED_LOOKS_KEY = STORAGE_KEYS.SAVED_LOOKS;
const FIT_CHECKS_KEY = STORAGE_KEYS.FIT_CHECKS;

const ScoreRing: React.FC<{ score: number; size?: number; label?: string }> = ({
  score,
  size = 76,
  label = 'Style',
}) => {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const strokeWidth = 6;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  const strokeColor =
    clamped >= 85
      ? '#059669'
      : clamped >= 70
      ? '#d97706'
      : '#dc2626';

  return (
    <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-slate-200 dark:text-slate-800"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 250ms cubic-bezier(0.16, 1, 0.3, 1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
        <span className="font-display text-lg font-bold text-slate-900 dark:text-white tabular-nums">
          {clamped}
        </span>
        <span className="text-[9px] font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider mt-0.5">
          {label}
        </span>
      </div>
    </div>
  );
};

function getOccasionIcon(codeId: string) {
  switch (codeId) {
    case 'business_formal':
      return <Briefcase className="w-4 h-4" />;
    case 'traditional':
      return <Crown className="w-4 h-4" />;
    case 'casual':
      return <Shirt className="w-4 h-4" />;
    case 'party':
      return <Sparkles className="w-4 h-4" />;
    case 'smart_casual':
      return <Compass className="w-4 h-4" />;
    case 'date_night':
      return <Wine className="w-4 h-4" />;
    default:
      return <Shirt className="w-4 h-4" />;
  }
}

function getSlotFromCategory(item: WardrobeItem): SwapTarget {
  if (item.category === 'top') return 'top';
  if (item.category === 'bottom') return 'bottom';
  if (item.category === 'footwear') return 'footwear';
  if (item.subCategory === 'watch') return 'watch';
  if (item.subCategory === 'socks') return 'socks';
  return 'belt';
}

function matchesSlot(item: WardrobeItem, target: SwapTarget): boolean {
  if (target === 'top') return item.category === 'top';
  if (target === 'bottom') return item.category === 'bottom';
  if (target === 'footwear') return item.category === 'footwear';
  if (target === 'belt') return item.category === 'accessory' && item.subCategory === 'belt';
  if (target === 'watch') return item.category === 'accessory' && item.subCategory === 'watch';
  if (target === 'socks') return item.category === 'accessory' && item.subCategory === 'socks';
  return false;
}

function getSlotOverrideId(
  overrides: CustomOutfitOverrides | undefined,
  outfit: OutfitRecommendation | undefined,
  target: SwapTarget
): string | undefined {
  if (overrides) {
    if (target === 'top' && overrides.topId) return overrides.topId;
    if (target === 'bottom' && overrides.bottomId) return overrides.bottomId;
    if (target === 'footwear' && overrides.footwearId) return overrides.footwearId;
    if (target === 'belt' && overrides.beltId) return overrides.beltId;
    if (target === 'watch' && overrides.watchId) return overrides.watchId;
    if (target === 'socks' && overrides.socksId) return overrides.socksId;
  }
  if (!outfit) return undefined;
  if (target === 'top') return outfit.top?.id;
  if (target === 'bottom') return outfit.bottom?.id;
  if (target === 'footwear') return outfit.footwear?.id;
  if (target === 'belt') return outfit.belt?.id;
  if (target === 'watch') return outfit.watch?.id;
  if (target === 'socks') return outfit.socks?.id;
  return undefined;
}

export const WeeklyPlanner: React.FC<WeeklyPlannerProps> = ({
  schedule,
  dressCodes,
  wardrobeItems,
  allWardrobeItems,
  activeUser,
  users,
  onSelectUser,
  onAddUser,
  onUpdateDaySchedule,
  onMarkWorn,
  onOpenUpload,
  onLoadSampleCapsuleForUser,
  onLoadSampleCapsulesForCouple,
  initialPinnedItem,
}) => {
  const todayDow = new Date().getDay();

  // Mode: Solo Look vs Matching Couple Outfits
  const [plannerMode, setPlannerMode] = useState<PlannerMode>('solo');

  // Step 1: Occasion-First Selection
  const [selectedOccasionId, setSelectedOccasionId] = useState<string>('business_formal');

  // Optional Weekly Schedule Assignment
  const [showDayCalendar, setShowDayCalendar] = useState<boolean>(false);
  const [selectedDay, setSelectedDay] = useState<number>(1);

  // Solo overrides, pinned slots & permutation
  const [soloOverrides, setSoloOverrides] = useState<CustomOutfitOverrides | undefined>(undefined);
  const [pinnedSoloSlots, setPinnedSoloSlots] = useState<Partial<Record<SwapTarget, boolean>>>({});
  const [permutationIndex, setPermutationIndex] = useState<number>(0);

  // Couple profile selection, pinned slots & overrides
  const maleProfiles = useMemo(() => users.filter((u) => u.gender === 'male'), [users]);
  const femaleProfiles = useMemo(() => users.filter((u) => u.gender === 'female'), [users]);

  const [selectedMaleId, setSelectedMaleId] = useState<string>('');
  const [selectedFemaleId, setSelectedFemaleId] = useState<string>('');
  const [couplePermutationIndex, setCouplePermutationIndex] = useState<number>(0);
  const [maleOverrides, setMaleOverrides] = useState<CustomOutfitOverrides | undefined>(undefined);
  const [femaleOverrides, setFemaleOverrides] = useState<CustomOutfitOverrides | undefined>(undefined);
  const [pinnedMaleSlots, setPinnedMaleSlots] = useState<Partial<Record<SwapTarget, boolean>>>({});
  const [pinnedFemaleSlots, setPinnedFemaleSlots] = useState<Partial<Record<SwapTarget, boolean>>>({});

  // Quick partner creator inside Couple Mode
  const [partnerDraftName, setPartnerDraftName] = useState<string>('');

  // Swap modal state
  const [swapModalState, setSwapModalState] = useState<{
    target: SwapTarget;
    scope: 'solo' | 'couple_male' | 'couple_female';
  } | null>(null);
  const [swapOccasionFilter, setSwapOccasionFilter] = useState<string>('all');
  const [swapDayFilter, setSwapDayFilter] = useState<string>('all');

  // Interactive Harmony Breakdown, Saved Looks, Playbook & Fit Checks
  const [showScoreBreakdown, setShowScoreBreakdown] = useState<boolean>(false);
  const [savedLooks, setSavedLooks] = useState<SavedLook[]>(() => {
    try {
      const raw = localStorage.getItem(SAVED_LOOKS_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as SavedLook[]) : [];
    } catch {
      return [];
    }
  });
  const [checkedFitIds, setCheckedFitIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(FIT_CHECKS_KEY);
      return raw ? (JSON.parse(raw) as string[]) : ['skim_dont_squeeze', 'structured_fabrics'];
    } catch {
      return ['skim_dont_squeeze', 'structured_fabrics'];
    }
  });

  // Playbook & Toast UI
  const [showStyleGuide, setShowStyleGuide] = useState<boolean>(true);
  const [guideTab, setGuideTab] = useState<'category' | 'fit' | 'colors' | 'couple'>('category');
  const [wornToast, setWornToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setWornToast(msg);
    setTimeout(() => setWornToast(null), 3000);
  };

  // Handle "Build Outfit Around This Piece" passed from ClosetView
  useEffect(() => {
    if (!initialPinnedItem) return;
    const { item } = initialPinnedItem;
    const slot = getSlotFromCategory(item);
    setPlannerMode('solo');
    if (item.occasion) {
      setSelectedOccasionId(item.occasion);
    }
    const nextOverrides: CustomOutfitOverrides = {};
    if (slot === 'top') nextOverrides.topId = item.id;
    if (slot === 'bottom') nextOverrides.bottomId = item.id;
    if (slot === 'footwear') nextOverrides.footwearId = item.id;
    if (slot === 'belt') nextOverrides.beltId = item.id;
    if (slot === 'watch') nextOverrides.watchId = item.id;
    if (slot === 'socks') nextOverrides.socksId = item.id;

    setSoloOverrides(nextOverrides);
    setPinnedSoloSlots({ [slot]: true });
    setPermutationIndex(0);
    showToast(`Styling around your ${item.colorName} ${item.subCategory.replace('_', ' ')}`);
  }, [initialPinnedItem]);

  // Sync default Male / Female selections
  useEffect(() => {
    if (maleProfiles.length > 0 && !maleProfiles.some((u) => u.id === selectedMaleId)) {
      setSelectedMaleId(activeUser.gender === 'male' ? activeUser.id : maleProfiles[0].id);
    }
    if (femaleProfiles.length > 0 && !femaleProfiles.some((u) => u.id === selectedFemaleId)) {
      setSelectedFemaleId(activeUser.gender === 'female' ? activeUser.id : femaleProfiles[0].id);
    }
  }, [maleProfiles, femaleProfiles, activeUser, selectedMaleId, selectedFemaleId]);

  const selectedMaleUser = maleProfiles.find((u) => u.id === selectedMaleId) || maleProfiles[0];
  const selectedFemaleUser = femaleProfiles.find((u) => u.id === selectedFemaleId) || femaleProfiles[0];

  const maleItems = useMemo(
    () => (selectedMaleUser ? allWardrobeItems.filter((i) => i.userId === selectedMaleUser.id) : []),
    [allWardrobeItems, selectedMaleUser]
  );
  const femaleItems = useMemo(
    () => (selectedFemaleUser ? allWardrobeItems.filter((i) => i.userId === selectedFemaleUser.id) : []),
    [allWardrobeItems, selectedFemaleUser]
  );

  // Active Dress Code driven by Selected Occasion
  const activeDressCode: DressCode = useMemo(() => {
    return (
      dressCodes.find((dc) => dc.id === selectedOccasionId || dc.occasionType === selectedOccasionId) ||
      DEFAULT_DRESS_CODES.find((dc) => dc.id === selectedOccasionId) ||
      dressCodes[0] ||
      DEFAULT_DRESS_CODES[0]
    );
  }, [dressCodes, selectedOccasionId]);

  const activeDaySchedule: DaySchedule = useMemo(() => {
    return (
      schedule.find((s) => s.dayOfWeek === selectedDay) ||
      schedule[0] ||
      DEFAULT_WEEKLY_SCHEDULE[0]
    );
  }, [schedule, selectedDay]);

  // Solo Recommendations
  const generatedOutfits = useMemo(() => {
    const effectiveOverrides =
      soloOverrides ||
      (showDayCalendar && activeDaySchedule.dressCodeId === activeDressCode.id
        ? activeDaySchedule.customOutfit
        : undefined);
    return generateOutfits(
      activeDressCode,
      wardrobeItems,
      effectiveOverrides,
      showDayCalendar ? activeDaySchedule.dayOfWeek : undefined,
      activeUser.gender
    );
  }, [activeDressCode, wardrobeItems, soloOverrides, showDayCalendar, activeDaySchedule, activeUser.gender]);

  const currentOutfit: OutfitRecommendation | undefined = useMemo(() => {
    if (!generatedOutfits || generatedOutfits.length === 0) return undefined;
    return generatedOutfits[permutationIndex % generatedOutfits.length];
  }, [generatedOutfits, permutationIndex]);

  // Couple Recommendations
  const coupleOutfits = useMemo(() => {
    if (!selectedMaleUser || !selectedFemaleUser) return [];
    return generateCoupleOutfits(
      activeDressCode.occasionType,
      activeDressCode,
      maleItems,
      femaleItems,
      {
        maleUserId: selectedMaleUser.id,
        femaleUserId: selectedFemaleUser.id,
        maleOverrides,
        femaleOverrides,
      }
    );
  }, [activeDressCode, selectedMaleUser, selectedFemaleUser, maleItems, femaleItems, maleOverrides, femaleOverrides]);

  const currentCoupleOutfit = useMemo(() => {
    if (!coupleOutfits || coupleOutfits.length === 0) return undefined;
    return coupleOutfits[couplePermutationIndex % coupleOutfits.length];
  }, [coupleOutfits, couplePermutationIndex]);

  // Harmony Breakdown metrics derived live from currentOutfit
  const harmonyMetrics = useMemo(() => {
    if (!currentOutfit) return [];
    const baseScore = currentOutfit.matchScore;
    const hasTopAndBottom = Boolean(currentOutfit.top && currentOutfit.bottom);
    const hasPatternClash = currentOutfit.styleNotes.some((n) => n.toLowerCase().includes('clash'));
    const hasPatternWin = currentOutfit.styleNotes.some((n) => n.toLowerCase().includes('pattern balance'));
    const hasLeatherMatch = currentOutfit.styleNotes.some((n) => n.toLowerCase().includes('leather'));
    const hasFootwear = Boolean(currentOutfit.footwear);

    const colorScore = Math.max(45, Math.min(100, hasTopAndBottom ? baseScore + 4 : baseScore - 8));
    const patternScore = hasPatternClash ? 48 : hasPatternWin ? 96 : 86;
    const formalityScore = Math.max(
      50,
      Math.min(100, currentOutfit.missingElements.length === 0 ? 94 : 72 - currentOutfit.missingElements.length * 8)
    );
    const accessoryScore = hasLeatherMatch
      ? 96
      : currentOutfit.belt || currentOutfit.watch || currentOutfit.socks
      ? hasFootwear
        ? 84
        : 70
      : 62;

    return [
      { label: 'Color & Skin-Tone Balance', score: colorScore },
      { label: 'Pattern & Texture Cohesion', score: patternScore },
      { label: 'Occasion Formality Fit', score: formalityScore },
      { label: 'Leather, Watch & Hosiery', score: accessoryScore },
    ];
  }, [currentOutfit]);

  // Extracted live swatches from active Solo outfit
  const activeSoloSwatches = useMemo(() => {
    if (!currentOutfit) return [];
    const pieces = [
      { label: 'Top', item: currentOutfit.top },
      { label: 'Bottom', item: currentOutfit.bottom },
      { label: 'Footwear', item: currentOutfit.footwear },
      { label: 'Watch', item: currentOutfit.watch },
      { label: 'Belt', item: currentOutfit.belt },
    ];
    return pieces
      .filter((p): p is { label: string; item: WardrobeItem } => Boolean(p.item))
      .map((p) => ({
        label: `${p.label}: ${p.item.colorName}`,
        hex: p.item.colorHex,
      }));
  }, [currentOutfit]);

  const handleSelectOccasion = (codeId: string) => {
    setSelectedOccasionId(codeId);
    setPermutationIndex(0);
    setCouplePermutationIndex(0);
    setSoloOverrides(undefined);
    setPinnedSoloSlots({});
    setMaleOverrides(undefined);
    setFemaleOverrides(undefined);
    setPinnedMaleSlots({});
    setPinnedFemaleSlots({});
  };

  const handleSelectDayFromCalendar = async (dayOfWeek: number) => {
    setSelectedDay(dayOfWeek);
    setPermutationIndex(0);
    setSoloOverrides(undefined);
    setPinnedSoloSlots({});
    const dayObj = schedule.find((s) => s.dayOfWeek === dayOfWeek);
    if (dayObj?.dressCodeId) {
      setSelectedOccasionId(dayObj.dressCodeId);
    }
  };

  // Pin / Unlock individual slot
  const togglePinSlot = (target: SwapTarget, scope: 'solo' | 'couple_male' | 'couple_female') => {
    if (scope === 'solo') {
      const nextPinned = !pinnedSoloSlots[target];
      setPinnedSoloSlots((prev) => ({ ...prev, [target]: nextPinned }));
      if (nextPinned && currentOutfit) {
        const currentId = getSlotOverrideId(soloOverrides, currentOutfit, target);
        if (currentId) {
          setSoloOverrides((prev) => {
            const next = { ...(prev || {}) };
            if (target === 'top') next.topId = currentId;
            if (target === 'bottom') next.bottomId = currentId;
            if (target === 'footwear') next.footwearId = currentId;
            if (target === 'belt') next.beltId = currentId;
            if (target === 'watch') next.watchId = currentId;
            if (target === 'socks') next.socksId = currentId;
            return next;
          });
        }
      }
    } else if (scope === 'couple_male') {
      const nextPinned = !pinnedMaleSlots[target];
      setPinnedMaleSlots((prev) => ({ ...prev, [target]: nextPinned }));
      if (nextPinned && currentCoupleOutfit) {
        const currentId = getSlotOverrideId(maleOverrides, currentCoupleOutfit.maleOutfit, target);
        if (currentId) {
          setMaleOverrides((prev) => {
            const next = { ...(prev || {}) };
            if (target === 'top') next.topId = currentId;
            if (target === 'bottom') next.bottomId = currentId;
            if (target === 'footwear') next.footwearId = currentId;
            if (target === 'belt') next.beltId = currentId;
            if (target === 'watch') next.watchId = currentId;
            if (target === 'socks') next.socksId = currentId;
            return next;
          });
        }
      }
    } else {
      const nextPinned = !pinnedFemaleSlots[target];
      setPinnedFemaleSlots((prev) => ({ ...prev, [target]: nextPinned }));
      if (nextPinned && currentCoupleOutfit) {
        const currentId = getSlotOverrideId(femaleOverrides, currentCoupleOutfit.femaleOutfit, target);
        if (currentId) {
          setFemaleOverrides((prev) => {
            const next = { ...(prev || {}) };
            if (target === 'top') next.topId = currentId;
            if (target === 'bottom') next.bottomId = currentId;
            if (target === 'footwear') next.footwearId = currentId;
            if (target === 'belt') next.beltId = currentId;
            if (target === 'watch') next.watchId = currentId;
            if (target === 'socks') next.socksId = currentId;
            return next;
          });
        }
      }
    }
  };

  // Inline quick-cycle (< / >) through matching wardrobe pieces on any slot card
  const handleCycleSlot = (
    target: SwapTarget,
    scope: 'solo' | 'couple_male' | 'couple_female',
    direction: 1 | -1
  ) => {
    const sourceItems =
      scope === 'couple_male' ? maleItems : scope === 'couple_female' ? femaleItems : wardrobeItems;
    const candidates = sourceItems.filter((item) => matchesSlot(item, target));
    if (candidates.length <= 1) return;

    const currentOutfitObj =
      scope === 'couple_male'
        ? currentCoupleOutfit?.maleOutfit
        : scope === 'couple_female'
        ? currentCoupleOutfit?.femaleOutfit
        : currentOutfit;
    const currentOverrides =
      scope === 'couple_male'
        ? maleOverrides
        : scope === 'couple_female'
        ? femaleOverrides
        : soloOverrides;

    const currentId = getSlotOverrideId(currentOverrides, currentOutfitObj, target);
    const currentIdx = candidates.findIndex((c) => c.id === currentId);
    const nextIdx =
      currentIdx === -1
        ? 0
        : (currentIdx + direction + candidates.length) % candidates.length;
    const nextItemId = candidates[nextIdx].id;

    const buildNext = (base: CustomOutfitOverrides): CustomOutfitOverrides => {
      const next = { ...base };
      if (target === 'top') next.topId = nextItemId;
      if (target === 'bottom') next.bottomId = nextItemId;
      if (target === 'footwear') next.footwearId = nextItemId;
      if (target === 'belt') next.beltId = nextItemId;
      if (target === 'watch') next.watchId = nextItemId;
      if (target === 'socks') next.socksId = nextItemId;
      return next;
    };

    const baseSnapshot: CustomOutfitOverrides = currentOverrides || {
      topId: currentOutfitObj?.top?.id,
      bottomId: currentOutfitObj?.bottom?.id,
      footwearId: currentOutfitObj?.footwear?.id,
      beltId: currentOutfitObj?.belt?.id,
      watchId: currentOutfitObj?.watch?.id,
      socksId: currentOutfitObj?.socks?.id,
    };

    if (scope === 'solo') {
      setSoloOverrides(buildNext(baseSnapshot));
    } else if (scope === 'couple_male') {
      setMaleOverrides(buildNext(baseSnapshot));
      setCouplePermutationIndex(0);
    } else {
      setFemaleOverrides(buildNext(baseSnapshot));
      setCouplePermutationIndex(0);
    }
  };

  // Smart Remix: respects pinned pieces and shuffles unlocked ones
  const handleRemixSolo = () => {
    const hasPins = Object.values(pinnedSoloSlots).some(Boolean);
    if (!hasPins) {
      if (generatedOutfits.length > 1) {
        setPermutationIndex((prev) => (prev + 1) % generatedOutfits.length);
      }
      return;
    }

    // Build overrides containing ONLY pinned items, let outfitEngine auto-pick unpinned, and cycle candidate pool!
    const pinnedOnly: CustomOutfitOverrides = {};
    if (pinnedSoloSlots.top && currentOutfit?.top) pinnedOnly.topId = currentOutfit.top.id;
    if (pinnedSoloSlots.bottom && currentOutfit?.bottom) pinnedOnly.bottomId = currentOutfit.bottom.id;
    if (pinnedSoloSlots.footwear && currentOutfit?.footwear) pinnedOnly.footwearId = currentOutfit.footwear.id;
    if (pinnedSoloSlots.belt && currentOutfit?.belt) pinnedOnly.beltId = currentOutfit.belt.id;
    if (pinnedSoloSlots.watch && currentOutfit?.watch) pinnedOnly.watchId = currentOutfit.watch.id;
    if (pinnedSoloSlots.socks && currentOutfit?.socks) pinnedOnly.socksId = currentOutfit.socks.id;

    setSoloOverrides(pinnedOnly);
    setPermutationIndex((prev) => prev + 1);
  };

  const handlePinCurrentLookToDay = async () => {
    if (!currentOutfit || !activeDaySchedule) return;
    const isAlreadyPinnedSameCode =
      activeDaySchedule.isLocked && activeDaySchedule.dressCodeId === activeDressCode.id;

    await onUpdateDaySchedule({
      ...activeDaySchedule,
      dressCodeId: activeDressCode.id,
      selectedOccasion: activeDressCode.occasionType,
      isLocked: !isAlreadyPinnedSameCode,
      customOutfit: !isAlreadyPinnedSameCode
        ? {
            topId: currentOutfit.top?.id,
            bottomId: currentOutfit.bottom?.id,
            footwearId: currentOutfit.footwear?.id,
            beltId: currentOutfit.belt?.id,
            watchId: currentOutfit.watch?.id,
            socksId: currentOutfit.socks?.id,
          }
        : undefined,
    });
    showToast(
      !isAlreadyPinnedSameCode
        ? `Pinned ${activeDressCode.name} look to ${activeDaySchedule.dayName}`
        : `Unpinned ${activeDaySchedule.dayName}`
    );
  };

  const handleMarkAsWorn = async () => {
    if (!currentOutfit) return;
    const ids: string[] = [];
    if (currentOutfit.top) ids.push(currentOutfit.top.id);
    if (currentOutfit.bottom) ids.push(currentOutfit.bottom.id);
    if (currentOutfit.footwear) ids.push(currentOutfit.footwear.id);
    if (currentOutfit.belt) ids.push(currentOutfit.belt.id);
    if (currentOutfit.watch) ids.push(currentOutfit.watch.id);
    if (currentOutfit.socks) ids.push(currentOutfit.socks.id);

    if (ids.length > 0) {
      await onMarkWorn(ids);
      showToast(`Look recorded for ${activeUser.name} · Wear counts updated`);
    }
  };

  const handleMarkCoupleWorn = async () => {
    if (!currentCoupleOutfit) return;
    const ids: string[] = [];
    const pushOutfitIds = (o: OutfitRecommendation) => {
      if (o.top) ids.push(o.top.id);
      if (o.bottom) ids.push(o.bottom.id);
      if (o.footwear) ids.push(o.footwear.id);
      if (o.belt) ids.push(o.belt.id);
      if (o.watch) ids.push(o.watch.id);
      if (o.socks) ids.push(o.socks.id);
    };
    pushOutfitIds(currentCoupleOutfit.maleOutfit);
    pushOutfitIds(currentCoupleOutfit.femaleOutfit);

    if (ids.length > 0) {
      await onMarkWorn(ids);
      showToast(
        `Couple look recorded for ${selectedMaleUser?.name || 'Him'} & ${selectedFemaleUser?.name || 'Her'}`
      );
    }
  };

  // Save current look bookmark
  const handleSaveBookmark = () => {
    if (plannerMode === 'solo' && currentOutfit) {
      const look: SavedLook = {
        id: `look_${Date.now()}`,
        userId: activeUser.id,
        mode: 'solo',
        occasionId: activeDressCode.id,
        occasionName: activeDressCode.name,
        title: `${activeDressCode.name} · ${currentOutfit.top?.colorName || 'Look'}`,
        score: currentOutfit.matchScore,
        swatches: activeSoloSwatches.slice(0, 4).map((s) => s.hex),
        soloOverrides: {
          topId: currentOutfit.top?.id,
          bottomId: currentOutfit.bottom?.id,
          footwearId: currentOutfit.footwear?.id,
          beltId: currentOutfit.belt?.id,
          watchId: currentOutfit.watch?.id,
          socksId: currentOutfit.socks?.id,
        },
        createdAt: Date.now(),
      };
      const next = [look, ...savedLooks].slice(0, 12);
      setSavedLooks(next);
      localStorage.setItem(SAVED_LOOKS_KEY, JSON.stringify(next));
      showToast('Look saved to your favorites');
    } else if (plannerMode === 'couple' && currentCoupleOutfit && selectedMaleUser && selectedFemaleUser) {
      const look: SavedLook = {
        id: `look_${Date.now()}`,
        userId: `${selectedMaleUser.id}::${selectedFemaleUser.id}`,
        maleUserId: selectedMaleUser.id,
        femaleUserId: selectedFemaleUser.id,
        mode: 'couple',
        occasionId: activeDressCode.id,
        occasionName: activeDressCode.name,
        title: `${selectedMaleUser.name} & ${selectedFemaleUser.name} · ${activeDressCode.name} · ${currentCoupleOutfit.strategy}`,
        score: currentCoupleOutfit.coupleScore,
        swatches: currentCoupleOutfit.sharedPalette.slice(0, 4).map((s) => s.hex),
        maleOverrides: {
          topId: currentCoupleOutfit.maleOutfit.top?.id,
          bottomId: currentCoupleOutfit.maleOutfit.bottom?.id,
          footwearId: currentCoupleOutfit.maleOutfit.footwear?.id,
          beltId: currentCoupleOutfit.maleOutfit.belt?.id,
          watchId: currentCoupleOutfit.maleOutfit.watch?.id,
          socksId: currentCoupleOutfit.maleOutfit.socks?.id,
        },
        femaleOverrides: {
          topId: currentCoupleOutfit.femaleOutfit.top?.id,
          bottomId: currentCoupleOutfit.femaleOutfit.bottom?.id,
          footwearId: currentCoupleOutfit.femaleOutfit.footwear?.id,
          beltId: currentCoupleOutfit.femaleOutfit.belt?.id,
          watchId: currentCoupleOutfit.femaleOutfit.watch?.id,
          socksId: currentCoupleOutfit.femaleOutfit.socks?.id,
        },
        createdAt: Date.now(),
      };
      const next = [look, ...savedLooks].slice(0, 12);
      setSavedLooks(next);
      localStorage.setItem(SAVED_LOOKS_KEY, JSON.stringify(next));
      showToast(`Couple look saved for ${selectedMaleUser.name} & ${selectedFemaleUser.name}`);
    }
  };

  const handleApplySavedLook = (look: SavedLook) => {
    if (look.mode === 'solo') {
      const targetUser = users.find((u) => u.id === look.userId);
      if (!targetUser || targetUser.id !== activeUser.id) {
        showToast('Cannot apply saved look: it belongs to a different wardrobe profile.');
        return;
      }
      const userWardrobe = allWardrobeItems.filter((i) => (i.userId || 'user_default') === targetUser.id);
      if (!overridesBelongToWardrobe(look.soloOverrides, userWardrobe)) {
        showToast('Cannot apply saved look: original garments are no longer in this wardrobe.');
        return;
      }

      setPlannerMode('solo');
      setSelectedOccasionId(look.occasionId);
      setSoloOverrides(look.soloOverrides);
      setPinnedSoloSlots({});
      setPermutationIndex(0);
      showToast(`Applied saved look: ${look.title}`);
      return;
    }

    if (!look.maleUserId || !look.femaleUserId) {
      showToast('Cannot apply saved couple look: missing original profile pair.');
      return;
    }

    const originalMale = maleProfiles.find((u) => u.id === look.maleUserId);
    const originalFemale = femaleProfiles.find((u) => u.id === look.femaleUserId);
    if (!originalMale || !originalFemale) {
      showToast('Cannot apply saved couple look: original profile pair is no longer available.');
      return;
    }

    const originalMaleItems = allWardrobeItems.filter((i) => i.userId === originalMale.id);
    const originalFemaleItems = allWardrobeItems.filter((i) => i.userId === originalFemale.id);

    const maleValid = overridesBelongToWardrobe(look.maleOverrides, originalMaleItems);
    const femaleValid = overridesBelongToWardrobe(look.femaleOverrides, originalFemaleItems);

    if (!maleValid || !femaleValid) {
      showToast('Cannot apply saved couple look: original garments were deleted or moved.');
      return;
    }

    setPlannerMode('couple');
    setSelectedOccasionId(look.occasionId);
    setSelectedMaleId(originalMale.id);
    setSelectedFemaleId(originalFemale.id);
    setMaleOverrides(look.maleOverrides);
    setFemaleOverrides(look.femaleOverrides);
    setPinnedMaleSlots({});
    setPinnedFemaleSlots({});
    setCouplePermutationIndex(0);
    showToast(`Applied saved couple look for ${originalMale.name} & ${originalFemale.name}`);
  };

  const handleDeleteSavedLook = (id: string) => {
    const next = savedLooks.filter((l) => l.id !== id);
    setSavedLooks(next);
    localStorage.setItem(SAVED_LOOKS_KEY, JSON.stringify(next));
  };

  const visibleSavedLooks = useMemo(
    () =>
      savedLooks.filter((l) => {
        if (plannerMode === 'solo') {
          return l.mode === 'solo' && l.userId === activeUser.id;
        }
        if (!selectedMaleUser || !selectedFemaleUser) return false;
        return (
          l.mode === 'couple' &&
          Boolean(l.maleUserId) &&
          Boolean(l.femaleUserId) &&
          l.maleUserId === selectedMaleUser.id &&
          l.femaleUserId === selectedFemaleUser.id
        );
      }),
    [savedLooks, plannerMode, activeUser.id, selectedMaleUser, selectedFemaleUser]
  );

  // Try one of the 5 Foolproof Formulas from the active user's closet
  const handleTryFormulaFromCloset = (formula: (typeof FOOLPROOF_FORMULAS)[number]) => {
    setPlannerMode('solo');
    setSelectedOccasionId(formula.occasion);
    const keywords = formula.swatches.map((s) => s.label.toLowerCase());
    const findBest = (cat: 'top' | 'bottom' | 'footwear') => {
      const pool = wardrobeItems.filter((i) => i.category === cat);
      if (pool.length === 0) return undefined;
      return (
        pool.find((item) =>
          keywords.some((kw) =>
            item.colorName
              .toLowerCase()
              .split(/[\s/]+/)
              .some((tok) => tok.length > 2 && kw.includes(tok))
          )
        ) || pool[0]
      );
    };
    const topMatch = findBest('top');
    const bottomMatch = findBest('bottom');
    const footMatch = findBest('footwear');
    setSoloOverrides({
      topId: topMatch?.id,
      bottomId: bottomMatch?.id,
      footwearId: footMatch?.id,
    });
    setPinnedSoloSlots({});
    setPermutationIndex(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(`Applied "${formula.name}" using your closet pieces`);
  };

  const toggleFitCheck = (ruleId: string) => {
    const next = checkedFitIds.includes(ruleId)
      ? checkedFitIds.filter((id) => id !== ruleId)
      : [...checkedFitIds, ruleId];
    setCheckedFitIds(next);
    localStorage.setItem(FIT_CHECKS_KEY, JSON.stringify(next));
  };

  const handleSwapItem = async (newItemId: string) => {
    if (!swapModalState) return;
    const { target, scope } = swapModalState;

    const applyTarget = (base: CustomOutfitOverrides): CustomOutfitOverrides => {
      const next = { ...base };
      if (target === 'top') next.topId = newItemId;
      if (target === 'bottom') next.bottomId = newItemId;
      if (target === 'footwear') next.footwearId = newItemId;
      if (target === 'belt') next.beltId = newItemId;
      if (target === 'watch') next.watchId = newItemId;
      if (target === 'socks') next.socksId = newItemId;
      return next;
    };

    if (scope === 'solo') {
      const base: CustomOutfitOverrides = soloOverrides || {
        topId: currentOutfit?.top?.id,
        bottomId: currentOutfit?.bottom?.id,
        footwearId: currentOutfit?.footwear?.id,
        beltId: currentOutfit?.belt?.id,
        watchId: currentOutfit?.watch?.id,
        socksId: currentOutfit?.socks?.id,
      };
      setSoloOverrides(applyTarget(base));
    } else if (scope === 'couple_male') {
      const base: CustomOutfitOverrides = maleOverrides || {
        topId: currentCoupleOutfit?.maleOutfit.top?.id,
        bottomId: currentCoupleOutfit?.maleOutfit.bottom?.id,
        footwearId: currentCoupleOutfit?.maleOutfit.footwear?.id,
        beltId: currentCoupleOutfit?.maleOutfit.belt?.id,
        watchId: currentCoupleOutfit?.maleOutfit.watch?.id,
        socksId: currentCoupleOutfit?.maleOutfit.socks?.id,
      };
      setMaleOverrides(applyTarget(base));
      setCouplePermutationIndex(0);
    } else if (scope === 'couple_female') {
      const base: CustomOutfitOverrides = femaleOverrides || {
        topId: currentCoupleOutfit?.femaleOutfit.top?.id,
        bottomId: currentCoupleOutfit?.femaleOutfit.bottom?.id,
        footwearId: currentCoupleOutfit?.femaleOutfit.footwear?.id,
        beltId: currentCoupleOutfit?.femaleOutfit.belt?.id,
        watchId: currentCoupleOutfit?.femaleOutfit.watch?.id,
        socksId: currentCoupleOutfit?.femaleOutfit.socks?.id,
      };
      setFemaleOverrides(applyTarget(base));
      setCouplePermutationIndex(0);
    }

    setSwapModalState(null);
  };

  // Candidates for active Swap modal
  const swapPool = useMemo(() => {
    if (!swapModalState) return [];
    const sourceItems =
      swapModalState.scope === 'couple_male'
        ? maleItems
        : swapModalState.scope === 'couple_female'
        ? femaleItems
        : wardrobeItems;

    return sourceItems.filter((item) => {
      if (!matchesSlot(item, swapModalState.target)) return false;
      if (swapOccasionFilter !== 'all' && item.occasion !== swapOccasionFilter) return false;
      if (swapDayFilter !== 'all') {
        const targetDow = parseInt(swapDayFilter, 10);
        if (item.preferredDay !== undefined && item.preferredDay !== -1 && item.preferredDay !== targetDow) {
          return false;
        }
      }
      return true;
    });
  }, [swapModalState, maleItems, femaleItems, wardrobeItems, swapOccasionFilter, swapDayFilter]);

  const swapOwnerUser: UserProfile =
    swapModalState?.scope === 'couple_male' && selectedMaleUser
      ? selectedMaleUser
      : swapModalState?.scope === 'couple_female' && selectedFemaleUser
      ? selectedFemaleUser
      : activeUser;

  const activeDressCodeName = activeDressCode?.name || 'Outfit';
  const activeFormality = (activeDressCode?.targetFormality || 'formal').replace('_', ' ');

  const guideMap = activeUser.gender === 'female' ? WOMENS_CATEGORY_GUIDES : PUNE_CATEGORY_GUIDES;
  const activeGuide = guideMap[activeDressCode.occasionType] || guideMap.business_formal;

  // Interactive studio garment tile (Pin + Quick Cycle + Swap)
  const renderPieceCard = (
    label: string,
    item: WardrobeItem | null | undefined,
    target: SwapTarget,
    scope: 'solo' | 'couple_male' | 'couple_female',
    ownerUser: UserProfile,
    fallbackIcon: React.ReactNode,
    subtitle: string,
    compact: boolean = false
  ) => {
    const sourceItems =
      scope === 'couple_male' ? maleItems : scope === 'couple_female' ? femaleItems : wardrobeItems;
    const candidateCount = sourceItems.filter((i) => matchesSlot(i, target)).length;
    const isPinned =
      scope === 'solo'
        ? Boolean(pinnedSoloSlots[target])
        : scope === 'couple_male'
        ? Boolean(pinnedMaleSlots[target])
        : Boolean(pinnedFemaleSlots[target]);

    const openUploadForOwner = async () => {
      if (ownerUser.id !== activeUser.id) {
        await onSelectUser(ownerUser);
      }
      onOpenUpload();
    };

    return (
      <div
        className={`group bg-white dark:bg-slate-900 rounded-2xl ${
          compact ? 'p-2.5' : 'p-3.5'
        } border transition-all duration-200 flex flex-col justify-between ${
          isPinned
            ? 'border-amber-500 ring-1 ring-amber-500/30 shadow-sm'
            : 'border-slate-200 dark:border-slate-800 shadow-xs hover:border-slate-300 dark:hover:border-slate-700'
        }`}
      >
        <div>
          <div className="flex items-center justify-between gap-1 mb-2">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 truncate">
              {label}
            </span>
            <div className="flex items-center gap-1 shrink-0">
              {item && (
                <button
                  type="button"
                  onClick={() => togglePinSlot(target, scope)}
                  title={isPinned ? 'Unpin this piece' : 'Pin this piece while remixing'}
                  className={`p-1 rounded-md transition-colors ${
                    isPinned
                      ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                      : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                  }`}
                >
                  <Pin className="w-3 h-3" />
                </button>
              )}
              {item && (
                <button
                  type="button"
                  onClick={() => {
                    setSwapOccasionFilter('all');
                    setSwapDayFilter('all');
                    setSwapModalState({ target, scope });
                  }}
                  className="text-[11px] font-semibold text-amber-700 dark:text-amber-400 hover:underline"
                >
                  Pick
                </button>
              )}
            </div>
          </div>

          {item ? (
            <div className="space-y-2">
              <div className="aspect-square rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 relative">
                <button
                  type="button"
                  onClick={() => {
                    setSwapOccasionFilter('all');
                    setSwapDayFilter('all');
                    setSwapModalState({ target, scope });
                  }}
                  className="w-full h-full block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                  title="Click to browse all options"
                >
                  <img
                    src={item.imageData}
                    alt={`${item.colorName} ${item.subCategory.replace('_', ' ')}`}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                  />
                </button>
                <div
                  className="absolute top-2 right-2 w-3.5 h-3.5 rounded-full border-2 border-white dark:border-slate-900 shadow-xs"
                  style={{ backgroundColor: item.colorHex }}
                  title={item.colorName}
                />

                {/* Inline Quick-Cycle Arrows when multiple pieces exist */}
                {candidateCount > 1 && (
                  <div className="absolute inset-x-1.5 bottom-1.5 flex items-center justify-between opacity-95 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCycleSlot(target, scope, -1);
                      }}
                      className="w-7 h-7 rounded-full bg-white/95 dark:bg-slate-900/95 text-slate-800 dark:text-slate-100 shadow border border-slate-200 dark:border-slate-700 flex items-center justify-center hover:bg-amber-500 hover:text-white transition-colors"
                      title={`Previous ${label}`}
                      aria-label={`Previous ${label}`}
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCycleSlot(target, scope, 1);
                      }}
                      className="w-7 h-7 rounded-full bg-white/95 dark:bg-slate-900/95 text-slate-800 dark:text-slate-100 shadow border border-slate-200 dark:border-slate-700 flex items-center justify-center hover:bg-amber-500 hover:text-white transition-colors"
                      title={`Next ${label}`}
                      aria-label={`Next ${label}`}
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              <div>
                <h4 className="text-xs font-semibold text-slate-900 dark:text-white capitalize truncate">
                  {item.subCategory.replace('_', ' ')}
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {item.colorName} · {item.pattern || 'solid'}
                </p>
              </div>
            </div>
          ) : (
            <div className="aspect-square rounded-xl border border-dashed border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center p-2 text-center bg-slate-50/50 dark:bg-slate-800/20">
              <div className="mb-1 text-slate-400">{fallbackIcon}</div>
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Empty</p>
              <button
                type="button"
                onClick={openUploadForOwner}
                className="text-[11px] font-semibold text-amber-700 dark:text-amber-400 underline mt-0.5"
              >
                Upload
              </button>
            </div>
          )}
        </div>

        {!compact && (
          <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span className="truncate font-mono tabular-nums">
              {item ? `Worn ${item.wearCount}x` : subtitle}
            </span>
            {candidateCount > 1 && (
              <span className="text-[10px] font-mono tabular-nums text-slate-400">
                {candidateCount} opts
              </span>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* STEP 1: OCCASION-FIRST STUDIO CONTROLS */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 shadow-sm border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg sm:text-xl font-semibold text-slate-900 dark:text-white tracking-tight">
              Choose the Occasion
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Active dress code: <strong className="text-slate-900 dark:text-white">{activeDressCodeName}</strong> ·{' '}
              <span className="capitalize">{activeFormality}</span>
            </p>
          </div>

          {/* Solo vs Couple Segmented Switch + Optional Day Schedule */}
          <div className="flex items-center gap-2 flex-wrap">
            <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setPlannerMode('solo')}
                className={`flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  plannerMode === 'solo'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <User className="w-3.5 h-3.5" />
                <span>Solo · {activeUser.name}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlannerMode('couple');
                  setGuideTab('couple');
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  plannerMode === 'couple'
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>Couple Outfits</span>
              </button>
            </div>

            {plannerMode === 'solo' && (
              <button
                type="button"
                onClick={() => setShowDayCalendar((prev) => !prev)}
                className={`flex items-center gap-1.5 px-3 min-h-[40px] rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap ${
                  showDayCalendar
                    ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>{showDayCalendar ? 'Hide Week' : 'Week Pin'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Occasion Selector Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
          {dressCodes.map((code) => {
            const isCurrentType = activeDressCode?.id === code.id;
            const cleanName = (code.name || 'Code').replace(' / Ethnic', '').replace(' / Evening', '');

            return (
              <button
                key={code.id}
                type="button"
                onClick={() => handleSelectOccasion(code.id)}
                className={`flex flex-col items-start justify-between p-3 min-h-[76px] rounded-xl border transition-all duration-150 active:scale-[0.98] text-left group ${
                  isCurrentType
                    ? 'bg-slate-900 text-white border-slate-900 dark:bg-amber-500 dark:text-slate-950 dark:border-amber-500 shadow-sm'
                    : 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div
                  className={`p-1.5 rounded-lg ${
                    isCurrentType
                      ? 'bg-white/15 dark:bg-slate-950/15 text-amber-400 dark:text-slate-950'
                      : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700'
                  }`}
                >
                  {getOccasionIcon(code.id)}
                </div>
                <div className="mt-2 w-full">
                  <div className="text-xs font-semibold truncate">{cleanName}</div>
                  <div
                    className={`text-[10px] capitalize truncate ${
                      isCurrentType ? 'text-slate-300 dark:text-slate-900/80' : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {(code.targetFormality || 'casual').replace('_', ' ')}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Optional Weekly Day Calendar Assignment */}
        {plannerMode === 'solo' && showDayCalendar && (
          <div className="pt-3.5 border-t border-slate-100 dark:border-slate-800 space-y-2.5 animate-fade-in">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                Weekly Rotation · {activeUser.name}
              </span>
              <span className="text-slate-500 dark:text-slate-400">
                Select a day to view or pin this look
              </span>
            </div>
            <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
              {schedule.map((day) => {
                const isSelected = day.dayOfWeek === selectedDay;
                const isToday = day.dayOfWeek === todayDow;
                const code = dressCodes.find((c) => c.id === day.dressCodeId);
                const codeLabel = code?.name ? code.name.replace(' / Ethnic', '').replace(' / Evening', '') : 'Formal';

                return (
                  <button
                    key={day.dayOfWeek}
                    type="button"
                    onClick={() => handleSelectDayFromCalendar(day.dayOfWeek)}
                    className={`flex flex-col items-center justify-center p-2 rounded-xl border transition-colors text-center ${
                      isSelected
                        ? 'bg-slate-900 text-white border-slate-900 dark:bg-amber-500 dark:text-slate-950 dark:border-amber-500'
                        : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className="text-[11px] font-semibold">
                      {(day.shortName || DAY_NAMES[day.dayOfWeek]).substring(0, 3)}
                    </span>
                    <span className="text-[10px] truncate max-w-full opacity-80">{codeLabel}</span>
                    {isToday && (
                      <span className="text-[9px] font-semibold text-amber-600 dark:text-amber-400 mt-0.5">
                        Today
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* SAVED FAVORITES SHELF (When user has saved looks in current mode) */}
      {visibleSavedLooks.length > 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl px-4 py-3 border border-slate-200 dark:border-slate-800 shadow-xs flex items-center gap-3 overflow-x-auto">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 shrink-0">
            <Bookmark className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span>Saved Looks:</span>
          </div>
          <div className="flex items-center gap-2">
            {visibleSavedLooks.map((look) => (
              <div
                key={look.id}
                className="flex items-center gap-2 pl-2.5 pr-1.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 shrink-0"
              >
                <button
                  type="button"
                  onClick={() => handleApplySavedLook(look)}
                  className="flex items-center gap-2 text-left hover:opacity-80"
                >
                  <div className="flex -space-x-1">
                    {look.swatches.map((hex, i) => (
                      <span
                        key={i}
                        className="w-3 h-3 rounded-full border border-white dark:border-slate-900"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                  <span className="text-xs font-medium text-slate-900 dark:text-white whitespace-nowrap">
                    {look.title}
                  </span>
                  <span className="text-[11px] font-mono tabular-nums text-amber-700 dark:text-amber-400">
                    {look.score}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteSavedLook(look.id)}
                  className="p-1 text-slate-400 hover:text-red-500 rounded"
                  aria-label="Remove saved look"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODE A: COUPLE MATCHING OUTFITS (HIS & HERS)                          */}
      {/* ===================================================================== */}
      {plannerMode === 'couple' && (
        <div className="space-y-6">
          {/* Couple Profile Picker & Controls */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0 border border-amber-200/70 dark:border-amber-800/40">
                  <HeartHandshake className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                    Couple Studio · {activeDressCodeName}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Pin any garment on either partner and cycle pieces to see live color-echo harmony.
                  </p>
                </div>
              </div>

              {coupleOutfits.length > 0 && (
                <div className="flex items-center gap-2 shrink-0 flex-wrap">
                  <button
                    type="button"
                    onClick={handleSaveBookmark}
                    className="flex items-center gap-1.5 px-3 min-h-[38px] text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    <Bookmark className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                    <span>Save Pair</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      coupleOutfits.length > 1 &&
                      setCouplePermutationIndex((prev) => (prev + 1) % coupleOutfits.length)
                    }
                    disabled={coupleOutfits.length <= 1}
                    className="flex items-center gap-1.5 px-3.5 min-h-[38px] text-xs font-semibold rounded-xl border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span className="font-mono tabular-nums">
                      Shuffle ({couplePermutationIndex + 1}/{coupleOutfits.length})
                    </span>
                  </button>
                </div>
              )}
            </div>

            {/* His & Her Account Pickers */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 shrink-0">
                    ♂ His Closet:
                  </span>
                  {maleProfiles.length > 0 ? (
                    <select
                      aria-label="Select male profile"
                      value={selectedMaleUser?.id || ''}
                      onChange={(e) => {
                        setSelectedMaleId(e.target.value);
                        setMaleOverrides(undefined);
                        setPinnedMaleSlots({});
                        setCouplePermutationIndex(0);
                      }}
                      className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                    >
                      {maleProfiles.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.name}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <span className="text-xs text-slate-500">No Male profile</span>
                  )}
                </div>
                {selectedMaleUser ? (
                  <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                    {maleItems.length} pieces
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onAddUser('Ashutosh', 'male', '#1e3a8a')}
                    className="text-xs font-semibold text-amber-700 dark:text-amber-400 underline"
                  >
                    + Create Male Account
                  </button>
                )}
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 shrink-0">
                    ♀ Her Closet:
                  </span>
                  {femaleProfiles.length > 0 ? (
                    <select
                      aria-label="Select female profile"
                      value={selectedFemaleUser?.id || ''}
                      onChange={(e) => {
                        setSelectedFemaleId(e.target.value);
                        setFemaleOverrides(undefined);
                        setPinnedFemaleSlots({});
                        setCouplePermutationIndex(0);
                      }}
                      className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                    >
                      {femaleProfiles.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.name}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        placeholder="Partner name"
                        value={partnerDraftName}
                        onChange={(e) => setPartnerDraftName(e.target.value)}
                        className="px-2 py-1 text-xs rounded-lg border border-slate-300 bg-white dark:bg-slate-900 w-28"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          await onAddUser(partnerDraftName.trim() || 'Ananya', 'female', '#831843');
                          setPartnerDraftName('');
                        }}
                        className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-amber-600 text-white"
                      >
                        + Add
                      </button>
                    </div>
                  )}
                </div>
                {selectedFemaleUser && (
                  <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                    {femaleItems.length} pieces
                  </span>
                )}
              </div>
            </div>
          </div>

          {!selectedMaleUser || !selectedFemaleUser || maleItems.length === 0 || femaleItems.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-8 sm:p-10 text-center border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400 flex items-center justify-center mx-auto">
                <Users className="w-7 h-7" />
              </div>
              <div>
                <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                  Both Closets Need Pieces for Couple Matching
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-lg mx-auto">
                  {maleItems.length === 0 && femaleItems.length === 0
                    ? `Upload garments for both ${selectedMaleUser?.name || 'His profile'} and ${selectedFemaleUser?.name || 'Her profile'}, or load coordinated starter capsules right away.`
                    : maleItems.length === 0
                    ? `${selectedMaleUser?.name || 'His closet'} has 0 pieces.`
                    : `${selectedFemaleUser?.name || 'Her closet'} has 0 pieces.`}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={onOpenUpload}
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 text-xs font-semibold shadow-sm"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>Upload Clothes to {activeUser.name}</span>
                </button>
                {selectedMaleUser && selectedFemaleUser && (
                  <button
                    type="button"
                    onClick={() => onLoadSampleCapsulesForCouple(selectedMaleUser, selectedFemaleUser)}
                    className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold shadow-sm"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Load Coordinated Couple Capsules</span>
                  </button>
                )}
              </div>
            </div>
          ) : (
            currentCoupleOutfit && (
              <>
                {/* Couple Color-Echo Bridge & Radial Score */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <ScoreRing score={currentCoupleOutfit.coupleScore} size={74} label="Couple" />
                      <div>
                        <div className="text-xs text-amber-700 dark:text-amber-400 font-semibold">
                          Color-Echo Harmony
                        </div>
                        <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                          {currentCoupleOutfit.strategy}
                        </h3>
                        <div className="flex items-center gap-2 mt-1.5">
                          <span className="text-[11px] text-slate-500 dark:text-slate-400">Shared Palette:</span>
                          <div className="flex items-center gap-1.5">
                            {currentCoupleOutfit.sharedPalette.map((swatch, idx) => (
                              <span
                                key={`${swatch.label}-${idx}`}
                                title={swatch.label}
                                className="w-4 h-4 rounded-full border border-slate-300 dark:border-slate-600 shadow-xs"
                                style={{ backgroundColor: swatch.hex }}
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
                      <button
                        type="button"
                        onClick={() => {
                          // Anchor His primary top and let engine auto-pick matching Her look
                          setMaleOverrides({ topId: currentCoupleOutfit.maleOutfit.top?.id });
                          setFemaleOverrides(undefined);
                          setCouplePermutationIndex(0);
                          showToast(`Synced ${selectedFemaleUser.name}'s look to ${selectedMaleUser.name}'s top`);
                        }}
                        className="px-3 min-h-[38px] text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        Sync Her to Him
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setFemaleOverrides({ topId: currentCoupleOutfit.femaleOutfit.top?.id });
                          setMaleOverrides(undefined);
                          setCouplePermutationIndex(0);
                          showToast(`Synced ${selectedMaleUser.name}'s look to ${selectedFemaleUser.name}'s look`);
                        }}
                        className="px-3 min-h-[38px] text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        Sync Him to Her
                      </button>
                      <button
                        type="button"
                        onClick={handleMarkCoupleWorn}
                        className="flex items-center gap-1.5 px-4 min-h-[38px] text-xs font-semibold rounded-xl bg-slate-900 hover:bg-slate-800 text-white dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400 transition-transform active:scale-[0.98]"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 dark:text-slate-950" />
                        <span>Wear Both Today</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                    {currentCoupleOutfit.coordinationNotes.map((note, idx) => (
                      <div
                        key={idx}
                        className="text-xs text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/40 px-3.5 py-2.5 rounded-xl flex items-start gap-2"
                      >
                        <span className="text-amber-600 dark:text-amber-400 shrink-0 mt-0.5">•</span>
                        <span>{note}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Side-by-Side His & Her Outfits */}
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
                  {/* HIS OUTFIT */}
                  <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                      <div className="flex items-center gap-2.5">
                        <div
                          className="w-8 h-8 rounded-lg text-white font-bold text-xs flex items-center justify-center"
                          style={{ backgroundColor: selectedMaleUser.avatarColor }}
                        >
                          {selectedMaleUser.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                            {selectedMaleUser.name} · Menswear
                          </h3>
                          <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                            Individual Harmony: {currentCoupleOutfit.maleOutfit.matchScore}/100
                          </p>
                        </div>
                      </div>
                      {maleOverrides && (
                        <button
                          type="button"
                          onClick={() => {
                            setMaleOverrides(undefined);
                            setPinnedMaleSlots({});
                          }}
                          className="text-xs text-amber-700 dark:text-amber-400 underline font-semibold"
                        >
                          Reset Auto
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {renderPieceCard(
                        'Top',
                        currentCoupleOutfit.maleOutfit.top,
                        'top',
                        'couple_male',
                        selectedMaleUser,
                        <Shirt className="w-5 h-5" />,
                        'Top garment',
                        true
                      )}
                      {renderPieceCard(
                        'Bottom',
                        currentCoupleOutfit.maleOutfit.bottom,
                        'bottom',
                        'couple_male',
                        selectedMaleUser,
                        <span className="text-base">👖</span>,
                        'Bottom piece',
                        true
                      )}
                      {renderPieceCard(
                        'Footwear',
                        currentCoupleOutfit.maleOutfit.footwear,
                        'footwear',
                        'couple_male',
                        selectedMaleUser,
                        <Footprints className="w-5 h-5" />,
                        'Shoes',
                        true
                      )}
                      {renderPieceCard(
                        'Belt',
                        currentCoupleOutfit.maleOutfit.belt,
                        'belt',
                        'couple_male',
                        selectedMaleUser,
                        <span className="text-base">🎗️</span>,
                        'Leather match',
                        true
                      )}
                      {renderPieceCard(
                        'Watch',
                        currentCoupleOutfit.maleOutfit.watch,
                        'watch',
                        'couple_male',
                        selectedMaleUser,
                        <span className="text-base">⌚</span>,
                        'Timepiece',
                        true
                      )}
                      {renderPieceCard(
                        'Socks',
                        currentCoupleOutfit.maleOutfit.socks,
                        'socks',
                        'couple_male',
                        selectedMaleUser,
                        <span className="text-base">🧦</span>,
                        'Hosiery',
                        true
                      )}
                    </div>
                  </div>

                  {/* HER OUTFIT */}
                  <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                      <div className="flex items-center gap-2.5">
                        <div
                          className="w-8 h-8 rounded-lg text-white font-bold text-xs flex items-center justify-center"
                          style={{ backgroundColor: selectedFemaleUser.avatarColor }}
                        >
                          {selectedFemaleUser.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                            {selectedFemaleUser.name} · Womenswear
                          </h3>
                          <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                            Individual Harmony: {currentCoupleOutfit.femaleOutfit.matchScore}/100
                          </p>
                        </div>
                      </div>
                      {femaleOverrides && (
                        <button
                          type="button"
                          onClick={() => {
                            setFemaleOverrides(undefined);
                            setPinnedFemaleSlots({});
                          }}
                          className="text-xs text-amber-700 dark:text-amber-400 underline font-semibold"
                        >
                          Reset Auto
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {renderPieceCard(
                        currentCoupleOutfit.femaleOutfit.top?.subCategory === 'dress' ||
                          currentCoupleOutfit.femaleOutfit.top?.subCategory === 'saree_lehenga'
                          ? 'Primary Outfit'
                          : 'Top / Blouse',
                        currentCoupleOutfit.femaleOutfit.top,
                        'top',
                        'couple_female',
                        selectedFemaleUser,
                        <Shirt className="w-5 h-5" />,
                        'Primary piece',
                        true
                      )}
                      {renderPieceCard(
                        'Bottom / Skirt',
                        currentCoupleOutfit.femaleOutfit.bottom,
                        'bottom',
                        'couple_female',
                        selectedFemaleUser,
                        <span className="text-base">👗</span>,
                        'Optional for one-piece',
                        true
                      )}
                      {renderPieceCard(
                        'Footwear',
                        currentCoupleOutfit.femaleOutfit.footwear,
                        'footwear',
                        'couple_female',
                        selectedFemaleUser,
                        <Footprints className="w-5 h-5" />,
                        'Heels / Flats / Juttis',
                        true
                      )}
                      {renderPieceCard(
                        'Belt',
                        currentCoupleOutfit.femaleOutfit.belt,
                        'belt',
                        'couple_female',
                        selectedFemaleUser,
                        <span className="text-base">🎗️</span>,
                        'Optional accent',
                        true
                      )}
                      {renderPieceCard(
                        'Watch',
                        currentCoupleOutfit.femaleOutfit.watch,
                        'watch',
                        'couple_female',
                        selectedFemaleUser,
                        <span className="text-base">⌚</span>,
                        'Timepiece',
                        true
                      )}
                      {renderPieceCard(
                        'Socks / Hosiery',
                        currentCoupleOutfit.femaleOutfit.socks,
                        'socks',
                        'couple_female',
                        selectedFemaleUser,
                        <span className="text-base">🧦</span>,
                        'Optional',
                        true
                      )}
                    </div>
                  </div>
                </div>
              </>
            )
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODE B: SOLO OUTFIT STUDIO                                            */}
      {/* ===================================================================== */}
      {plannerMode === 'solo' && (
        <>
          {/* Active Lookbook Studio Header */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-sm border border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-4">
              {currentOutfit && wardrobeItems.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowScoreBreakdown((prev) => !prev)}
                  title="Toggle Style Score Breakdown"
                  className="hover:scale-105 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded-full"
                >
                  <ScoreRing score={currentOutfit.matchScore} size={74} label="Score" />
                </button>
              )}

              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="font-display text-2xl font-semibold text-slate-900 dark:text-white tracking-tight">
                    {activeDressCodeName} Look
                    {showDayCalendar ? ` · ${activeDaySchedule.dayName}` : ''}
                  </h1>
                  {showDayCalendar && activeDaySchedule.isLocked && (
                    <span className="inline-flex items-center gap-1 text-xs text-amber-700 dark:text-amber-400 font-medium">
                      <Lock className="w-3.5 h-3.5" /> Pinned
                    </span>
                  )}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex flex-wrap items-center gap-1.5">
                  <span>{activeUser.name}</span>
                  <span aria-hidden="true">·</span>
                  <span className="capitalize">{activeFormality}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeDressCode?.recommendedVibe}</span>
                </div>

                {/* Live Extracted Color Story Strip */}
                {activeSoloSwatches.length > 0 && (
                  <div className="flex items-center gap-2 mt-2.5">
                    <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      Live Color Story:
                    </span>
                    <div className="flex items-center gap-1.5">
                      {activeSoloSwatches.map((sw, idx) => (
                        <span
                          key={idx}
                          title={sw.label}
                          className="w-4 h-4 rounded-full border border-slate-300 dark:border-slate-600 shadow-xs"
                          style={{ backgroundColor: sw.hex }}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Interactive Studio Controls */}
            <div className="flex items-center gap-2 shrink-0 flex-wrap">
              {wardrobeItems.length > 0 && currentOutfit && (
                <>
                  <button
                    type="button"
                    onClick={() => setShowScoreBreakdown((prev) => !prev)}
                    className={`flex items-center gap-1.5 px-3 min-h-[40px] text-xs font-semibold rounded-xl border transition-colors ${
                      showScoreBreakdown
                        ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-300'
                        : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span>Score Breakdown</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSaveBookmark}
                    className="flex items-center gap-1.5 px-3 min-h-[40px] text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                    title="Save this outfit combination to bookmarks"
                  >
                    <Bookmark className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                    <span>Save</span>
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={handleRemixSolo}
                disabled={generatedOutfits.length <= 1 && !Object.values(pinnedSoloSlots).some(Boolean)}
                className="flex items-center gap-1.5 px-3.5 min-h-[40px] text-xs font-semibold rounded-xl border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>
                  {Object.values(pinnedSoloSlots).some(Boolean) ? 'Remix Unpinned' : 'Shuffle'}{' '}
                  <span className="font-mono tabular-nums">
                    ({generatedOutfits.length > 0 ? (permutationIndex % generatedOutfits.length) + 1 : 0}/
                    {generatedOutfits.length})
                  </span>
                </span>
              </button>

              {(soloOverrides || Object.values(pinnedSoloSlots).some(Boolean)) && (
                <button
                  type="button"
                  onClick={() => {
                    setSoloOverrides(undefined);
                    setPinnedSoloSlots({});
                    setPermutationIndex(0);
                  }}
                  className="px-3 min-h-[40px] text-xs font-semibold rounded-xl border border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/30"
                >
                  Auto-Pick Best
                </button>
              )}

              {showDayCalendar && (
                <button
                  type="button"
                  onClick={handlePinCurrentLookToDay}
                  className={`flex items-center gap-1.5 px-3 min-h-[40px] rounded-xl border text-xs font-semibold transition-colors ${
                    activeDaySchedule.isLocked && activeDaySchedule.dressCodeId === activeDressCode.id
                      ? 'bg-amber-50 border-amber-300 text-amber-700 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-400'
                      : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {activeDaySchedule.isLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                  <span>Pin to {activeDaySchedule.shortName}</span>
                </button>
              )}
            </div>
          </div>

          {/* Expandable Harmony Score Breakdown */}
          {showScoreBreakdown && currentOutfit && wardrobeItems.length > 0 && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-fade-in">
              {harmonyMetrics.map((metric) => (
                <div key={metric.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-600 dark:text-slate-300">{metric.label}</span>
                    <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">
                      {metric.score}%
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        metric.score >= 85
                          ? 'bg-emerald-600 dark:bg-emerald-500'
                          : metric.score >= 70
                          ? 'bg-amber-500'
                          : 'bg-red-500'
                      }`}
                      style={{ width: `${metric.score}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Empty State or Interactive 6-Slot Outfit Rack */}
          {wardrobeItems.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-10 sm:p-12 text-center border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="w-16 h-16 rounded-2xl bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400 flex items-center justify-center mx-auto mb-4">
                <Shirt className="w-8 h-8" />
              </div>
              <h3 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
                {activeUser.name}&apos;s Wardrobe is Ready
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
                Upload images of your{' '}
                {activeUser.gender === 'female'
                  ? 'blouses, sarees, dresses, skirts, chinos, heels/flats, watch, and accessories'
                  : 'shirts, t-shirts, kurtas, trousers, chinos, shoes, belt, watch, and socks'}
                , or load a starter capsule to preview styling right away.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={onOpenUpload}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400 font-semibold text-xs shadow-sm transition-transform active:scale-[0.98]"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Upload Clothing Photos</span>
                </button>
                <button
                  type="button"
                  onClick={() => onLoadSampleCapsuleForUser(activeUser)}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 font-semibold text-xs"
                >
                  <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  <span>Load Starter Capsule ({activeUser.name})</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1">
                <span>Tip: Use ‹ › arrows on any piece to cycle options live, or pin your favorites before remixing.</span>
                {Object.values(pinnedSoloSlots).some(Boolean) && (
                  <span className="font-medium text-amber-700 dark:text-amber-400">
                    {Object.values(pinnedSoloSlots).filter(Boolean).length} pinned
                  </span>
                )}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3.5">
                {renderPieceCard(
                  currentOutfit?.top?.subCategory === 'dress' ||
                    currentOutfit?.top?.subCategory === 'saree_lehenga'
                    ? 'Primary Outfit'
                    : 'Top Garment',
                  currentOutfit?.top,
                  'top',
                  'solo',
                  activeUser,
                  <Shirt className="w-6 h-6" />,
                  'Primary top'
                )}
                {renderPieceCard(
                  'Bottom Piece',
                  currentOutfit?.bottom,
                  'bottom',
                  'solo',
                  activeUser,
                  <span className="text-xl">{activeUser.gender === 'female' ? '👗' : '👖'}</span>,
                  currentOutfit?.top?.subCategory === 'dress' ||
                    currentOutfit?.top?.subCategory === 'saree_lehenga'
                    ? 'One-piece look'
                    : 'Lower silhouette'
                )}
                {renderPieceCard(
                  'Footwear',
                  currentOutfit?.footwear,
                  'footwear',
                  'solo',
                  activeUser,
                  <Footprints className="w-6 h-6" />,
                  'Footwear match'
                )}
                {renderPieceCard(
                  'Leather Belt',
                  currentOutfit?.belt,
                  'belt',
                  'solo',
                  activeUser,
                  <span className="text-lg">🎗️</span>,
                  currentOutfit?.belt ? 'Leather matched' : 'Optional'
                )}
                {renderPieceCard(
                  'Watch',
                  currentOutfit?.watch,
                  'watch',
                  'solo',
                  activeUser,
                  <span className="text-lg">⌚</span>,
                  currentOutfit?.watch ? 'Coordinated' : 'Optional'
                )}
                {renderPieceCard(
                  'Socks / Hosiery',
                  currentOutfit?.socks,
                  'socks',
                  'solo',
                  activeUser,
                  <span className="text-lg">🧦</span>,
                  currentOutfit?.socks ? 'Tonal transition' : 'Optional'
                )}
              </div>
            </div>
          )}

          {/* Style Breakdown & Action Bar */}
          {currentOutfit && wardrobeItems.length > 0 && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2.5">
                  <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Why this combination works
                  </h4>
                  <ul className="space-y-2">
                    {currentOutfit.styleNotes.map((note, i) => (
                      <li key={i} className="text-xs text-slate-700 dark:text-slate-300 flex items-start gap-2 leading-relaxed">
                        <span className="text-amber-600 dark:text-amber-400 shrink-0 mt-0.5">•</span>
                        <span>{note}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2.5">
                  <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Closet coverage for {activeDressCodeName}
                  </h4>
                  {currentOutfit.missingElements.length === 0 ? (
                    <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 p-3 rounded-xl border border-emerald-200 dark:border-emerald-800/40">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>Full coverage: {activeUser.name} has every key item for {activeDressCodeName}.</span>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {currentOutfit.missingElements.map((gap, i) => (
                        <div
                          key={i}
                          className="flex items-center justify-between text-xs text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30 px-3 py-2.5 rounded-xl border border-amber-200 dark:border-amber-800/40"
                        >
                          <div className="flex items-center gap-1.5">
                            <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-amber-600" />
                            <span>Recommended: {gap}</span>
                          </div>
                          <button
                            type="button"
                            onClick={onOpenUpload}
                            className="text-[11px] font-semibold text-amber-700 dark:text-amber-400 underline shrink-0"
                          >
                            Upload
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Log today&apos;s outfit to rotate garments evenly across the week.
                </div>

                <button
                  type="button"
                  onClick={handleMarkAsWorn}
                  className="flex items-center gap-2 px-4 py-2.5 min-h-[40px] text-xs font-semibold rounded-xl bg-slate-900 hover:bg-slate-800 text-white dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400 shadow-sm transition-transform active:scale-[0.98]"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 dark:text-slate-950" />
                  <span>Wear This Today</span>
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* CONTEXTUAL STYLING PLAYBOOK (INTERACTIVE FORMULAS & FIT CHECKLIST) */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 bg-slate-50/70 dark:bg-slate-800/40 border-b border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setShowStyleGuide((prev) => !prev)}
            className="flex items-center gap-2.5 text-left"
          >
            <BookOpen className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <div>
              <span className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Styling Playbook · {activeGuide.title}
              </span>
              <p className="text-xs text-slate-500 dark:text-slate-400 hidden sm:block">
                {activeGuide.formulaSummary}
              </p>
            </div>
            {showStyleGuide ? (
              <ChevronUp className="w-4 h-4 text-slate-400 ml-1 shrink-0" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-400 ml-1 shrink-0" />
            )}
          </button>

          <div className="flex items-center gap-1 p-1 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 flex-wrap shrink-0">
            <button
              type="button"
              onClick={() => {
                setGuideTab('category');
                setShowStyleGuide(true);
              }}
              className={`flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                guideTab === 'category' && showStyleGuide
                  ? 'bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Shirt className="w-3.5 h-3.5" />
              <span>Category</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setGuideTab('colors');
                setShowStyleGuide(true);
              }}
              className={`flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                guideTab === 'colors' && showStyleGuide
                  ? 'bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Palette className="w-3.5 h-3.5" />
              <span>Try Formulas</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setGuideTab('fit');
                setShowStyleGuide(true);
              }}
              className={`flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                guideTab === 'fit' && showStyleGuide
                  ? 'bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Ruler className="w-3.5 h-3.5" />
              <span>Fit ({checkedFitIds.length}/{ATHLETIC_FIT_RULES.length})</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setGuideTab('couple');
                setShowStyleGuide(true);
              }}
              className={`flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                guideTab === 'couple' && showStyleGuide
                  ? 'bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Couple Rules</span>
            </button>
          </div>
        </div>

        {showStyleGuide && (
          <div className="p-5">
            {guideTab === 'category' && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{activeGuide.title}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{activeGuide.subtitle}</p>
                  </div>
                  <span className="text-xs font-medium text-amber-700 dark:text-amber-400">
                    {activeGuide.formulaSummary}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                      Tops &amp; Layers
                    </div>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{activeGuide.topsRule}</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                      Bottoms
                    </div>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{activeGuide.bottomsRule}</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                      Footwear Choice
                    </div>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{activeGuide.footwearRule}</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/70 dark:border-amber-800/40">
                    <div className="text-[11px] font-semibold text-amber-700 dark:text-amber-400 mb-1">
                      Signature Rule
                    </div>
                    <p className="text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
                      {activeGuide.signatureRule}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {guideTab === 'couple' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                {COUPLE_COORDINATION_RULES.map((rule) => (
                  <div
                    key={rule.id}
                    className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 space-y-1.5"
                  >
                    <h4 className="font-semibold text-slate-900 dark:text-white">{rule.title}</h4>
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{rule.description}</p>
                  </div>
                ))}
              </div>
            )}

            {guideTab === 'fit' && (
              <div className="space-y-3">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Click any checkpoint below to mark fit rules you have verified in your mirror check.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
                  {ATHLETIC_FIT_RULES.map((rule, idx) => {
                    const isChecked = checkedFitIds.includes(rule.id);
                    return (
                      <button
                        key={rule.id}
                        type="button"
                        onClick={() => toggleFitCheck(rule.id)}
                        className={`text-left p-3.5 rounded-xl border transition-all flex flex-col justify-between gap-2 ${
                          isChecked
                            ? 'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800/60'
                            : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 hover:border-slate-300'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-400 font-mono tabular-nums">
                              0{idx + 1}
                            </span>
                            <CheckCircle2
                              className={`w-4 h-4 ${
                                isChecked ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-300 dark:text-slate-600'
                              }`}
                            />
                          </div>
                          <h4 className="font-semibold text-slate-900 dark:text-white mb-1">{rule.title}</h4>
                          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{rule.rule}</p>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-200/60 dark:border-slate-700/60">
                          {rule.tip}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {guideTab === 'colors' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-2">
                      Core Neutral Palette
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {INDIAN_SKIN_TONE_PALETTE.filter((c) => c.role === 'neutral').map((c) => (
                        <div
                          key={c.name}
                          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200"
                        >
                          <span
                            className="w-3 h-3 rounded-full border border-slate-300 dark:border-slate-600 shrink-0"
                            style={{ backgroundColor: c.hex }}
                          />
                          <span>{c.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-2">
                      Accent Palette (Indian Skin Tone Undertones)
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {INDIAN_SKIN_TONE_PALETTE.filter((c) => c.role === 'accent').map((c) => (
                        <div
                          key={c.name}
                          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200"
                        >
                          <span
                            className="w-3 h-3 rounded-full border border-slate-300 dark:border-slate-600 shrink-0"
                            style={{ backgroundColor: c.hex }}
                          />
                          <span>{c.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  {FOOLPROOF_FORMULAS.map((formula) => (
                    <div
                      key={formula.id}
                      className={`p-3.5 rounded-xl border text-xs flex flex-col justify-between gap-3 ${
                        formula.occasion === activeDressCode.occasionType
                          ? 'bg-amber-50/70 dark:bg-amber-950/20 border-amber-300 dark:border-amber-800/60'
                          : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      <div>
                        <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-400">
                          {formula.occasionLabel}
                        </span>
                        <h4 className="font-semibold text-slate-900 dark:text-white mt-0.5 mb-2">
                          {formula.name}
                        </h4>
                        <ul className="space-y-1 text-[11px] text-slate-700 dark:text-slate-300">
                          {formula.items.map((it) => (
                            <li key={it} className="flex items-start gap-1">
                              <span className="text-amber-600">·</span>
                              <span>{it}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="space-y-2.5 pt-2 border-t border-slate-200/70 dark:border-slate-700/60">
                        <div className="flex items-center gap-1.5">
                          {formula.swatches.map((s) => (
                            <span
                              key={s.label}
                              title={s.label}
                              className="w-4 h-4 rounded-full border border-slate-300 dark:border-slate-600"
                              style={{ backgroundColor: s.hex }}
                            />
                          ))}
                        </div>
                        {wardrobeItems.length > 0 && (
                          <button
                            type="button"
                            onClick={() => handleTryFormulaFromCloset(formula)}
                            className="w-full flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white dark:bg-amber-500 dark:text-slate-950 font-semibold text-[11px] transition-colors"
                          >
                            <Wand2 className="w-3 h-3" />
                            <span>Try From Closet</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Item Swap Modal */}
      {swapModalState && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[85vh]">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800 shrink-0">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white capitalize">
                  Select {swapModalState.target} for {swapOwnerUser.name}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Occasion: <strong className="text-slate-800 dark:text-slate-200">{activeDressCodeName}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSwapModalState(null)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-2 rounded-lg"
                aria-label="Close selector"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-5 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 flex flex-wrap items-center gap-3 shrink-0">
              <div className="flex items-center gap-1.5 text-xs">
                <span className="font-medium text-slate-600 dark:text-slate-300">Type:</span>
                <select
                  value={swapOccasionFilter}
                  onChange={(e) => setSwapOccasionFilter(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium"
                >
                  <option value="all">All Types</option>
                  <option value="business_formal">Business Formal</option>
                  <option value="traditional">Traditional</option>
                  <option value="casual">Casual</option>
                  <option value="party">Party</option>
                  <option value="smart_casual">Smart Casual</option>
                  <option value="date_night">Date Night</option>
                </select>
              </div>

              <div className="flex items-center gap-1.5 text-xs">
                <span className="font-medium text-slate-600 dark:text-slate-300">Day:</span>
                <select
                  value={swapDayFilter}
                  onChange={(e) => setSwapDayFilter(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium"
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
              </div>

              {(swapOccasionFilter !== 'all' || swapDayFilter !== 'all') && (
                <button
                  type="button"
                  onClick={() => {
                    setSwapOccasionFilter('all');
                    setSwapDayFilter('all');
                  }}
                  className="text-xs text-amber-700 dark:text-amber-400 underline font-semibold ml-auto"
                >
                  Clear filters
                </button>
              )}
            </div>

            <div className="p-4 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-3">
              {swapPool.length === 0 ? (
                <div className="col-span-full py-8 text-center text-xs text-slate-500 dark:text-slate-400">
                  No matching {swapModalState.target} found in {swapOwnerUser.name}&apos;s closet.
                </div>
              ) : (
                swapPool.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSwapItem(item.id)}
                    className="flex flex-col text-left p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-amber-500 bg-slate-50 dark:bg-slate-800 transition-all hover:shadow-sm group"
                  >
                    <div className="aspect-square rounded-lg overflow-hidden bg-slate-200 dark:bg-slate-700 mb-2 relative">
                      <img
                        src={item.imageData}
                        alt={item.subCategory}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                      <div
                        className="absolute bottom-1.5 right-1.5 w-3.5 h-3.5 rounded-full border border-white dark:border-slate-900 shadow-xs"
                        style={{ backgroundColor: item.colorHex }}
                      />
                    </div>
                    <span className="text-xs font-semibold text-slate-900 dark:text-white capitalize truncate">
                      {item.subCategory.replace('_', ' ')}
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {item.colorName} · {item.pattern || 'solid'}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Smooth Toast Notification */}
      {wornToast && (
        <div className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-50 bg-slate-900 text-white dark:bg-white dark:text-slate-950 px-4 py-2.5 rounded-xl shadow-lg flex items-center gap-2 text-xs font-semibold animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 dark:text-emerald-600 shrink-0" />
          <span>{wornToast}</span>
        </div>
      )}
    </div>
  );
};
