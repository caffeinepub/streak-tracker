import { useMemo } from 'react';
import { CheckCircle2, XCircle, Clock } from 'lucide-react';
import type { DayRecord, DayStatus } from '@/hooks/useQueries';

interface WeeklyProgressProps {
  history: DayRecord[];
}

function getWeekDays(weekOffset: number): string[] {
  const today = new Date();
  // Start of current week (Monday)
  const dayOfWeek = today.getDay(); // 0=Sun
  const monday = new Date(today);
  monday.setDate(today.getDate() - ((dayOfWeek + 6) % 7) + weekOffset * 7);
  monday.setHours(0, 0, 0, 0);

  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return d.toISOString().split('T')[0];
  });
}

function getWeekLabel(weekOffset: number): string {
  if (weekOffset === 0) return 'This Week';
  if (weekOffset === -1) return 'Last Week';
  const days = getWeekDays(weekOffset);
  const start = new Date(days[0]);
  const end = new Date(days[6]);
  return `${start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${end.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
}

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

interface DayTileProps {
  date: string;
  status: DayStatus | 'future';
  isToday: boolean;
  dayLabel: string;
}

function DayTile({ date, status, isToday, dayLabel }: DayTileProps) {
  const dayNum = new Date(date).getDate();

  const tileClass = (() => {
    if (status === 'clean') return 'day-tile-clean';
    if (status === 'relapsed') return 'day-tile-relapsed';
    if (status === 'future') return 'day-tile-future';
    return 'day-tile-pending';
  })();

  const Icon = (() => {
    if (status === 'clean') return <CheckCircle2 className="w-4 h-4" />;
    if (status === 'relapsed') return <XCircle className="w-4 h-4" />;
    return <Clock className="w-3.5 h-3.5 opacity-40" />;
  })();

  return (
    <div className={`day-tile ${tileClass} ${isToday ? 'day-tile-today' : ''} flex flex-col items-center justify-center gap-1 rounded-xl p-2 min-h-[64px] relative`}>
      {isToday && (
        <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 text-[9px] font-bold text-gold uppercase tracking-wider bg-background px-1 rounded">
          Today
        </span>
      )}
      <span className="text-[10px] font-semibold opacity-60 uppercase tracking-wide">{dayLabel}</span>
      <span className="text-sm font-bold">{dayNum}</span>
      {Icon}
    </div>
  );
}

export default function WeeklyProgress({ history }: WeeklyProgressProps) {
  const today = new Date().toISOString().split('T')[0];

  const historyMap = useMemo(() => {
    const map = new Map<string, DayStatus>();
    history.forEach((r) => map.set(r.date, r.status));
    return map;
  }, [history]);

  // Show current week + up to 3 past weeks that have data
  const weeksToShow = useMemo(() => {
    const weeks: number[] = [0];
    for (let offset = -1; offset >= -8; offset--) {
      const days = getWeekDays(offset);
      const hasData = days.some((d) => historyMap.has(d));
      if (hasData) weeks.push(offset);
      if (weeks.length >= 4) break;
    }
    return weeks;
  }, [historyMap]);

  return (
    <div className="space-y-5">
      {weeksToShow.map((weekOffset) => {
        const days = getWeekDays(weekOffset);
        return (
          <div key={weekOffset} className="stat-card rounded-xl p-4">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
              {getWeekLabel(weekOffset)}
            </p>
            <div className="grid grid-cols-7 gap-1.5">
              {days.map((date, i) => {
                const isFuture = date > today;
                const rawStatus = historyMap.get(date);
                const status: DayStatus | 'future' = isFuture ? 'future' : rawStatus ?? 'pending';
                return (
                  <DayTile
                    key={date}
                    date={date}
                    status={status}
                    isToday={date === today}
                    dayLabel={DAY_LABELS[i]}
                  />
                );
              })}
            </div>
            {/* Week summary */}
            <div className="flex gap-4 mt-3 pt-3 border-t border-border/30">
              {(['clean', 'relapsed', 'pending'] as DayStatus[]).map((s) => {
                const count = days.filter((d) => {
                  if (d > today) return false;
                  return (historyMap.get(d) ?? 'pending') === s;
                }).length;
                const label = s === 'clean' ? '✅ Clean' : s === 'relapsed' ? '❌ Relapsed' : '⏳ Pending';
                return (
                  <span key={s} className="text-xs text-muted-foreground">
                    {label}: <strong className="text-foreground">{count}</strong>
                  </span>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
