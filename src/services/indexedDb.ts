/**
 * Browser-native IndexedDB storage layer for Sartorial.
 * Supports multi-user profiles (Name & Gender: Male/Female) with isolated wardrobes.
 * Guarantees zero network dependencies and complete offline persistence.
 */

import {
  WardrobeItem,
  DaySchedule,
  DressCode,
  UserProfile,
  GenderType,
  GarmentSubCategory,
  isValidSubCategory,
  inferCategoryFromSubCategory,
} from '../types/wardrobe';

function normalizeWardrobeItem(item: WardrobeItem): WardrobeItem {
  const safeSubCategory: GarmentSubCategory = isValidSubCategory(item.subCategory)
    ? item.subCategory
    : 'formal_shirt';
  const expectedCategory = inferCategoryFromSubCategory(safeSubCategory);
  if (
    item.subCategory === safeSubCategory &&
    item.category === expectedCategory &&
    Boolean(item.userId)
  ) {
    return item;
  }
  return {
    ...item,
    userId: item.userId || 'user_default',
    subCategory: safeSubCategory,
    category: expectedCategory,
  };
}

export const STORAGE_KEYS = {
  THEME: 'sartorial_theme',
  ACTIVE_USER_ID: 'sartorial_active_user_id',
  DUAL_SEEDED: 'sartorial_dual_seeded',
  SAVED_LOOKS: 'sartorial_saved_looks_v1',
  FIT_CHECKS: 'sartorial_fit_checks_v1',
} as const;

const DB_NAME = 'sartorial_wardrobe_db';
const DB_VERSION = 2;

export const DEFAULT_USER: UserProfile = {
  id: 'user_default',
  name: 'Ashutosh',
  gender: 'male',
  avatarColor: '#1e3a8a',
  partnerId: 'user_ananya',
  createdAt: 1700000000000,
};

export const DEFAULT_FEMALE_USER: UserProfile = {
  id: 'user_ananya',
  name: 'Ananya',
  gender: 'female',
  avatarColor: '#831843',
  partnerId: 'user_default',
  createdAt: 1700000001000,
};

