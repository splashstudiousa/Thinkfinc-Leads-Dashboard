import React, { useMemo, useState } from 'react';
import {
  BellRing,
  ExternalLink,
  FolderKanban,
  RotateCcw,
  Search,
  Send,
  Sparkles,
  Users,
  Video,
} from 'lucide-react';
import { DAILY_ROUTINE_TASKS } from '../data/starterData';
import { ClientDelivery, LEAD_STATUSES, Lead, LeadStatus, WeeklyKpi } from '../types';
import { addDaysIso } from '../utils/storage';

interface CommandCenterViewProps {
  leads: Lead[];
  deliveries: ClientDelivery[];
  kpis: WeeklyKpi[];
  routineChecked: Record<string, boolean>;
  onToggleRoutine: (taskId: string) => void;
  onResetRoutine: () => void;
  bottleneckNotes: string;
  onChangeBottleneckNotes: (notes: string) => void;
  monthlyGoal: number;
  onChangeMonthlyGoal: (goal: number) => void;
  onUpdateLead: (lead: Lead) => void;
  onOpenPitchKit: (leadId: string) => void;
  onGoToPipeline: () => void;
}

function getNicheBucket(niche: string): 'Medical / CE' | 'Coaching' | 'Trades / B2B' {
  const lower = (niche || '').toLowerCase();
  if (
    lower.includes('med') ||
    lower.includes('beauty') ||
    lower.includes('pmu') ||
    lower.includes('emdr') ||
    lower.includes('therapy') ||
    lower.includes('health') ||
    lower.includes('nurs') ||
    lower.includes('lash')
  ) {
    return 'Medical / CE';
  }
  if (
    lower.includes('engineer') ||
    lower.includes('marine') ||
    lower.includes('trades') ||
    lower.includes('operations') ||
    lower.includes('clinical / dbt')
  ) {
    return 'Trades / B2B';
  }
  return 'Coaching';
}

function isValidHttpUrl(value: string): boolean {
  const t = value.trim();
  return t.startsWith('http://') || t.startsWith('https://');
}

