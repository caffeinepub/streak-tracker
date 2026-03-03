import { useState } from 'react';
import { toast } from 'sonner';
import { Flame, Trophy, RotateCcw, CheckCircle2, Calendar, TrendingUp, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useHabitStatus, useCheckIn, useLogRelapse } from '@/hooks/useQueries';
import WeeklyProgress from '@/components/WeeklyProgress';
import RelapseConfirmModal from '@/components/RelapseConfirmModal';

function getMilestoneMessage(streak: number): { message: string; emoji: string } {
  if (streak === 0) return { message: 'Every journey begins with a single step. Start today.', emoji: '🌱' };
  if (streak < 3) return { message: "You've started! Keep the momentum going.", emoji: '✨' };
  if (streak < 7) return { message: 'Building the habit. Stay strong!', emoji: '💪' };
  if (streak < 14) return { message: "One week strong! You're proving your strength.", emoji: '🔥' };
  if (streak < 30) return { message: "Two weeks of discipline. You're unstoppable!", emoji: '⚡' };
  if (streak < 60) return { message: '30 days! A full month of mastery. Incredible!', emoji: '🏆' };
  if (streak < 90) return { message: 'Two months of pure discipline. You are elite.', emoji: '👑' };
  return { message: '90+ days! You have transformed. Keep going forever.', emoji: '🌟' };
}

function getMilestoneProgress(streak: number): { next: number; label: string; pct: number } {
  const milestones = [7, 14, 30, 60, 90, 180, 365];
  const next = milestones.find((m) => m > streak) ?? 365;
  const prev = milestones[milestones.indexOf(next) - 1] ?? 0;
  const pct = Math.min(100, Math.round(((streak - prev) / (next - prev)) * 100));
  return { next, label: `${next} days`, pct };
}

