import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  useRef,
  useEffect,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '@/lib/supabase';
import { STATES, AuraState } from '@/constants/states';

const KEYS = {
  ONBOARDING: '@aura/onboarding_done',
  JOURNAL: '@aura/journal_entries',
  SETTINGS: '@aura/settings',
};

export interface JournalEntry {
  id: string;
  state: AuraState;
  text: string;
  tags: string[];
  time: string;
}

export interface Settings {
  ledIntensity: 'Low' | 'Medium' | 'High';
  notificationsEnabled: boolean;
  privacyMode: boolean;
  activeSwatchIdx: number;
}

const DEFAULT_SETTINGS: Settings = {
  ledIntensity: 'High',
  notificationsEnabled: true,
  privacyMode: false,
  activeSwatchIdx: 0,
};

interface AuraContextValue {
  currentStateIdx: number;
  currentState: AuraState;
  setStateIdx: (idx: number) => void;

  liveHRV: number;
  liveCoherence: number;

  journalEntries: JournalEntry[];
  addJournalEntry: (text: string, tags: string[]) => Promise<void>;

  settings: Settings;
  updateSettings: (patch: Partial<Settings>) => Promise<void>;

  onboardingDone: boolean;
  dismissOnboarding: () => Promise<void>;
  showOnboarding: () => void;

  persistenceReady: boolean;
}

const AuraContext = createContext<AuraContextValue | null>(null);

const SEED_ENTRIES: JournalEntry[] = [
  {
    id: 'seed_1',
    state: STATES[1],
    text: 'Woke up feeling genuinely rested. The ring showed deep Calm all morning — 94ms HRV. Going to try to protect this window from meetings.',
    tags: [],
    time: '7:22am',
  },
  {
    id: 'seed_2',
    state: STATES[2],
    text: "Back-to-back calls crushed me. Ring went violet around 2:15 and didn't recover until I stepped outside. Need to build in transition time.",
    tags: [],
    time: 'Tue 2:40pm',
  },
  {
    id: 'seed_3',
    state: STATES[4],
    text: 'Dinner with Mina. Both rings synced to Sage for almost an hour. The app flagged it as a shared joy moment. Screenshot-worthy.',
    tags: [],
    time: 'Mon 6:45pm',
  },
];

export function AuraProvider({ children }: { children: React.ReactNode }) {
  const [currentStateIdx, setCurrentStateIdx] = useState(0);
  const [liveHRV, setLiveHRV] = useState(68);
  const [liveCoherence, setLiveCoherence] = useState(78);
  const [onboardingDone, setOnboardingDone] = useState(false);
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>(SEED_ENTRIES);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [persistenceReady, setPersistenceReady] = useState(false);

  // Hydrate from AsyncStorage on mount
  useEffect(() => {
    async function hydrate() {
      try {
        const [onboardingRaw, journalRaw, settingsRaw] = await Promise.all([
          AsyncStorage.getItem(KEYS.ONBOARDING),
          AsyncStorage.getItem(KEYS.JOURNAL),
          AsyncStorage.getItem(KEYS.SETTINGS),
        ]);

        if (onboardingRaw !== null) setOnboardingDone(JSON.parse(onboardingRaw));
        if (journalRaw !== null) setJournalEntries(JSON.parse(journalRaw));
        if (settingsRaw !== null) setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(settingsRaw) });
      } catch {
        // Silently fall back to defaults
      } finally {
        setPersistenceReady(true);
      }
    }
    hydrate();
  }, []);

  // Live HRV drift simulation
  useEffect(() => {
    const interval = setInterval(() => {
      const s = STATES[currentStateIdx];
      const dHRV = Math.round(
        s.hrv + Math.sin(Date.now() / 5000) * 6 + Math.random() * 4 - 2,
      );
      setLiveHRV(dHRV);
      const coh = Math.round(72 + Math.sin(Date.now() / 4000) * 12);
      setLiveCoherence(coh);
    }, 1800);
    return () => clearInterval(interval);
  }, [currentStateIdx]);

  const setStateIdx = useCallback((idx: number) => {
    setCurrentStateIdx(idx);
  }, []);

  const addJournalEntry = useCallback(
    async (text: string, tags: string[]) => {
      const now = new Date();
      const h = now.getHours() % 12 || 12;
      const m = String(now.getMinutes()).padStart(2, '0');
      const ap = now.getHours() >= 12 ? 'pm' : 'am';
      const state = STATES[currentStateIdx];

      const entry: JournalEntry = {
        id: String(Date.now()),
        state,
        text,
        tags,
        time: `${h}:${m}${ap}`,
      };

      const updated = [entry, ...journalEntries];
      setJournalEntries(updated);

      // Persist locally
      try {
        await AsyncStorage.setItem(KEYS.JOURNAL, JSON.stringify(updated));
      } catch {}

      // Sync to Supabase if authenticated
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          await (supabase.from('journal_entries') as any).insert({
            user_id: user.id,
            state_id: state.id,
            state_name: state.name,
            state_word: state.word,
            state_color: state.color,
            text,
            tags,
            time: `${h}:${m}${ap}`,
          });
        }
      } catch {}
    },
    [currentStateIdx, journalEntries],
  );

  const updateSettings = useCallback(
    async (patch: Partial<Settings>) => {
      const updated = { ...settings, ...patch };
      setSettings(updated);
      try {
        await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(updated));
      } catch {}

      // Sync to Supabase if authenticated
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          await (supabase.from('settings') as any).upsert({
            user_id: user.id,
            led_intensity: updated.ledIntensity,
            notifications_enabled: updated.notificationsEnabled,
            privacy_mode: updated.privacyMode,
            active_swatch_idx: updated.activeSwatchIdx,
          });
        }
      } catch {}
    },
    [settings],
  );

  const dismissOnboarding = useCallback(async () => {
    setOnboardingDone(true);
    try {
      await AsyncStorage.setItem(KEYS.ONBOARDING, JSON.stringify(true));
    } catch {}
  }, []);

  const showOnboarding = useCallback(() => {
    setOnboardingDone(false);
  }, []);

  const value = useMemo<AuraContextValue>(
    () => ({
      currentStateIdx,
      currentState: STATES[currentStateIdx],
      setStateIdx,
      liveHRV,
      liveCoherence,
      journalEntries,
      addJournalEntry,
      settings,
      updateSettings,
      onboardingDone,
      dismissOnboarding,
      showOnboarding,
      persistenceReady,
    }),
    [
      currentStateIdx,
      liveHRV,
      liveCoherence,
      journalEntries,
      addJournalEntry,
      settings,
      updateSettings,
      onboardingDone,
      dismissOnboarding,
      showOnboarding,
      setStateIdx,
      persistenceReady,
    ],
  );

  return <AuraContext.Provider value={value}>{children}</AuraContext.Provider>;
}

export function useAura() {
  const ctx = useContext(AuraContext);
  if (!ctx) throw new Error('useAura must be used within AuraProvider');
  return ctx;
}
