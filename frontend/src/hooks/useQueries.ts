import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

// ─── Local types (backend not yet implemented) ───────────────────────────────

export type DayStatus = 'clean' | 'relapsed' | 'pending';

export interface DayRecord {
  date: string; // ISO date string YYYY-MM-DD
  status: DayStatus;
}

export interface HabitStatus {
  currentStreak: number;
  bestStreak: number;
  relapseCount: number;
  streakStartDate: string | null;
  lastCheckIn: string | null;
  lastRelapse: string | null;
  weeklyHistory: DayRecord[];
}

// ─── Local storage persistence ───────────────────────────────────────────────

const STORAGE_KEY = 'streak_tracker_state';

function todayISO(): string {
  return new Date().toISOString().split('T')[0];
}

function loadState(): HabitStatus {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as HabitStatus;
  } catch {
    // ignore
  }
  return {
    currentStreak: 0,
    bestStreak: 0,
    relapseCount: 0,
    streakStartDate: null,
    lastCheckIn: null,
    lastRelapse: null,
    weeklyHistory: [],
  };
}

function saveState(state: HabitStatus): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

// Rebuild streak from history on load (handles gaps)
function computeStreakFromHistory(history: DayRecord[]): number {
  const today = todayISO();
  const sorted = [...history]
    .filter((d) => d.status === 'clean')
    .sort((a, b) => b.date.localeCompare(a.date));

  if (sorted.length === 0) return 0;

  let streak = 0;
  let cursor = today;

  for (const record of sorted) {
    if (record.date === cursor) {
      streak++;
      // move cursor back one day
      const d = new Date(cursor);
      d.setDate(d.getDate() - 1);
      cursor = d.toISOString().split('T')[0];
    } else {
      break;
    }
  }
  return streak;
}

// ─── React Query hooks ───────────────────────────────────────────────────────

export function useHabitStatus() {
  return useQuery<HabitStatus>({
    queryKey: ['habitStatus'],
    queryFn: async () => {
      const state = loadState();
      // Recompute streak in case of stale data
      const recomputed = computeStreakFromHistory(state.weeklyHistory);
      if (recomputed !== state.currentStreak) {
        state.currentStreak = recomputed;
        saveState(state);
      }
      return state;
    },
    staleTime: 0,
  });
}

export function useCheckIn() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const state = loadState();
      const today = todayISO();

      // Idempotent: no-op if already checked in today
      const existing = state.weeklyHistory.find((d) => d.date === today);
      if (existing && existing.status === 'clean') {
        return { alreadyDone: true, newStreak: state.currentStreak };
      }

      // Update or add today's record
      if (existing) {
        existing.status = 'clean';
      } else {
        state.weeklyHistory.push({ date: today, status: 'clean' });
      }

      // Recompute streak
      state.currentStreak = computeStreakFromHistory(state.weeklyHistory);
      if (state.currentStreak > state.bestStreak) {
        state.bestStreak = state.currentStreak;
      }
      state.lastCheckIn = today;
      if (!state.streakStartDate) {
        // streak start = today minus (streak - 1) days
        const start = new Date(today);
        start.setDate(start.getDate() - (state.currentStreak - 1));
        state.streakStartDate = start.toISOString().split('T')[0];
      }

      saveState(state);
      return { alreadyDone: false, newStreak: state.currentStreak };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['habitStatus'] });
    },
  });
}

export function useLogRelapse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const state = loadState();
      const today = todayISO();

      // Update or add today's record as relapsed
      const existing = state.weeklyHistory.find((d) => d.date === today);
      if (existing) {
        existing.status = 'relapsed';
      } else {
        state.weeklyHistory.push({ date: today, status: 'relapsed' });
      }

      state.currentStreak = 0;
      state.relapseCount += 1;
      state.lastRelapse = today;
      state.streakStartDate = null;
      state.lastCheckIn = null;

      saveState(state);
      return { totalRelapses: state.relapseCount };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['habitStatus'] });
    },
  });
}