export default function Dashboard() {
  const [relapseModalOpen, setRelapseModalOpen] = useState(false);

  const { data: status, isLoading } = useHabitStatus();
  const checkIn = useCheckIn();
  const logRelapse = useLogRelapse();

  const today = new Date().toISOString().split('T')[0];
  const checkedInToday = status?.lastCheckIn === today;
  const relapsedToday = status?.lastRelapse === today;
  const actionDoneToday = checkedInToday || relapsedToday;

  const handleCheckIn = async () => {
    try {
      const result = await checkIn.mutateAsync();
      if (result.alreadyDone) {
        toast.info('Already checked in today! Keep it up 💪');
      } else {
        toast.success(`Day ${result.newStreak} complete! You're on fire! 🔥`);
      }
    } catch {
      toast.error('Something went wrong. Please try again.');
    }
  };

  const handleConfirmRelapse = async () => {
    try {
      await logRelapse.mutateAsync();
      setRelapseModalOpen(false);
      toast.info(
        "It's okay. Every setback is a setup for a comeback. Start fresh — you've got this. 💙",
        { duration: 6000 }
      );
    } catch {
      toast.error('Something went wrong. Please try again.');
    }
  };

  const milestone = getMilestoneMessage(status?.currentStreak ?? 0);
  const progress = getMilestoneProgress(status?.currentStreak ?? 0);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Hero Banner */}
      <div className="relative w-full overflow-hidden" style={{ maxHeight: '280px' }}>
        <img
          src="/assets/generated/streak-hero-banner.dim_1200x400.png"
          alt="Streak Tracker Hero"
          className="w-full object-cover object-center"
          style={{ maxHeight: '280px' }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/30 to-background" />
        <div className="absolute bottom-4 left-0 right-0 flex justify-center">
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-surface/80 backdrop-blur-sm border border-gold/30">
            <img
              src="/assets/generated/flame-icon.dim_128x128.png"
              alt="Flame"
              className="w-6 h-6 object-contain"
            />
            <span className="text-gold font-bold text-sm tracking-widest uppercase">Streak Tracker</span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 pb-12 -mt-2">

        {/* Streak Counter Card */}
        <div className="streak-card rounded-2xl p-8 mb-6 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-gold/10 via-transparent to-amber/5 pointer-events-none" />
          <p className="text-muted-foreground text-sm font-medium uppercase tracking-widest mb-2">Current Streak</p>
          {isLoading ? (
            <Skeleton className="h-24 w-40 mx-auto mb-2 rounded-xl" />
          ) : (
            <div className="flex items-end justify-center gap-3 mb-2">
              <span className="streak-number">{status?.currentStreak ?? 0}</span>
              <span className="text-muted-foreground text-2xl font-semibold mb-3">days</span>
            </div>
          )}
          <div className="flex items-center justify-center gap-2 text-gold/80">
            <span className="text-xl">{milestone.emoji}</span>
            <p className="text-sm font-medium italic">{milestone.message}</p>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="stat-card rounded-xl p-5 flex flex-col items-center gap-2">
            <Trophy className="w-6 h-6 text-gold" />
            <p className="text-muted-foreground text-xs uppercase tracking-wider">Best Streak</p>
            {isLoading ? (
              <Skeleton className="h-8 w-16 rounded" />
            ) : (
              <p className="text-3xl font-black text-gold">{status?.bestStreak ?? 0}</p>
            )}
            <p className="text-muted-foreground text-xs">days</p>
          </div>
          <div className="stat-card rounded-xl p-5 flex flex-col items-center gap-2">
            <RotateCcw className="w-6 h-6 text-destructive/70" />
            <p className="text-muted-foreground text-xs uppercase tracking-wider">Total Relapses</p>
            {isLoading ? (
              <Skeleton className="h-8 w-16 rounded" />
            ) : (
              <p className="text-3xl font-black text-foreground">{status?.relapseCount ?? 0}</p>
            )}
            <p className="text-muted-foreground text-xs">times</p>
          </div>
        </div>

        {/* Milestone Progress */}
        <div className="stat-card rounded-xl p-5 mb-6">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-gold" />
              <span className="text-sm font-semibold text-foreground">Next Milestone</span>
            </div>
            <span className="text-xs text-muted-foreground font-medium">{progress.label}</span>
          </div>
          <div className="w-full bg-surface rounded-full h-2.5 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber to-gold transition-all duration-700"
              style={{ width: `${progress.pct}%` }}
            />
          </div>
          <p className="text-xs text-muted-foreground mt-2 text-right">{progress.pct}% there</p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 mb-8">
          <Button
            className="flex-1 h-14 text-base font-bold rounded-xl check-in-btn gap-2"
            onClick={handleCheckIn}
            disabled={actionDoneToday || checkIn.isPending}
          >
            {checkIn.isPending ? (
              <span className="animate-spin w-5 h-5 border-2 border-background border-t-transparent rounded-full" />
            ) : (
              <CheckCircle2 className="w-5 h-5" />
            )}
            {checkedInToday ? 'Checked In Today ✓' : 'Check In Today'}
          </Button>
          <Button
            variant="outline"
            className="flex-1 h-14 text-base font-semibold rounded-xl relapse-btn gap-2 border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
            onClick={() => setRelapseModalOpen(true)}
            disabled={relapsedToday || logRelapse.isPending}
          >
            <RotateCcw className="w-5 h-5" />
            {relapsedToday ? 'Relapse Logged' : 'Log Relapse'}
          </Button>
        </div>

        {/* Weekly Progress */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="w-5 h-5 text-gold" />
            <h2 className="text-lg font-bold text-foreground">Weekly Progress</h2>
          </div>
          {isLoading ? (
            <div className="grid grid-cols-7 gap-2">
              {Array.from({ length: 7 }).map((_, i) => (
                <Skeleton key={i} className="h-14 rounded-lg" />
              ))}
            </div>
          ) : (
            <WeeklyProgress history={status?.weeklyHistory ?? []} />
          )}
        </div>

      </main>

      {/* Footer */}
      <footer className="border-t border-border/50 py-6 px-4 text-center">
        <p className="text-muted-foreground text-xs flex items-center justify-center gap-1">
          © {new Date().getFullYear()} Streak Tracker · Built with{' '}
          <Heart className="w-3 h-3 text-gold fill-gold inline" />{' '}
          using{' '}
          <a
            href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname || 'streak-tracker')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-gold hover:underline"
          >
            caffeine.ai
          </a>
        </p>
      </footer>

      {/* Relapse Confirm Modal */}
      <RelapseConfirmModal
        open={relapseModalOpen}
        onClose={() => setRelapseModalOpen(false)}
        onConfirm={handleConfirmRelapse}
        isPending={logRelapse.isPending}
      />
    </div>
  );
}