export const DEFAULT_DRESS_CODES: DressCode[] = [
  {
    id: 'business_formal',
    name: 'Business Formal',
    occasionType: 'business_formal',
    description: 'Executive corporate styling with crisp buttoned collared tops or blouses, tailored trousers or skirts, and matching leather shoes, belt, and watch.',
    targetFormality: 'formal',
    allowedTops: ['formal_shirt', 'blouse', 'blazer', 'nehru_jacket', 'dress'],
    allowedBottoms: ['trousers', 'skirt'],
    allowedFootwear: ['dress_shoes', 'loafers', 'heels', 'flats'],
    requireBeltMatch: true,
    recommendedVibe: 'Crisp white or sky blue shirt/blouse, dark navy or charcoal trousers/skirt, polished black/dark brown shoes, matching leather belt, and classic timepiece.',
  },
  {
    id: 'traditional',
    name: 'Traditional / Ethnic',
    occasionType: 'traditional',
    description: 'Cultural, festive and celebration attire featuring kurtas/kurtis, sarees, lehengas, Nehru jackets/waistcoats, sherwanis, churidars, and mojaris.',
    targetFormality: 'formal',
    allowedTops: ['kurta', 'nehru_jacket', 'sherwani', 'saree_lehenga', 'blouse', 'dress', 'formal_shirt'],
    allowedBottoms: ['pyjama_dhoti', 'chinos', 'trousers', 'skirt'],
    allowedFootwear: ['traditional_footwear', 'heels', 'flats', 'loafers', 'dress_shoes'],
    requireBeltMatch: false,
    recommendedVibe: 'Straight-cut cotton or silk kurta/kurti or saree/lehenga with contrasting structured Nehru jacket or dupatta accents, fitted churidar/skirt, and handcrafted mojaris or heels.',
  },
  {
    id: 'smart_casual',
    name: 'Smart Casual',
    occasionType: 'smart_casual',
    description: 'Polished office & evening elegance allowing unstructured blazers, Nehru jackets, chinos, dark denim, knit polos, blouses, or oxford shirts.',
    targetFormality: 'smart_casual',
    allowedTops: ['formal_shirt', 'polo', 'tshirt', 'blazer', 'nehru_jacket', 'blouse', 'dress', 'kurta'],
    allowedBottoms: ['chinos', 'trousers', 'jeans', 'skirt'],
    allowedFootwear: ['loafers', 'dress_shoes', 'sneakers', 'flats', 'heels', 'boots'],
    requireBeltMatch: false,
    recommendedVibe: 'Unstructured navy/linen blazer or structured blouse over solid crew-neck tee or shirt, tailored chinos/skirt or dark indigo denim, and dark brown suede loafers or flats.',
  },
  {
    id: 'casual',
    name: 'Casual',
    occasionType: 'casual',
    description: 'Relaxed styling featuring structured cotton polos, OCBDs, tees, tops, tailored chinos, or dark-wash jeans with minimalist sneakers or flats.',
    targetFormality: 'casual',
    allowedTops: ['tshirt', 'polo', 'formal_shirt', 'blouse', 'dress', 'kurta'],
    allowedBottoms: ['jeans', 'chinos', 'skirt'],
    allowedFootwear: ['sneakers', 'loafers', 'flats', 'boots'],
    requireBeltMatch: false,
    recommendedVibe: 'Tucked-in structured cotton polo, OCBD, or breathable casual top with olive/khaki chinos, skirt, or dark straight-leg jeans and clean sneakers or flats.',
  },
  {
    id: 'party',
    name: 'Party / Evening',
    occasionType: 'party',
    description: 'High-contrast evening attire with statement dark or jewel-toned shirts, blazers, Nehru jackets, dresses, sarees, tailored pants, and sleek footwear.',
    targetFormality: 'smart_casual',
    allowedTops: ['formal_shirt', 'blazer', 'nehru_jacket', 'sherwani', 'tshirt', 'blouse', 'dress', 'saree_lehenga', 'kurta'],
    allowedBottoms: ['trousers', 'chinos', 'jeans', 'skirt', 'pyjama_dhoti'],
    allowedFootwear: ['loafers', 'dress_shoes', 'sneakers', 'heels', 'boots', 'traditional_footwear'],
    requireBeltMatch: true,
    recommendedVibe: 'Midnight black, emerald, or deep burgundy statement top/dress/jacket with sharp dark trousers/skirt, sleek loafers, heels or Chelsea boots, and a classic watch.',
  },
  {
    id: 'date_night',
    name: 'Date Night',
    occasionType: 'date_night',
    description: 'Sophisticated relaxed tailoring with textured blazers, solid tees/shirts, evening dresses, dark chinos or jeans, and suede loafers, heels, or boots.',
    targetFormality: 'smart_casual',
    allowedTops: ['blazer', 'formal_shirt', 'tshirt', 'polo', 'blouse', 'dress', 'kurta'],
    allowedBottoms: ['chinos', 'trousers', 'jeans', 'skirt'],
    allowedFootwear: ['loafers', 'boots', 'dress_shoes', 'heels', 'flats'],
    requireBeltMatch: true,
    recommendedVibe: 'Navy or black unstructured blazer over crisp tee/shirt or an elegant evening dress, paired with dark indigo denim/chinos, suede loafers/heels, and a classic watch.',
  },
];

export const DEFAULT_WEEKLY_SCHEDULE: DaySchedule[] = [
  { dayOfWeek: 1, dayName: 'Monday', shortName: 'Mon', dressCodeId: 'business_formal', selectedOccasion: 'business_formal' },
  { dayOfWeek: 2, dayName: 'Tuesday', shortName: 'Tue', dressCodeId: 'smart_casual', selectedOccasion: 'smart_casual' },
  { dayOfWeek: 3, dayName: 'Wednesday', shortName: 'Wed', dressCodeId: 'business_formal', selectedOccasion: 'business_formal' },
  { dayOfWeek: 4, dayName: 'Thursday', shortName: 'Thu', dressCodeId: 'smart_casual', selectedOccasion: 'smart_casual' },
  { dayOfWeek: 5, dayName: 'Friday', shortName: 'Fri', dressCodeId: 'casual', selectedOccasion: 'casual' },
  { dayOfWeek: 6, dayName: 'Saturday', shortName: 'Sat', dressCodeId: 'party', selectedOccasion: 'party' },
  { dayOfWeek: 0, dayName: 'Sunday', shortName: 'Sun', dressCodeId: 'casual', selectedOccasion: 'casual' },
];

