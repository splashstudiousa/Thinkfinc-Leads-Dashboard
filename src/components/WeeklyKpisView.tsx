import React from 'react';
import { Download, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { DAILY_ROUTINE_TASKS } from '../data/starterData';
import { WeeklyKpi } from '../types';
import { exportWeeklyKpisToCsv, triggerFileDownload } from '../utils/csv';

interface WeeklyKpisViewProps {
  kpis: WeeklyKpi[];
  onAddWeek: (week: WeeklyKpi) => void;
  onUpdateWeek: (week: WeeklyKpi) => void;
  onDeleteWeek: (id: string) => void;
  routineChecked: Record<string, boolean>;
  onToggleRoutine: (taskId: string) => void;
  onResetRoutine: () => void;
}

export const WeeklyKpisView: React.FC<WeeklyKpisViewProps> = ({
  kpis,
  onAddWeek,
  onUpdateWeek,
  onDeleteWeek,
  routineChecked,
  onToggleRoutine,
  onResetRoutine,
}) => {
  const totals = kpis.reduce(
    (acc, w) => ({
      looms: acc.looms + w.newLoomsSent,
      followUps: acc.followUps + w.followUpsSent,
      replies: acc.replies + w.replies,
      calls: acc.calls + w.callsBooked,
      deals: acc.deals + w.dealsClosed,
      revenue: acc.revenue + w.revenue,
    }),
    { looms: 0, followUps: 0, replies: 0, calls: 0, deals: 0, revenue: 0 }
  );

  const replyRate = totals.looms > 0 ? Math.round((totals.replies / totals.looms) * 100) : 0;
  const completedRoutine = DAILY_ROUTINE_TASKS.filter((t) => routineChecked[t.id]).length;

  const diagnostic = (() => {
    if (totals.looms === 0) {
      return {
        title: 'Ready for Launch Sprint',
        detail:
          'Target 5 custom Loom pitches per day (25–30/week). Start in the Pitch Kit studio and send during 6:00 PM – 9:30 PM PKT.',
      };
    }
    if (replyRate < 10) {
      return {
        title: 'Bottleneck Detected: Low Reply Rate (<10%)',
        detail:
          'Check email deliverability (plain text first) and hook the first 10 seconds of every Loom with their live page on screen.',
      };
    }
    if (totals.replies >= 4 && totals.calls === 0) {
      return {
        title: 'Bottleneck Detected: Replies Without Booked Calls',
        detail:
          'Propose two concrete time slots (e.g., Tuesday 10:00 AM EST or Wednesday 11:30 AM EST) alongside your calendar link.',
      };
    }
    if (totals.calls >= 2 && totals.deals === 0) {
      return {
        title: 'Bottleneck Detected: Calls Without Closes',
        detail:
          'Lower friction on your first 1–2 clients: offer a $500–$750 Starter Flagship Page with a 5-day turnaround.',
      };
    }
    return {
      title: 'Pipeline On Benchmark',
      detail:
        'Keep consistency at 25–30 Looms/week + Day 3 / Day 7 / Day 14 follow-ups to convert 1 client every 1–2 weeks.',
    };
  })();

  const handleAddNewWeek = () => {
    onAddWeek({
      id: `wk-${Date.now()}`,
      weekStarting: new Date().toISOString().slice(0, 10),
      leadsAdded: 0,
      newLoomsSent: 0,
      followUpsSent: 0,
      replies: 0,
      callsBooked: 0,
      dealsClosed: 0,
      revenue: 0,
    });
  };

  return (
    <div className="space-y-6">
      {/* Funnel Benchmark Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700/80 rounded-lg divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-700/80">
        <div className="px-5 py-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            New Looms Sent
          </div>
          <div className="mt-1 flex items-baseline justify-between gap-2">
            <span className="text-2xl font-semibold font-mono tabular-nums text-slate-900 dark:text-sky-400">
              {totals.looms}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">Target: 25–30 / wk</span>
          </div>
        </div>
        <div className="px-5 py-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Replies &amp; Rate
          </div>
          <div className="mt-1 flex items-baseline justify-between gap-2">
            <span className="text-2xl font-semibold font-mono tabular-nums text-slate-900 dark:text-white">
              {totals.replies}
            </span>
            <span className="text-xs font-mono tabular-nums text-indigo-600 dark:text-indigo-300">
              {replyRate}% (Goal ≥ 15%)
            </span>
          </div>
        </div>
        <div className="px-5 py-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Calls Booked / Closed
          </div>
          <div className="mt-1 flex items-baseline justify-between gap-2">
            <span className="text-2xl font-semibold font-mono tabular-nums text-slate-900 dark:text-white">
              {totals.calls} / {totals.deals}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Target: 2–3 calls / wk
            </span>
          </div>
        </div>
        <div className="px-5 py-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Total Revenue
          </div>
          <div className="mt-1 flex items-baseline justify-between gap-2">
            <span className="text-2xl font-semibold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
              ${totals.revenue.toLocaleString()}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {totals.followUps} follow-ups
            </span>
          </div>
        </div>
      </div>

      {/* Diagnostic Alert + Daily PKT Routine */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700/80 rounded-lg p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                Daily Agency Routine (PKT → US/UK Window)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {completedRoutine} of {DAILY_ROUTINE_TASKS.length} daily blocks checked off today
              </p>
            </div>
            <button
              type="button"
              onClick={onResetRoutine}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#131C31] border border-slate-300 dark:border-slate-700 rounded-md hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Day
            </button>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-slate-700/80 border border-slate-200 dark:border-slate-700/80 rounded-lg overflow-hidden">
            {DAILY_ROUTINE_TASKS.map((task) => {
              const checked = Boolean(routineChecked[task.id]);
              return (
                <label
                  key={task.id}
                  className={`flex items-start gap-3 p-3.5 cursor-pointer transition-colors ${
                    checked
                      ? 'bg-slate-50 dark:bg-[#131C31]/70 text-slate-500'
                      : 'bg-white dark:bg-[#131C31] hover:bg-slate-50/70 dark:hover:bg-[#273549]/50'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleRoutine(task.id)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 dark:border-slate-600 text-indigo-600 focus:ring-indigo-500 bg-white dark:bg-slate-800"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`text-sm font-medium ${
                          checked
                            ? 'line-through text-slate-500 dark:text-slate-500'
                            : 'text-slate-900 dark:text-white'
                        }`}
                      >
                        {task.title}
                      </span>
                      <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                        {task.window}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                      {task.detail}
                    </p>
                  </div>
                </label>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700/80 rounded-lg p-6 space-y-4">
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            Bottleneck Diagnostic
          </h3>
          <div className="p-4 bg-slate-50 dark:bg-[#131C31] border border-slate-200 dark:border-slate-700 rounded-lg space-y-1.5">
            <div className="text-sm font-semibold text-slate-900 dark:text-white">
              {diagnostic.title}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {diagnostic.detail}
            </p>
          </div>

          <div className="pt-2 space-y-2 text-xs text-slate-600 dark:text-slate-400">
            <div className="font-medium text-slate-900 dark:text-white">
              Weekly Benchmark Funnel
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-700/80">
              <span>New Looms Sent</span>
              <span className="font-mono tabular-nums text-slate-900 dark:text-sky-400">
                25 – 30 / week
              </span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-700/80">
              <span>Replies Expected</span>
              <span className="font-mono tabular-nums text-slate-900 dark:text-indigo-300">
                4 – 7 / week
              </span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-700/80">
              <span>15-Min Discovery Calls</span>
              <span className="font-mono tabular-nums text-slate-900 dark:text-white">
                2 – 3 / week
              </span>
            </div>
            <div className="flex justify-between py-1.5">
              <span>Clients Closed</span>
              <span className="font-mono tabular-nums text-slate-900 dark:text-emerald-400">
                1 every 1–2 weeks
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Weekly Log Table */}
      <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700/80 rounded-lg overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-slate-200 dark:border-slate-700/80">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Sunday Weekly KPI Log
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Edit numbers inline every Sunday evening.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                triggerFileDownload('Thinkific-Agency_Weekly-KPIs.csv', exportWeeklyKpisToCsv(kpis))
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#131C31] border border-slate-300 dark:border-slate-700 rounded-md hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <Download className="w-3.5 h-3.5" />
              Export KPI CSV
            </button>
            <button
              type="button"
              onClick={handleAddNewWeek}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-500"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Week Row
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-[#131C31] text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="py-2.5 px-4 whitespace-nowrap">Week Starting</th>
                <th className="py-2.5 px-3 text-right whitespace-nowrap">Leads Added</th>
                <th className="py-2.5 px-3 text-right whitespace-nowrap">New Looms</th>
                <th className="py-2.5 px-3 text-right whitespace-nowrap">Follow-Ups</th>
                <th className="py-2.5 px-3 text-right whitespace-nowrap">Replies</th>
                <th className="py-2.5 px-3 text-right whitespace-nowrap">Calls Booked</th>
                <th className="py-2.5 px-3 text-right whitespace-nowrap">Deals Closed</th>
                <th className="py-2.5 px-3 text-right whitespace-nowrap">Revenue ($)</th>
                <th className="py-2.5 px-4 text-right">Remove</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-700/80 text-xs">
              {kpis.map((wk) => (
                <tr key={wk.id} className="hover:bg-slate-50 dark:hover:bg-[#273549]/60">
                  <td className="py-2.5 px-4">
                    <input
                      type="date"
                      value={wk.weekStarting}
                      onChange={(e) => onUpdateWeek({ ...wk, weekStarting: e.target.value })}
                      className="font-mono bg-white dark:bg-[#131C31] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded px-2 py-1"
                    />
                  </td>
                  {(
                    [
                      'leadsAdded',
                      'newLoomsSent',
                      'followUpsSent',
                      'replies',
                      'callsBooked',
                      'dealsClosed',
                      'revenue',
                    ] as const
                  ).map((field) => (
                    <td key={field} className="py-2.5 px-3 text-right">
                      <input
                        type="number"
                        min={0}
                        value={wk[field]}
                        onChange={(e) =>
                          onUpdateWeek({ ...wk, [field]: Number(e.target.value) || 0 })
                        }
                        className="w-20 text-right font-mono tabular-nums bg-white dark:bg-[#131C31] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded px-2 py-1"
                      />
                    </td>
                  ))}
                  <td className="py-2.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => onDeleteWeek(wk.id)}
                      className="p-1 text-slate-400 dark:text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 rounded"
                      aria-label="Delete week row"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
