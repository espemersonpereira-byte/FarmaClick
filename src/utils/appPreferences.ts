export type AppMode = 'public' | 'professional';
export type ThemeMode = 'light' | 'dark';
export type FontSizeMode = 'normal' | 'large' | 'xlarge';

export interface AppSettings {
  mode: AppMode | null;
  theme: ThemeMode;
  fontSize: FontSizeMode;
  notificationsEnabled: boolean;
}

export interface ProfessionalVerification {
  profession: string;
  councilType: string;
  registrationNumber: string;
  confirmedAt: string;
}

export interface PersonalMedicationItem {
  id: string;
  medId?: string;
  medName: string;
  activePrinciple?: string;
  timePeriod: 'Manhã' | 'Tarde' | 'Noite' | 'Se necessário';
  note?: string;
  addedAt: string;
}

const KEYS = {
  MODE: 'farmaclick_app_mode_v3',
  THEME: 'farmaclick_theme_v2',
  FONT_SIZE: 'farmaclick_font_size_v2',
  NOTIFICATIONS: 'farmaclick_notifications_v2',
  PRO_VERIFICATION: 'farmaclick_pro_verification_v3',
  PUBLIC_FAVORITES: 'farmaclick_public_favorites_v2',
  PUBLIC_MY_MEDS: 'farmaclick_public_my_meds_v2',
  PUBLIC_RECENTS: 'farmaclick_public_recents_v2',
  PRO_FAVORITES: 'farmaclick_pro_favorites_v2',
  PRO_RECENTS: 'farmaclick_pro_recents_v2',
};

export function loadAppSettings(): AppSettings {
  try {
    const rawMode = localStorage.getItem(KEYS.MODE);
    const mode: AppMode | null =
      rawMode === 'public' || rawMode === 'professional' ? rawMode : null;
    const rawTheme = localStorage.getItem(KEYS.THEME);
    const theme: ThemeMode = rawTheme === 'dark' ? 'dark' : 'light';
    const rawFont = localStorage.getItem(KEYS.FONT_SIZE);
    const fontSize: FontSizeMode =
      rawFont === 'large' || rawFont === 'xlarge' ? rawFont : 'normal';
    const rawNotif = localStorage.getItem(KEYS.NOTIFICATIONS);
    const notificationsEnabled = rawNotif === null ? true : rawNotif === 'true';

    return { mode, theme, fontSize, notificationsEnabled };
  } catch {
    return {
      mode: null,
      theme: 'light',
      fontSize: 'normal',
      notificationsEnabled: true,
    };
  }
}

export function saveAppSettings(settings: AppSettings): void {
  try {
    if (settings.mode) {
      localStorage.setItem(KEYS.MODE, settings.mode);
    } else {
      localStorage.removeItem(KEYS.MODE);
    }
    localStorage.setItem(KEYS.THEME, settings.theme);
    localStorage.setItem(KEYS.FONT_SIZE, settings.fontSize);
    localStorage.setItem(KEYS.NOTIFICATIONS, String(settings.notificationsEnabled));
  } catch {
    // ignore storage errors
  }
}

export function loadProfessionalVerification(): ProfessionalVerification | null {
  try {
    const raw = localStorage.getItem(KEYS.PRO_VERIFICATION);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed.profession === 'string' &&
      parsed.profession.trim().length > 0 &&
      typeof parsed.registrationNumber === 'string' &&
      parsed.registrationNumber.trim().length >= 3
    ) {
      return parsed as ProfessionalVerification;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveProfessionalVerification(
  verification: ProfessionalVerification | null
): void {
  try {
    if (verification) {
      localStorage.setItem(KEYS.PRO_VERIFICATION, JSON.stringify(verification));
    } else {
      localStorage.removeItem(KEYS.PRO_VERIFICATION);
    }
  } catch {
    // ignore
  }
}

export function loadStringList(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function saveStringList(key: string, items: string[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(items));
  } catch {
    // ignore
  }
}

export function loadPublicFavorites(): string[] {
  return loadStringList(KEYS.PUBLIC_FAVORITES);
}
export function savePublicFavorites(items: string[]): void {
  saveStringList(KEYS.PUBLIC_FAVORITES, items);
}

export function loadPublicRecents(): string[] {
  return loadStringList(KEYS.PUBLIC_RECENTS);
}
export function savePublicRecents(items: string[]): void {
  saveStringList(KEYS.PUBLIC_RECENTS, items.slice(0, 8));
}

export function loadProFavorites(): string[] {
  return loadStringList(KEYS.PRO_FAVORITES);
}
export function saveProFavorites(items: string[]): void {
  saveStringList(KEYS.PRO_FAVORITES, items);
}

export function loadProRecents(): string[] {
  return loadStringList(KEYS.PRO_RECENTS);
}
export function saveProRecents(items: string[]): void {
  saveStringList(KEYS.PRO_RECENTS, items.slice(0, 12));
}

export function loadPersonalMeds(): PersonalMedicationItem[] {
  try {
    const raw = localStorage.getItem(KEYS.PUBLIC_MY_MEDS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function savePersonalMeds(items: PersonalMedicationItem[]): void {
  try {
    localStorage.setItem(KEYS.PUBLIC_MY_MEDS, JSON.stringify(items));
  } catch {
    // ignore
  }
}