class WardrobeDatabase {
  private dbPromise: Promise<IDBDatabase> | null = null;

  private init(): Promise<IDBDatabase> {
    if (this.dbPromise) return this.dbPromise;

    this.dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // User Profiles store
        if (!db.objectStoreNames.contains('user_profiles')) {
          db.createObjectStore('user_profiles', { keyPath: 'id' });
        }

        // Wardrobe Items store
        let itemStore: IDBObjectStore;
        if (!db.objectStoreNames.contains('wardrobe_items')) {
          itemStore = db.createObjectStore('wardrobe_items', { keyPath: 'id' });
          itemStore.createIndex('category', 'category', { unique: false });
          itemStore.createIndex('subCategory', 'subCategory', { unique: false });
          itemStore.createIndex('formality', 'formality', { unique: false });
          itemStore.createIndex('colorName', 'colorName', { unique: false });
          itemStore.createIndex('createdAt', 'createdAt', { unique: false });
          itemStore.createIndex('userId', 'userId', { unique: false });
        } else {
          itemStore = (event.target as IDBOpenDBRequest).transaction!.objectStore('wardrobe_items');
          if (!itemStore.indexNames.contains('userId')) {
            itemStore.createIndex('userId', 'userId', { unique: false });
          }
        }

        // User-scoped Weekly Schedule store
        if (!db.objectStoreNames.contains('user_schedules')) {
          db.createObjectStore('user_schedules', { keyPath: 'key' });
        }

        // Weekly Schedule legacy store
        if (!db.objectStoreNames.contains('weekly_schedule')) {
          db.createObjectStore('weekly_schedule', { keyPath: 'dayOfWeek' });
        }

        // Dress Codes store
        if (!db.objectStoreNames.contains('dress_codes')) {
          db.createObjectStore('dress_codes', { keyPath: 'id' });
        }
      };

      request.onsuccess = async (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        await this.bootstrapDefaults(db);
        resolve(db);
      };