export const CommandCenterView: React.FC<CommandCenterViewProps> = ({
  leads,
  deliveries,
  kpis,
  routineChecked,
  onToggleRoutine,
  onResetRoutine,
  bottleneckNotes,
  onChangeBottleneckNotes,
  monthlyGoal,
  onChangeMonthlyGoal,
  onUpdateLead,
  onOpenPitchKit,
  onGoToPipeline,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [nicheFilter, setNicheFilter] = useState<'ALL' | 'Medical / CE' | 'Coaching' | 'Trades / B2B'>('ALL');
  const [dueOnly, setDueOnly] = useState(false);

  const todayIso = new Date().toISOString().slice(0, 10);

  const stats = useMemo(() => {
    const totalLeads = leads.length;
    const readyForLoom = leads.filter(
      (l) => l.status.startsWith('1') || l.status.startsWith('2')
    ).length;
    const pitchedActive = leads.filter(
      (l) =>
        l.status.startsWith('3') ||
        l.status.startsWith('4') ||
        l.status.startsWith('5') ||
        l.status.startsWith('6') ||
        l.status.startsWith('7')
    ).length;
    const repliedOrCall = leads.filter(
      (l) =>
        l.status.startsWith('5') ||
        l.status.startsWith('6') ||
        l.status.startsWith('7') ||
        l.status.startsWith('8')
    ).length;
    const replyRate =
      pitchedActive + repliedOrCall > 0
        ? Math.round((repliedOrCall / (pitchedActive + repliedOrCall)) * 100)
        : 0;
    const followUpsDue = leads.filter(
      (l) =>
        Boolean(l.nextActionDate) &&
        l.nextActionDate <= todayIso &&
        !l.status.startsWith('8') &&
        !l.status.startsWith('9')
    ).length;

    const deliveryRevenue = deliveries.reduce((s, d) => s + (d.totalPrice || 0), 0);
    const kpiRevenue = kpis.reduce((s, k) => s + (k.revenue || 0), 0);
    const closedRevenue = Math.max(deliveryRevenue, kpiRevenue);
    const closedCount = Math.max(
      deliveries.length,
      leads.filter((l) => l.status === '8 - Closed Won').length
    );

    const uniqueNiches = new Set(leads.map((l) => l.niche.split('/')[0].trim()).filter(Boolean)).size;

    const kpiTotals = kpis.reduce(
      (acc, w) => ({
        looms: acc.looms + w.newLoomsSent,
        replies: acc.replies + w.replies,
        calls: acc.calls + w.callsBooked,
        deals: acc.deals + w.dealsClosed,
      }),
      { looms: 0, replies: 0, calls: 0, deals: 0 }
    );

    return {
      totalLeads,
      readyForLoom,
      pitchedActive,
      replyRate,
      followUpsDue,
      closedRevenue,
      closedCount,
      uniqueNiches,
      kpiTotals,
    };
  }, [leads, deliveries, kpis, todayIso]);

  const completedChecklist = DAILY_ROUTINE_TASKS.filter((t) => routineChecked[t.id]).length;
  const checklistPct = Math.round((completedChecklist / DAILY_ROUTINE_TASKS.length) * 100);

  const revenuePct =
    monthlyGoal > 0 ? Math.min(100, Math.round((stats.closedRevenue / monthlyGoal) * 100)) : 0;

  const filteredLeads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return leads.filter((lead) => {
      if (statusFilter !== 'ALL' && lead.status !== statusFilter) return false;
      if (nicheFilter !== 'ALL' && getNicheBucket(lead.niche) !== nicheFilter) return false;
      if (dueOnly) {
        const isDue =
          Boolean(lead.nextActionDate) &&
          lead.nextActionDate <= todayIso &&
          !lead.status.startsWith('8') &&
          !lead.status.startsWith('9');
        if (!isDue) return false;
      }
      if (!q) return true;
      return (
        lead.academyName.toLowerCase().includes(q) ||
        lead.niche.toLowerCase().includes(q) ||
        lead.founderName.toLowerCase().includes(q) ||
        lead.email.toLowerCase().includes(q) ||
        String(lead.coursePrice).includes(q)
      );
    });
  }, [leads, searchQuery, statusFilter, nicheFilter, dueOnly, todayIso]);

  const handleMarkPitched = (lead: Lead) => {
    onUpdateLead({
      ...lead,
      status: '3 - Pitched (Day 1)',
      firstSentDate: lead.firstSentDate || todayIso,
      nextActionDate: addDaysIso(todayIso, 3),
    });
  };

  const handleAddFollowUp = (lead: Lead) => {
    onUpdateLead({
      ...lead,
      status: '4 - Follow-Up Sent',
      followUpCount: lead.followUpCount + 1,
      nextActionDate: addDaysIso(todayIso, 3),
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Row: 5 KPI Stat Cards */}
      <section aria-label="Agency KPI Summary" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-3">
        <article className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700/80 rounded-lg p-4 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Leads</span>
            <Users className="w-4 h-4 text-slate-400" />
          </div>
          <div>
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
              {stats.totalLeads}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Across {stats.uniqueNiches || 1} niches
            </div>
          </div>
        </article>

        <article className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700/80 rounded-lg p-4 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Ready for Loom</span>
            <Video className="w-4 h-4 text-sky-500" />
          </div>
          <div>
            <div className="text-2xl font-bold font-mono tabular-nums text-sky-600 dark:text-sky-400">
              {stats.readyForLoom}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">To Audit / Ready</div>
          </div>
        </article>

        <article className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700/80 rounded-lg p-4 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Pitched / Active</span>
            <Send className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
          </div>
          <div>
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
              {stats.pitchedActive}
            </div>
            <div className="text-xs text-sky-600 dark:text-sky-400 mt-0.5 font-mono tabular-nums">
              {stats.replyRate}% reply rate
            </div>
          </div>
        </article>

        <article
          className={`bg-white dark:bg-[#1E293B] rounded-lg p-4 flex flex-col justify-between gap-2 border ${
            stats.followUpsDue > 0
              ? 'border-amber-500 dark:border-amber-500/80'
              : 'border-slate-200 dark:border-slate-700/80'
          }`}
        >
          <div className="flex items-center justify-between">
            <span
              className={`text-xs font-medium ${
                stats.followUpsDue > 0
                  ? 'text-amber-700 dark:text-amber-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              Follow-Ups Due
            </span>
            <BellRing
              className={`w-4 h-4 ${
                stats.followUpsDue > 0 ? 'text-amber-500' : 'text-slate-400'
              }`}
            />
          </div>
          <div>
            <div
              className={`text-2xl font-bold font-mono tabular-nums ${
                stats.followUpsDue > 0
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-slate-900 dark:text-white'
              }`}
            >
              {stats.followUpsDue}
            </div>
            <div className="text-xs text-slate-500 dark:text-amber-200/80 mt-0.5">
              {stats.followUpsDue > 0 ? 'Action needed today' : 'Queue clear today'}
            </div>
          </div>
        </article>

        <article className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700/80 rounded-lg p-4 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Closed Revenue</span>
            <FolderKanban className="w-4 h-4 text-emerald-500" />
          </div>
          <div>
            <div className="text-2xl font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
              ${stats.closedRevenue.toLocaleString()}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {stats.closedCount} client{stats.closedCount === 1 ? '' : 's'} closed
            </div>
          </div>
        </article>
      </section>

      {/* Middle Row: 60% / 40% Split (Checklist + Funnel & Revenue Target) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left (7 cols): Daily Execution Checklist (PKT) */}
        <article className="lg:col-span-7 bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700/80 rounded-lg p-5 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Daily Execution Checklist (PKT)
              </h2>
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                {todayIso}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs font-mono tabular-nums text-indigo-600 dark:text-indigo-300 font-medium">
                {completedChecklist}/{DAILY_ROUTINE_TASKS.length} completed
              </span>
              <button
                type="button"
                onClick={onResetRoutine}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-[#131C31] border border-slate-200 dark:border-slate-700 rounded hover:bg-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-[#131C31] border border-slate-200 dark:border-slate-700 overflow-hidden">
            <div
              className="h-full bg-indigo-600 dark:bg-indigo-500 rounded-full transition-all duration-200"
              style={{ width: `${checklistPct}%` }}
            />
          </div>

          <div className="space-y-2">
            {DAILY_ROUTINE_TASKS.map((task) => {
              const checked = Boolean(routineChecked[task.id]);
              return (
                <label
                  key={task.id}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-md bg-slate-50 dark:bg-[#131C31] border border-slate-200 dark:border-slate-700/80 hover:border-slate-300 dark:hover:border-slate-600 cursor-pointer transition-colors"
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggleRoutine(task.id)}
                      className="h-4 w-4 rounded border-slate-300 dark:border-slate-600 text-indigo-600 focus:ring-indigo-500 bg-white dark:bg-slate-800"
                    />
                    <span
                      className={`text-sm truncate ${
                        checked
                          ? 'line-through text-slate-400 dark:text-slate-500'
                          : 'text-slate-800 dark:text-slate-100'
                      }`}
                    >
                      {task.title}
                    </span>
                  </span>
                  <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
                    {task.window.includes('Evening') ? '6:00–9:30 PM PKT' : 'Daytime PKT'}
                  </span>
                </label>
              );
            })}
          </div>
        </article>

        {/* Right (5 cols): Weekly Funnel & Monthly Revenue Goal */}
        <article className="lg:col-span-5 bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700/80 rounded-lg p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Weekly Funnel &amp; Target
            </h2>
            <span className="text-xs font-mono text-sky-600 dark:text-sky-400 tabular-nums">
              Target: 25 Looms → 1 Deal
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2.5">
            {[
              {
                label: 'Looms',
                val: stats.kpiTotals.looms,
                goal: '25',
                color: 'text-sky-600 dark:text-sky-400',
                bar: 'bg-sky-500',
                pct: Math.min(100, Math.round((stats.kpiTotals.looms / 25) * 100)) || 12,
              },
              {
                label: 'Replies',
                val: stats.kpiTotals.replies,
                goal: '6',
                color: 'text-indigo-600 dark:text-indigo-300',
                bar: 'bg-indigo-500',
                pct: Math.min(100, Math.round((stats.kpiTotals.replies / 6) * 100)) || 10,
              },
              {
                label: 'Calls',
                val: stats.kpiTotals.calls,
                goal: '3',
                color: 'text-slate-900 dark:text-white',
                bar: 'bg-indigo-400',
                pct: Math.min(100, Math.round((stats.kpiTotals.calls / 3) * 100)) || 10,
              },
              {
                label: 'Deals',
                val: stats.kpiTotals.deals,
                goal: '1',
                color: 'text-emerald-600 dark:text-emerald-400',
                bar: 'bg-emerald-500',
                pct: Math.min(100, stats.kpiTotals.deals * 100) || 10,
              },
            ].map((stage) => (
              <div
                key={stage.label}
                className="p-3 rounded-md bg-slate-50 dark:bg-[#131C31] border border-slate-200 dark:border-slate-700/80 flex flex-col gap-1"
              >
                <div className={`text-xl font-bold font-mono tabular-nums ${stage.color}`}>
                  {stage.val}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {stage.label} / {stage.goal}
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 mt-1 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${stage.bar}`}
                    style={{ width: `${stage.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Monthly Revenue Goal */}
          <div className="p-3.5 rounded-md bg-slate-50 dark:bg-[#131C31] border border-slate-200 dark:border-slate-700/80 space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-medium text-slate-700 dark:text-slate-200">
                Monthly Revenue Goal
              </span>
              <div className="flex items-center gap-1.5 font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                <span>${stats.closedRevenue.toLocaleString()} / $</span>
                <input
                  type="number"
                  min={500}
                  step={500}
                  value={monthlyGoal}
                  aria-label="Monthly revenue target"
                  onChange={(e) => onChangeMonthlyGoal(Number(e.target.value) || 5000)}
                  className="w-16 px-1.5 py-0.5 text-xs font-mono bg-white dark:bg-[#1E293B] border border-slate-300 dark:border-slate-600 rounded text-slate-900 dark:text-white"
                />
                <span>({revenuePct}%)</span>
              </div>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all duration-200"
                style={{ width: `${revenuePct}%` }}
              />
            </div>
          </div>

          {/* Bottleneck Notes */}
          <div className="space-y-1.5">
            <label
              htmlFor="cmd-bottleneck-notes"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400"
            >
              Bottleneck Notes
            </label>
            <textarea
              id="cmd-bottleneck-notes"
              rows={3}
              value={bottleneckNotes}
              onChange={(e) => onChangeBottleneckNotes(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-md bg-slate-50 dark:bg-[#131C31] border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
            />
          </div>
        </article>
      </section>

      {/* Bottom Full-Width Quick Pipeline Section */}
      <section className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700/80 rounded-lg p-5 space-y-4">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Quick Outreach Queue
            </h2>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {filteredLeads.length} showing
            </span>
            <button
              type="button"
              onClick={onGoToPipeline}
              className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap"
            >
              Open Full 17-Col Pipeline →
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative min-w-[220px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search academy, founder, price..."
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-md bg-slate-50 dark:bg-[#131C31] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter queue by status"
              className="px-2.5 py-1.5 text-xs rounded-md bg-slate-50 dark:bg-[#131C31] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
            >
              <option value="ALL">All Statuses</option>
              {LEAD_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setDueOnly((p) => !p)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                dueOnly
                  ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-500 text-amber-800 dark:text-amber-300'
                  : 'bg-slate-50 dark:bg-[#131C31] border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Due Today Only
            </button>

            <div className="inline-flex items-center gap-1 p-1 rounded-md bg-slate-100 dark:bg-[#131C31] border border-slate-200 dark:border-slate-700">
              {(['ALL', 'Medical / CE', 'Coaching', 'Trades / B2B'] as const).map((bucket) => (
                <button
                  key={bucket}
                  type="button"
                  onClick={() => setNicheFilter(bucket)}
                  className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                    nicheFilter === bucket
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {bucket === 'ALL' ? 'All' : bucket}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto border border-slate-200 dark:border-slate-700/80 rounded-lg">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 dark:bg-[#131C31] border-b border-slate-200 dark:border-slate-700/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <tr>
                <th className="py-2.5 px-4">Academy &amp; Founder</th>
                <th className="py-2.5 px-4 whitespace-nowrap">Price &amp; Niche</th>
                <th className="py-2.5 px-4">Links &amp; Contact</th>
                <th className="py-2.5 px-4">Design Flaw</th>
                <th className="py-2.5 px-4 whitespace-nowrap">Status &amp; Next</th>
                <th className="py-2.5 px-4 text-right whitespace-nowrap">Quick Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-700/80 text-xs">
              {filteredLeads.slice(0, 8).map((lead) => {
                const isDue =
                  Boolean(lead.nextActionDate) &&
                  lead.nextActionDate <= todayIso &&
                  !lead.status.startsWith('8') &&
                  !lead.status.startsWith('9');

                return (
                  <tr
                    key={lead.leadId}
                    className="hover:bg-slate-50 dark:hover:bg-[#273549]/60 transition-colors align-top"
                  >
                    <td className="py-3 px-4 min-w-[190px]">
                      <div className="text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                        {lead.academyName}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {lead.founderName || 'Founder TBD'}
                      </div>
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="font-mono tabular-nums font-semibold text-emerald-700 dark:text-emerald-400">
                        ${lead.coursePrice.toLocaleString()}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {lead.niche || 'Course Creator'}
                      </div>
                    </td>

                    <td className="py-3 px-4 min-w-[180px]">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <a
                          href={
                            isValidHttpUrl(lead.thinkificUrl)
                              ? lead.thinkificUrl
                              : `https://www.google.com/search?q=${encodeURIComponent(
                                  lead.thinkificUrl.replace(/^Search:\s*/i, '')
                                )}`
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-400 hover:underline"
                        >
                          Thinkific
                          <ExternalLink className="w-3 h-3" />
                        </a>
                        {isValidHttpUrl(lead.mainSiteUrl) && (
                          <>
                            <span className="text-slate-400">/</span>
                            <a
                              href={lead.mainSiteUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-slate-600 dark:text-slate-300 hover:underline"
                            >
                              Main Site
                            </a>
                          </>
                        )}
                      </div>
                      <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate max-w-[200px]">
                        {lead.email || lead.socialHandle || 'Verify email'}
                      </div>
                    </td>

                    <td className="py-3 px-4 max-w-[240px]">
                      <p className="text-slate-700 dark:text-slate-300 line-clamp-2 leading-relaxed">
                        {lead.mainDesignFlaw || 'Needs audit'}
                      </p>
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap">
                      <select
                        value={lead.status}
                        aria-label={`Update status for ${lead.academyName}`}
                        onChange={(e) =>
                          onUpdateLead({ ...lead, status: e.target.value as LeadStatus })
                        }
                        className="text-xs bg-slate-50 dark:bg-[#131C31] border border-slate-300 dark:border-slate-600 rounded px-2 py-1 text-slate-900 dark:text-slate-100"
                      >
                        {LEAD_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                      <div
                        className={`mt-1 font-mono tabular-nums text-[11px] ${
                          isDue
                            ? 'text-amber-600 dark:text-amber-400 font-medium'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        FU: {lead.followUpCount} · {lead.nextActionDate || 'No date'}
                      </div>
                    </td>

                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onOpenPitchKit(lead.leadId)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-500 rounded whitespace-nowrap"
                        >
                          <Sparkles className="w-3 h-3" />
                          Audit &amp; Loom
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMarkPitched(lead)}
                          className="px-2 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-[#131C31] border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-800 rounded whitespace-nowrap"
                        >
                          Mark Pitched
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAddFollowUp(lead)}
                          className="px-2 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-[#131C31] border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-800 rounded whitespace-nowrap"
                        >
                          +1 FU
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
