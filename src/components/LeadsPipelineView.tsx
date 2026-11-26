import React, { useMemo, useState } from 'react';
import {
  Download,
  ExternalLink,
  FileSpreadsheet,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { LEAD_STATUSES, Lead, LeadStatus } from '../types';

interface LeadsPipelineViewProps {
  leads: Lead[];
  onUpdateLead: (lead: Lead) => void;
  onDeleteLead: (leadId: string) => void;
  onOpenModalForNew: () => void;
  onOpenModalForEdit: (lead: Lead) => void;
  onOpenPitchKit: (leadId: string) => void;
  onExportCsv: () => void;
  onTriggerImportCsv: () => void;
  onPromoteToDelivery: (lead: Lead) => void;
  onLoadBatch2: () => void;
  onDownloadBatch2Csv: () => void;
  batch2LoadedCount: number;
}

function isValidHttpUrl(value: string): boolean {
  const trimmed = value.trim();
  return trimmed.startsWith('http://') || trimmed.startsWith('https://');
}

function getGoogleSearchUrl(query: string): string {
  const clean = query.replace(/^Search:\s*/i, '').trim();
  return `https://www.google.com/search?q=${encodeURIComponent(clean)}`;
}

function getStatusTextClass(status: LeadStatus): string {
  if (status.startsWith('8')) return 'text-emerald-700 dark:text-emerald-400 font-medium';
  if (status.startsWith('5') || status.startsWith('6') || status.startsWith('7'))
    return 'text-sky-700 dark:text-sky-400 font-medium';
  if (status.startsWith('3') || status.startsWith('4'))
    return 'text-amber-700 dark:text-amber-400 font-medium';
  if (status.startsWith('9')) return 'text-rose-700 dark:text-rose-400';
  return 'text-slate-700 dark:text-slate-200';
}

export const LeadsPipelineView: React.FC<LeadsPipelineViewProps> = ({
  leads,
  onUpdateLead,
  onDeleteLead,
  onOpenModalForNew,
  onOpenModalForEdit,
  onOpenPitchKit,
  onExportCsv,
  onTriggerImportCsv,
  onPromoteToDelivery,
  onLoadBatch2,
  onDownloadBatch2Csv,
  batch2LoadedCount,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [onlyDueToday, setOnlyDueToday] = useState(false);

  const todayIso = new Date().toISOString().slice(0, 10);

  const metrics = useMemo(() => {
    const total = leads.length;
    const toAuditOrReady = leads.filter(
      (l) => l.status.startsWith('1') || l.status.startsWith('2')
    ).length;
    const activePitched = leads.filter(
      (l) =>
        l.status.startsWith('3') ||
        l.status.startsWith('4') ||
        l.status.startsWith('5') ||
        l.status.startsWith('6') ||
        l.status.startsWith('7')
    ).length;
    const dueCount = leads.filter(
      (l) =>
        l.nextActionDate &&
        l.nextActionDate <= todayIso &&
        !l.status.startsWith('8') &&
        !l.status.startsWith('9')
    ).length;
    const avgCoursePrice =
      total > 0
        ? Math.round(leads.reduce((sum, l) => sum + (l.coursePrice || 0), 0) / total)
        : 0;

    return { total, toAuditOrReady, activePitched, dueCount, avgCoursePrice };
  }, [leads, todayIso]);

  const filteredLeads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return leads.filter((lead) => {
      if (statusFilter !== 'ALL' && lead.status !== statusFilter) return false;
      if (onlyDueToday) {
        const isDue =
          Boolean(lead.nextActionDate) &&
          lead.nextActionDate <= todayIso &&
          !lead.status.startsWith('8') &&
          !lead.status.startsWith('9');
        if (!isDue) return false;
      }
      if (!q) return true;
      return (
        lead.leadId.toLowerCase().includes(q) ||
        lead.academyName.toLowerCase().includes(q) ||
        lead.niche.toLowerCase().includes(q) ||
        lead.founderName.toLowerCase().includes(q) ||
        lead.email.toLowerCase().includes(q) ||
        lead.mainDesignFlaw.toLowerCase().includes(q)
      );
    });
  }, [leads, searchQuery, statusFilter, onlyDueToday, todayIso]);

  return (
    <div className="space-y-6">
      {/* 4-Column Pipeline Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700/80 rounded-lg divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-700/80">
        <div className="px-5 py-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Pipeline Leads
          </div>
          <div className="mt-1 flex items-baseline justify-between gap-2">
            <span className="text-2xl font-semibold text-slate-900 dark:text-white font-mono tabular-nums">
              {metrics.total}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              Avg ${metrics.avgCoursePrice.toLocaleString()} course
            </span>
          </div>
        </div>
        <div className="px-5 py-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            To Audit / Ready
          </div>
          <div className="mt-1 flex items-baseline justify-between gap-2">
            <span className="text-2xl font-semibold text-slate-900 dark:text-sky-400 font-mono tabular-nums">
              {metrics.toAuditOrReady}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">Prep queue</span>
          </div>
        </div>
        <div className="px-5 py-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Active Outreach
          </div>
          <div className="mt-1 flex items-baseline justify-between gap-2">
            <span className="text-2xl font-semibold text-indigo-600 dark:text-indigo-400 font-mono tabular-nums">
              {metrics.activePitched}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">Pitched to Proposal</span>
          </div>
        </div>
        <div className="px-5 py-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Follow-Ups Due
          </div>
          <div className="mt-1 flex items-baseline justify-between gap-2">
            <span
              className={`text-2xl font-semibold font-mono tabular-nums ${
                metrics.dueCount > 0
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-slate-900 dark:text-white'
              }`}
            >
              {metrics.dueCount}
            </span>
            <button
              type="button"
              onClick={() => setOnlyDueToday((prev) => !prev)}
              className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap shrink-0"
            >
              {onlyDueToday ? 'Show all' : 'Filter due'}
            </button>
          </div>
        </div>
      </div>

      {/* Filter & Actions Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search academy, founder, email, or design flaw..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-white dark:bg-[#131C31] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder-slate-400 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by pipeline status"
            className="px-3 py-2 text-sm bg-white dark:bg-[#131C31] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="ALL">All Statuses ({leads.length})</option>
            {LEAD_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          {onlyDueToday && (
            <button
              type="button"
              onClick={() => setOnlyDueToday(false)}
              className="px-3 py-2 text-xs font-medium bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-700/70 rounded-md hover:bg-amber-100 dark:hover:bg-amber-950 whitespace-nowrap shrink-0"
            >
              Showing Due Today · Clear
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {batch2LoadedCount < 10 && (
            <button
              type="button"
              onClick={onLoadBatch2}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-indigo-700 dark:text-indigo-200 bg-indigo-50 dark:bg-indigo-950/70 border border-indigo-200 dark:border-indigo-700/60 rounded-md hover:bg-indigo-100 dark:hover:bg-indigo-900/70 transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              Load Batch 2 (+10)
            </button>
          )}
          <button
            type="button"
            onClick={onDownloadBatch2Csv}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#1E293B] border border-slate-300 dark:border-slate-700 rounded-md hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            Batch 2 CSV
          </button>
          <button
            type="button"
            onClick={onTriggerImportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#1E293B] border border-slate-300 dark:border-slate-700 rounded-md hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            Bulk Import CSVs
          </button>
          <button
            type="button"
            onClick={onExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-emerald-700 dark:text-emerald-400 bg-white dark:bg-[#1E293B] border border-emerald-500/60 dark:border-emerald-500/70 rounded-md hover:bg-emerald-50 dark:hover:bg-emerald-950/50 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            Export Master CSV
          </button>
          <button
            type="button"
            onClick={onOpenModalForNew}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-500 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Lead
          </button>
        </div>
      </div>

      {/* High-Density Pipeline Table */}
      <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700/80 rounded-lg overflow-hidden">
        {filteredLeads.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-slate-900 dark:text-white">
              No leads match your current filter.
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Clear your search filter, import a CSV from 02_Leads-And-CSVs, or add a new academy.
            </p>
            <div className="mt-4 flex items-center justify-center gap-3">
              {(searchQuery || statusFilter !== 'ALL' || onlyDueToday) && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setStatusFilter('ALL');
                    setOnlyDueToday(false);
                  }}
                  className="px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#131C31] border border-slate-300 dark:border-slate-700 rounded-md hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Reset Filters
                </button>
              )}
              <button
                type="button"
                onClick={onOpenModalForNew}
                className="px-4 py-2 text-xs font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-500"
              >
                Add Lead
              </button>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-[#131C31] text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 px-4 whitespace-nowrap">ID</th>
                  <th className="py-2.5 px-4">Academy &amp; Founder</th>
                  <th className="py-2.5 px-4 text-right whitespace-nowrap">Course ($)</th>
                  <th className="py-2.5 px-4">Links &amp; Contact</th>
                  <th className="py-2.5 px-4">Main Design Flaw</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Status</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Follow-Up</th>
                  <th className="py-2.5 px-4 text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700/80 text-sm">
                {filteredLeads.map((lead) => {
                  const isOverdue =
                    Boolean(lead.nextActionDate) &&
                    lead.nextActionDate < todayIso &&
                    !lead.status.startsWith('8') &&
                    !lead.status.startsWith('9');
                  const isDueToday =
                    Boolean(lead.nextActionDate) &&
                    lead.nextActionDate === todayIso &&
                    !lead.status.startsWith('8') &&
                    !lead.status.startsWith('9');

                  return (
                    <tr
                      key={lead.leadId}
                      className="hover:bg-slate-50 dark:hover:bg-[#273549]/60 transition-colors align-top"
                    >
                      <td className="py-3 px-4 font-mono text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {lead.leadId}
                      </td>

                      <td className="py-3 px-4 min-w-[230px] max-w-[280px]">
                        <div className="font-medium text-slate-900 dark:text-white leading-snug">
                          {lead.academyName}
                        </div>
                        <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 truncate">
                          <span>{lead.niche || 'Course Creator'}</span>
                          <span aria-hidden="true"> · </span>
                          <span>{lead.founderName || 'Founder TBD'}</span>
                        </div>
                      </td>

                      <td className="py-3 px-4 text-right font-mono tabular-nums font-medium text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                        ${lead.coursePrice.toLocaleString()}
                      </td>

                      <td className="py-3 px-4 min-w-[190px] max-w-[240px]">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                          {lead.thinkificUrl && (
                            <a
                              href={
                                isValidHttpUrl(lead.thinkificUrl)
                                  ? lead.thinkificUrl
                                  : getGoogleSearchUrl(lead.thinkificUrl)
                              }
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-400 hover:underline whitespace-nowrap"
                            >
                              Thinkific
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                          {lead.mainSiteUrl && isValidHttpUrl(lead.mainSiteUrl) && (
                            <>
                              <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">
                                /
                              </span>
                              <a
                                href={lead.mainSiteUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:underline whitespace-nowrap"
                              >
                                Main Site
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            </>
                          )}
                        </div>
                        <div
                          className="mt-1 text-xs font-mono text-slate-500 dark:text-slate-400 truncate"
                          title={lead.email}
                        >
                          {lead.email || lead.socialHandle || 'No contact yet'}
                        </div>
                      </td>

                      <td className="py-3 px-4 min-w-[200px] max-w-[260px]">
                        <p
                          className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed"
                          title={lead.mainDesignFlaw}
                        >
                          {lead.mainDesignFlaw || 'Click Pitch Kit to log conversion leaks'}
                        </p>
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap">
                        <select
                          value={lead.status}
                          aria-label={`Status for ${lead.academyName}`}
                          onChange={(e) =>
                            onUpdateLead({ ...lead, status: e.target.value as LeadStatus })
                          }
                          className={`text-xs bg-white dark:bg-[#131C31] border border-slate-200 dark:border-slate-700 rounded px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${getStatusTextClass(
                            lead.status
                          )}`}
                        >
                          {LEAD_STATUSES.map((st) => (
                            <option
                              key={st}
                              value={st}
                              className="text-slate-900 dark:text-slate-100 bg-white dark:bg-[#131C31] font-normal"
                            >
                              {st}
                            </option>
                          ))}
                        </select>
                        {lead.status === '8 - Closed Won' && (
                          <button
                            type="button"
                            onClick={() => onPromoteToDelivery(lead)}
                            className="block mt-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap"
                          >
                            + Add to Client Delivery
                          </button>
                        )}
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="text-xs font-mono tabular-nums text-slate-700 dark:text-slate-300">
                          {lead.followUpCount} sent
                        </div>
                        <div
                          className={`text-xs font-mono tabular-nums mt-0.5 ${
                            isOverdue
                              ? 'text-rose-600 dark:text-rose-400 font-medium'
                              : isDueToday
                              ? 'text-amber-600 dark:text-amber-400 font-medium'
                              : 'text-slate-400 dark:text-slate-500'
                          }`}
                        >
                          {lead.nextActionDate
                            ? `${isOverdue ? 'Overdue · ' : isDueToday ? 'Today · ' : ''}${
                                lead.nextActionDate
                              }`
                            : 'Not scheduled'}
                        </div>
                      </td>

                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onOpenPitchKit(lead.leadId)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-indigo-700 dark:text-indigo-200 bg-indigo-50 dark:bg-indigo-950/80 border border-indigo-200 dark:border-indigo-700/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/80 rounded transition-colors whitespace-nowrap shrink-0"
                          >
                            <Sparkles className="w-3 h-3" />
                            Pitch Kit
                          </button>
                          <button
                            type="button"
                            onClick={() => onOpenModalForEdit(lead)}
                            className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors"
                            aria-label={`Edit ${lead.academyName}`}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteLead(lead.leadId)}
                            className="p-1.5 text-slate-400 dark:text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/60 rounded transition-colors"
                            aria-label={`Delete ${lead.academyName}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