      request.onerror = (event) => {
        reject((event.target as IDBOpenDBRequest).error);
      };
    });

    return this.dbPromise;
  }

  private async bootstrapDefaults(db: IDBDatabase): Promise<void> {
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(['dress_codes', 'user_profiles'], 'readwrite');
        const dressStore = tx.objectStore('dress_codes');
        const userStore = tx.objectStore('user_profiles');

        // Ensure default dress codes
        DEFAULT_DRESS_CODES.forEach((dc) => {
          dressStore.put(dc);
        });

        // Ensure both default male and female profiles exist on first run
        const userReq = userStore.count();
        userReq.onsuccess = () => {
          if (userReq.result === 0) {
            userStore.put(DEFAULT_USER);
            userStore.put(DEFAULT_FEMALE_USER);
            try {
              localStorage.setItem(STORAGE_KEYS.DUAL_SEEDED, '1');
            } catch {
              // ignore storage restrictions
            }
          }
        };

        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch (err) {
        console.error('Error in bootstrapDefaults:', err);
        resolve();
      }
    });
  }

  // --- User Profiles CRUD ---

  async getUserProfiles(): Promise<UserProfile[]> {
    const db = await this.init();
    return new Promise((resolve) => {
      try {
        const tx = db.transaction('user_profiles', 'readonly');
        const store = tx.objectStore('user_profiles');
        const req = store.getAll();

        req.onsuccess = async () => {
          const users = (req.result || []) as UserProfile[];
          if (users.length === 0) {
            await this.saveUserProfile(DEFAULT_USER);
            await this.saveUserProfile(DEFAULT_FEMALE_USER);
            try {
              localStorage.setItem('sartorial_dual_seeded', '1');
            } catch {
              // ignore
            }
            resolve([DEFAULT_USER, DEFAULT_FEMALE_USER]);
          } else {
            // One-time upgrade for existing single-profile users so Men & Women both have accounts
            const alreadyDualSeeded = (() => {
              try {
                return localStorage.getItem(STORAGE_KEYS.DUAL_SEEDED) === '1';
              } catch {
                return true;
              }
            })();

            const hasFemale = users.some((u) => u.gender === 'female');
            const hasMale = users.some((u) => u.gender === 'male');

            if (!alreadyDualSeeded && (!hasFemale || !hasMale)) {
              const updated = [...users];
              if (!hasFemale) {
                await this.saveUserProfile(DEFAULT_FEMALE_USER);
                updated.push(DEFAULT_FEMALE_USER);
              }
              if (!hasMale) {
                await this.saveUserProfile(DEFAULT_USER);
                updated.unshift(DEFAULT_USER);
              }
              try {
                localStorage.setItem(STORAGE_KEYS.DUAL_SEEDED, '1');
              } catch {
                // ignore
              }
              resolve(updated);
              return;
            }
            resolve(users);
          }
        };
        req.onerror = () => resolve([DEFAULT_USER, DEFAULT_FEMALE_USER]);
      } catch (e) {
        resolve([DEFAULT_USER, DEFAULT_FEMALE_USER]);
      }
    });
  }

  async saveUserProfile(profile: UserProfile): Promise<UserProfile> {
    const db = await this.init();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('user_profiles', 'readwrite');
      const store = tx.objectStore('user_profiles');
      const req = store.put(profile);

      req.onsuccess = () => resolve(profile);
      req.onerror = () => reject(req.error);
    });
  }

  async deleteUserProfile(id: string): Promise<void> {
    const db = await this.init();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(['user_profiles', 'wardrobe_items'], 'readwrite');
      const userStore = tx.objectStore('user_profiles');
      const itemStore = tx.objectStore('wardrobe_items');

      userStore.delete(id);

      // Clean up items belonging to this user
      const req = itemStore.getAll();
      req.onsuccess = () => {
        const items = (req.result || []) as WardrobeItem[];
        items.forEach((item) => {
          if (item.userId === id) {
            itemStore.delete(item.id);
          }
        });
      };

      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  // --- Wardrobe Items CRUD (Scoped by User) ---

  async getAllItems(): Promise<WardrobeItem[]> {
    const db = await this.init();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('wardrobe_items', 'readonly');
      const store = tx.objectStore('wardrobe_items');
      const request = store.getAll();

      request.onsuccess = () => {
        const allItems = ((request.result || []) as WardrobeItem[]).map((i) =>
          normalizeWardrobeItem(i)
        );
        allItems.sort((a, b) => b.createdAt - a.createdAt);
        resolve(allItems);
      };
      request.onerror = () => reject(request.error);
    });
  }

  async getItemsByUserId(userId: string): Promise<WardrobeItem[]> {
    const db = await this.init();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('wardrobe_items', 'readwrite');
      const store = tx.objectStore('wardrobe_items');
      const request = store.getAll();

      request.onsuccess = () => {
        const rawItems = (request.result || []) as WardrobeItem[];
        const allItems = rawItems.map((raw) => {
          const normalized = normalizeWardrobeItem(raw);
          if (normalized !== raw) {
            store.put(normalized);
          }
          return normalized;
        });

        const userItems = allItems.filter((i) => (i.userId || DEFAULT_USER.id) === userId);
        userItems.sort((a, b) => b.createdAt - a.createdAt);
        resolve(userItems);
      };
      request.onerror = () => reject(request.error);
    });
  }

  async addItem(item: WardrobeItem): Promise<WardrobeItem> {
    const db = await this.init();
    const normalized = normalizeWardrobeItem(item);
    return new Promise((resolve, reject) => {
      const tx = db.transaction('wardrobe_items', 'readwrite');
      const store = tx.objectStore('wardrobe_items');
      const request = store.add(normalized);

      request.onsuccess = () => resolve(normalized);
      request.onerror = () => reject(request.error);
    });
  }

  async addMultipleItems(items: WardrobeItem[]): Promise<WardrobeItem[]> {
    const db = await this.init();
    const normalizedItems = items.map((item) => normalizeWardrobeItem(item));
    return new Promise((resolve, reject) => {
      const tx = db.transaction('wardrobe_items', 'readwrite');
      const store = tx.objectStore('wardrobe_items');

      normalizedItems.forEach((item) => store.put(item));

      tx.oncomplete = () => resolve(normalizedItems);
      tx.onerror = () => reject(tx.error);
    });
  }

  async updateItem(item: WardrobeItem): Promise<WardrobeItem> {
    const db = await this.init();
    const normalized = normalizeWardrobeItem(item);
    return new Promise((resolve, reject) => {
      const tx = db.transaction('wardrobe_items', 'readwrite');
      const store = tx.objectStore('wardrobe_items');
      const request = store.put(normalized);

      request.onsuccess = () => resolve(normalized);
      request.onerror = () => reject(request.error);
    });
  }

  async deleteItem(id: string): Promise<void> {
    const db = await this.init();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('wardrobe_items', 'readwrite');
      const store = tx.objectStore('wardrobe_items');
      const request = store.delete(id);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async incrementWearCount(id: string): Promise<void> {
    const db = await this.init();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('wardrobe_items', 'readwrite');
      const store = tx.objectStore('wardrobe_items');
      const req = store.get(id);

      req.onsuccess = () => {
        const item = req.result as WardrobeItem | undefined;
        if (item) {
          item.wearCount = (item.wearCount || 0) + 1;
          item.lastWornAt = Date.now();
          store.put(item);
        }
        resolve();
      };
      req.onerror = () => reject(req.error);
    });
  }

  // --- Schedule & Dress Codes (User Scoped) ---

  async getSchedule(userId: string = DEFAULT_USER.id): Promise<DaySchedule[]> {
    const db = await this.init();
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(['user_schedules', 'weekly_schedule'], 'readonly');
        const userStore = tx.objectStore('user_schedules');
        const req = userStore.getAll();

        req.onsuccess = () => {
          const allUserSchedules = (req.result || []) as Array<DaySchedule & { key: string }>;
          const userDays = allUserSchedules
            .filter((s) => s.key && s.key.startsWith(`${userId}_`))
            .map((s) => {
              const { key, ...rest } = s;
              return rest as DaySchedule;
            });

          if (userDays.length === 7) {
            userDays.sort((a, b) => {
              const orderA = a.dayOfWeek === 0 ? 7 : a.dayOfWeek;
              const orderB = b.dayOfWeek === 0 ? 7 : b.dayOfWeek;
              return orderA - orderB;
            });
            resolve(userDays);
            return;
          }

          // Fallback to DEFAULT_WEEKLY_SCHEDULE for this user
          const result: DaySchedule[] = DEFAULT_WEEKLY_SCHEDULE.map((defDay) => {
            const existing = userDays.find((d) => d.dayOfWeek === defDay.dayOfWeek);
            return existing || { ...defDay, userId };
          });

          result.sort((a, b) => {
            const orderA = a.dayOfWeek === 0 ? 7 : a.dayOfWeek;
            const orderB = b.dayOfWeek === 0 ? 7 : b.dayOfWeek;
            return orderA - orderB;
          });

          resolve(result);
        };

        req.onerror = () => resolve(DEFAULT_WEEKLY_SCHEDULE.map((d) => ({ ...d, userId })));
      } catch (err) {
        resolve(DEFAULT_WEEKLY_SCHEDULE.map((d) => ({ ...d, userId })));
      }
    });
  }

  async saveDaySchedule(schedule: DaySchedule, userId: string = DEFAULT_USER.id): Promise<DaySchedule> {
    const db = await this.init();
    return new Promise((resolve, reject) => {
      try {
        const tx = db.transaction('user_schedules', 'readwrite');
        const store = tx.objectStore('user_schedules');
        const key = `${userId}_${schedule.dayOfWeek}`;
        const record = { ...schedule, userId, key };
        const request = store.put(record);

        request.onsuccess = () => resolve(schedule);
        request.onerror = () => reject(request.error);
      } catch (e) {
        reject(e);
      }
    });
  }

  async getDressCodes(): Promise<DressCode[]> {
    const db = await this.init();
    return new Promise((resolve) => {
      try {
        const tx = db.transaction('dress_codes', 'readonly');
        const store = tx.objectStore('dress_codes');
        const request = store.getAll();

        request.onsuccess = () => {
          const storedList = (request.result || []) as DressCode[];
          const codeMap = new Map<string, DressCode>();
          DEFAULT_DRESS_CODES.forEach((dc) => codeMap.set(dc.id, dc));
          storedList.forEach((stored) => {
            if (stored && stored.id) {
              const def = codeMap.get(stored.id);
              const mergedAllowedTops = def
                ? Array.from(new Set([...(stored.allowedTops || []), ...def.allowedTops]))
                : stored.allowedTops;
              const mergedAllowedBottoms = def
                ? Array.from(new Set([...(stored.allowedBottoms || []), ...def.allowedBottoms]))
                : stored.allowedBottoms;
              const mergedAllowedFootwear = def
                ? Array.from(new Set([...(stored.allowedFootwear || []), ...def.allowedFootwear]))
                : stored.allowedFootwear;
              codeMap.set(stored.id, {
                ...def,
                ...stored,
                allowedTops: mergedAllowedTops,
                allowedBottoms: mergedAllowedBottoms,
                allowedFootwear: mergedAllowedFootwear,
              });
            }
          });

          const list = Array.from(codeMap.values());
          resolve(list.length > 0 ? list : DEFAULT_DRESS_CODES);
        };
        request.onerror = () => resolve(DEFAULT_DRESS_CODES);
      } catch (e) {
        resolve(DEFAULT_DRESS_CODES);
      }
    });
  }

  async saveDressCode(dressCode: DressCode): Promise<DressCode> {
    const db = await this.init();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('dress_codes', 'readwrite');
      const store = tx.objectStore('dress_codes');
      const request = store.put(dressCode);

      request.onsuccess = () => resolve(dressCode);
      request.onerror = () => reject(request.error);
    });
  }

  // Reset entire persisted database and localStorage state back to clean defaults
  async resetToDefaults(): Promise<void> {
    const db = await this.init();
    return new Promise((resolve, reject) => {
      let settled = false;
      const fail = (reason: unknown) => {
        if (settled) return;
        settled = true;
        reject(reason instanceof Error ? reason : new Error(String(reason || 'Reset transaction failed.')));
      };

      try {
        const storeNames = [
          'wardrobe_items',
          'user_schedules',
          'weekly_schedule',
          'dress_codes',
          'user_profiles',
        ] as const;

        const tx = db.transaction([...storeNames], 'readwrite');
        const itemsStore = tx.objectStore('wardrobe_items');
        const schedStore = tx.objectStore('user_schedules');
        const legacySchedStore = tx.objectStore('weekly_schedule');
        const dressStore = tx.objectStore('dress_codes');
        const userStore = tx.objectStore('user_profiles');

        itemsStore.clear();
        schedStore.clear();
        legacySchedStore.clear();
        dressStore.clear();
        userStore.clear();

        userStore.put(DEFAULT_USER);
        userStore.put(DEFAULT_FEMALE_USER);
        DEFAULT_DRESS_CODES.forEach((dc) => dressStore.put(dc));

        tx.oncomplete = () => {
          if (settled) return;
          try {
            if (typeof localStorage !== 'undefined') {
              Object.values(STORAGE_KEYS).forEach((key) => {
                localStorage.removeItem(key);
              });
              localStorage.setItem(STORAGE_KEYS.DUAL_SEEDED, '1');
            }
            settled = true;
            resolve();
          } catch (storageErr) {
            fail(storageErr);
          }
        };

        tx.onerror = () => {
          fail(tx.error || new Error('Failed to reset persisted wardrobe stores.'));
        };

        tx.onabort = () => {
          fail(tx.error || new Error('Wardrobe reset transaction was aborted.'));
        };
      } catch (e) {
        fail(e);
      }
    });
  }

  // Clear all items for a specific user
  async clearUserItems(userId: string): Promise<void> {
    const db = await this.init();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('wardrobe_items', 'readwrite');
      const store = tx.objectStore('wardrobe_items');
      const req = store.getAll();
      req.onsuccess = () => {
        const items = (req.result || []) as WardrobeItem[];
        items.forEach((item) => {
          if (item.userId === userId) {
            store.delete(item.id);
          }
        });
        resolve();
      };
      req.onerror = () => reject(req.error);
    });
  }
}

export const wardrobeDb = new WardrobeDatabase();
