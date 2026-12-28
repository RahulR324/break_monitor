import {
  formatDuration,
  formatLiveDuration,
  getBarColor,
  getUsageColor,
  getElapsedMinutes,
} from '@/utils/time';
import { useNow } from '@/hooks/useNow';
import type { BreakEntry } from '@/types';
import { DAILY_LIMIT_MINUTES } from '@/types';

interface BreakProgressProps {
  entries: BreakEntry[];
  today: string;
}

function formatDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = (d.getMonth() + 1).toString().padStart(2, '0');
  const day = d.getDate().toString().padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function BreakProgress({ entries, today }: BreakProgressProps) {
  const now = useNow(1000);
  const currentDay = formatDateKey(now) || today;

  const todayEntries = entries.filter((e) => e.date === currentDay);
  const completedTotal = todayEntries
    .filter((e) => e.durationMinutes !== null)
    .reduce((sum, e) => sum + (e.durationMinutes as number), 0);

  const active = todayEntries.find((e) => e.endTime === null);
  const liveElapsed = active ? getElapsedMinutes(active.startTime, now) : 0;

  const dailyTotal = completedTotal + liveElapsed;
  const percent = Math.min(100, (dailyTotal / DAILY_LIMIT_MINUTES) * 100);
  const remaining = Math.max(0, DAILY_LIMIT_MINUTES - dailyTotal);
  const overMinutes = Math.max(0, dailyTotal - DAILY_LIMIT_MINUTES);
  const overLimit = dailyTotal > DAILY_LIMIT_MINUTES;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-baseline justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          Today's Break Time
        </h2>
        <span className={`text-sm font-semibold ${getUsageColor(percent)}`}>
          {percent.toFixed(0)}%
        </span>
      </div>

      <div className="mt-3 flex items-baseline gap-2">
        <span className="text-3xl font-bold text-slate-900 sm:text-4xl">
          {formatDuration(Math.floor(dailyTotal))}
        </span>
        <span className="text-sm text-slate-400">
          of {formatDuration(DAILY_LIMIT_MINUTES)}
        </span>
      </div>

      <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full transition-all duration-1000 ease-linear ${getBarColor(percent)}`}
          style={{ width: `${Math.min(100, percent)}%` }}
        />
      </div>

      <div className="mt-3 flex items-center justify-between text-sm">
        {overLimit ? (
          <span className="font-medium text-red-600">
            {active
              ? `${formatLiveDuration(overMinutes)} over limit`
              : `${Math.floor(overMinutes)} min over limit`}
          </span>
        ) : (
          <span className="font-medium text-slate-600">
            {active
              ? `${formatLiveDuration(remaining)} remaining`
              : `${Math.ceil(remaining)} min remaining`}
          </span>
        )}
        <span className="text-slate-400">
          {todayEntries.length} break
          {todayEntries.length === 1 ? '' : 's'} today
        </span>
      </div>
    </div>
  );
}
