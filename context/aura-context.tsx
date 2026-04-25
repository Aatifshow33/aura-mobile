import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  useRef,
} from 'react';
import { STATES, AuraState } from '@/constants/states';

interface JournalEntry {
  id: string;
  state: AuraState;
  text: string;
  tags: string[];
  time: string;
}

interface AuraContextValue {
  currentStateIdx: number;
  currentState: AuraState;
  setStateIdx: (idx: number) => void;

  liveHRV: number;
  liveCoherence: number;

  journalEntries: JournalEntry[];
  addJournalEntry: (text: string, tags: string[]) => void;

  onboardingDone: boolean;
  dismissOnboarding: () => void;
  showOnboarding: () => void;
}

const AuraContext = createContext<AuraContextValue | null>(null);

export function AuraProvider({ children }: { children: React.ReactNode }) {
  const [currentStateIdx, setCurrentStateIdx] = useState(0);
  const [liveHRV, setLiveHRV] = useState(68);
  const [liveCoherence, setLiveCoherence] = useState(78);
  const [onboardingDone, setOnboardingDone] = useState(false);
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([
    {
      id: '1',
      state: STATES[1],
      text: 'Woke up feeling genuinely rested. The ring showed deep Calm all morning — 94ms HRV. Going to try to protect this window from meetings.',
      tags: [],
      time: '7:22am',
    },
    {
      id: '2',
      state: STATES[2],
      text: 'Back-to-back calls crushed me. Ring went violet around 2:15 and didn\'t recover until I stepped outside. Need to build in transition time.',
      tags: [],
      time: 'Tue 2:40pm',
    },
    {
      id: '3',
      state: STATES[4],
      text: 'Dinner with Mina. Both rings synced to Sage for almost an hour. The app flagged it as a shared joy moment. Screenshot-worthy.',
      tags: [],
      time: 'Mon 6:45pm',
    },
  ]);

  // Simulate live HRV drift
  React.useEffect(() => {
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

  const addJournalEntry = useCallback((text: string, tags: string[]) => {
    const now = new Date();
    const h = now.getHours() % 12 || 12;
    const m = String(now.getMinutes()).padStart(2, '0');
    const ap = now.getHours() >= 12 ? 'pm' : 'am';
    setJournalEntries(prev => [
      {
        id: String(Date.now()),
        state: STATES[currentStateIdx],
        text,
        tags,
        time: `${h}:${m}${ap}`,
      },
      ...prev,
    ]);
  }, [currentStateIdx]);

  const dismissOnboarding = useCallback(() => {
    setOnboardingDone(true);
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
      onboardingDone,
      dismissOnboarding,
      showOnboarding,
    }),
    [
      currentStateIdx,
      liveHRV,
      liveCoherence,
      journalEntries,
      addJournalEntry,
      onboardingDone,
      dismissOnboarding,
      showOnboarding,
      setStateIdx,
    ],
  );

  return <AuraContext.Provider value={value}>{children}</AuraContext.Provider>;
}

export function useAura() {
  const ctx = useContext(AuraContext);
  if (!ctx) throw new Error('useAura must be used within AuraProvider');
  return ctx;
}
