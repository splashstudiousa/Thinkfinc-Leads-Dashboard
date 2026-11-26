import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  ImageOff,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Send,
} from 'lucide-react';
import { THINKIFIC_AUDIT_CHECKLIST, THINKIFIC_BENCHMARK_METRICS } from '../data/starterData';
import { AuditCheckStatus, HeroThemeId, Lead, PitchKitState } from '../types';
import {
  buildAuditMarkdown,
  buildFigmaCopySpec,
  buildLoomScript,
  buildOutreachTemplates,
} from '../utils/pitchGenerators';
import { addDaysIso } from '../utils/storage';
import { triggerFileDownload } from '../utils/csv';

interface PitchStudioViewProps {
  leads: Lead[];
  selectedLeadId: string;
  onSelectLeadId: (leadId: string) => void;
  pitchKits: Record<string, PitchKitState>;
  onUpdatePitchKit: (leadId: string, nextKit: PitchKitState) => void;
  getKitForLead: (lead: Lead) => PitchKitState;
  onUpdateLead: (lead: Lead) => void;
  portfolioUrl: string;
  onChangePortfolioUrl: (url: string) => void;
}

type StudioSubTab = 'audit' | 'hero' | 'loom' | 'outreach';

const HERO_THEMES: Record<
  HeroThemeId,
  {
    name: string;
    bg: string;
    surface: string;
    border: string;
    text: string;
    muted: string;
    accentBtn: string;
    secondaryBtn: string;
    cardBg: string;
  }
> = {
  'clinical-slate': {
    name: 'Clinical Slate',
    bg: 'bg-slate-50',
    surface: 'bg-white',
    border: 'border-slate-200',
    text: 'text-slate-900',
    muted: 'text-slate-600',
    accentBtn: 'bg-indigo-600 text-white hover:bg-indigo-700',
    secondaryBtn: 'text-slate-800 hover:text-indigo-700',
    cardBg: 'bg-slate-900 text-white',
  },
  'editorial-ivory': {
    name: 'Editorial Ivory',
    bg: 'bg-stone-50',
    surface: 'bg-white',
    border: 'border-stone-200',
    text: 'text-stone-900',
    muted: 'text-stone-600',
    accentBtn: 'bg-stone-900 text-white hover:bg-stone-800',
    secondaryBtn: 'text-stone-800 hover:text-stone-950',
    cardBg: 'bg-stone-900 text-stone-50',
  },
  'executive-navy': {
    name: 'Executive Navy',
    bg: 'bg-slate-950',
    surface: 'bg-slate-900',
    border: 'border-slate-800',
    text: 'text-white',
    muted: 'text-slate-300',
    accentBtn: 'bg-indigo-600 text-white hover:bg-indigo-500',
    secondaryBtn: 'text-slate-200 hover:text-white',
    cardBg: 'bg-slate-900 text-white border border-slate-700',
  },
  'obsidian-gold': {
    name: 'Obsidian Amber',
    bg: 'bg-neutral-950',
    surface: 'bg-neutral-900',
    border: 'border-neutral-800',
    text: 'text-neutral-50',
    muted: 'text-neutral-300',
    accentBtn: 'bg-amber-600 text-white hover:bg-amber-500',
    secondaryBtn: 'text-neutral-200 hover:text-white',
    cardBg: 'bg-neutral-900 text-neutral-50 border border-neutral-700',
  },
};

export const PitchStudioView: React.FC<PitchStudioViewProps> = ({
  leads,
  selectedLeadId,
  onSelectLeadId,
  onUpdatePitchKit,
  getKitForLead,
  onUpdateLead,
  portfolioUrl,
  onChangePortfolioUrl,
}) => {
  const [subTab, setSubTab] = useState<StudioSubTab>('audit');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // 90-second Loom Teleprompter timer state
  const [loomSeconds, setLoomSeconds] = useState(0);
  const [loomRunning, setLoomRunning] = useState(false);

  const selectedLead = useMemo(
    () => leads.find((l) => l.leadId === selectedLeadId) ?? leads[0] ?? null,
    [leads, selectedLeadId]
  );

  useEffect(() => {
    if (!loomRunning) return;
    const timer = window.setInterval(() => {
      setLoomSeconds((prev) => {
        if (prev >= 90) {
          setLoomRunning(false);
          return 90;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [loomRunning]);

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  if (!selectedLead) {
    return (
      <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700/80 rounded-lg p-12 text-center">
        <p className="text-sm font-medium text-slate-900 dark:text-white">
          No leads available in pipeline.
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Add or import a Thinkific lead in the Leads Pipeline tab to generate an Audit and Pitch Kit.
        </p>
      </div>
    );
  }

  const kit = getKitForLead(selectedLead);
  const defaultTierComparison = `Self-Paced Track ($${selectedLead.coursePrice.toLocaleString()}): Full On-Demand Modules + Certificate · VIP Cohort (+40%): Everything Included + Live Implementation Review & Direct Feedback`;
  const effectiveTierComparison = kit.hero.tierComparison ?? defaultTierComparison;

  const kitWithTier: PitchKitState = {
    ...kit,
    hero: {
      ...kit.hero,
      tierComparison: effectiveTierComparison,
    },
  };

  const auditMd = buildAuditMarkdown(selectedLead, kitWithTier);
  const figmaSpec = buildFigmaCopySpec(selectedLead, kitWithTier);
  const loomScript = buildLoomScript(selectedLead, kitWithTier);
  const outreach = buildOutreachTemplates(selectedLead, kitWithTier, portfolioUrl);
  const theme = HERO_THEMES[kit.hero.theme] || HERO_THEMES['clinical-slate'];

  const safeSlug = selectedLead.academyName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  const roiMultiplier =
    selectedLead.coursePrice > 0 ? (selectedLead.coursePrice / 750).toFixed(1) : '1.0';

  const todayIso = new Date().toISOString().slice(0, 10);

  const updateHeroField = <K extends keyof PitchKitState['hero']>(
    field: K,
    value: PitchKitState['hero'][K]
  ) => {
    onUpdatePitchKit(selectedLead.leadId, {
      ...kit,
      hero: {
        ...kit.hero,
        [field]: value,
      },
    });
  };

  const logOutreachAction = (step: 'day1' | 'day3' | 'day7' | 'day14') => {
    if (step === 'day1') {
      onUpdateLead({
        ...selectedLead,
        status: '3 - Pitched (Day 1)',
        firstSentDate: selectedLead.firstSentDate || todayIso,
        nextActionDate: addDaysIso(todayIso, 3),
      });
    } else if (step === 'day3') {
      onUpdateLead({
        ...selectedLead,
        status: '4 - Follow-Up Sent',
        followUpCount: Math.max(selectedLead.followUpCount + 1, 1),
        nextActionDate: addDaysIso(todayIso, 4),
      });
    } else if (step === 'day7') {
      onUpdateLead({
        ...selectedLead,
        status: '4 - Follow-Up Sent',
        followUpCount: Math.max(selectedLead.followUpCount + 1, 2),
        nextActionDate: addDaysIso(todayIso, 7),
      });
    } else {
      onUpdateLead({
        ...selectedLead,
        status: '4 - Follow-Up Sent',
        followUpCount: Math.max(selectedLead.followUpCount + 1, 3),
        nextActionDate: '',
      });
    }
  };

  const loomPhase =
    loomSeconds < 15
      ? 'Act 1 · Hook (0:00–0:15)'
      : loomSeconds < 55
      ? 'Act 2 · Before vs. After (0:15–0:55)'
      : 'Act 3 · ROI Close (0:55–1:30)';

  const allHeroCopyText = [
    `Eyebrow: ${kit.hero.eyebrow}`,
    `Headline: ${kit.hero.headline}`,
    `Subheadline: ${kit.hero.subheadline}`,
    `Primary CTA: ${kit.hero.primaryCta}`,
    `Tier Comparison: ${effectiveTierComparison}`,
  ].join('\n\n');

  const flawSnippet = selectedLead.mainDesignFlaw
    ? selectedLead.mainDesignFlaw.split(';')[0].slice(0, 48)
    : 'Thinkific Default · Buried CTA';

  return (
    <div className="space-y-6">
      {/* Top Lead Selector & Quick Asset Links */}
      <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700/80 rounded-lg p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1 min-w-0">
            <div className="min-w-[260px] flex-1 max-w-md">
              <label
                htmlFor="pitch-lead-select"
                className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1"
              >
                Active Prospect (03_Prospect-Audits-And-Mockups)
              </label>
              <select
                id="pitch-lead-select"
                value={selectedLead.leadId}
                onChange={(e) => {
                  onSelectLeadId(e.target.value);
                  setLoomRunning(false);
                  setLoomSeconds(0);
                }}
                className="w-full px-3 py-2 text-sm font-medium text-slate-900 dark:text-slate-100 bg-white dark:bg-[#131C31] border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {leads.map((lead) => (
                  <option key={lead.leadId} value={lead.leadId}>
                    {lead.leadId} · {lead.academyName} (${lead.coursePrice.toLocaleString()})
                  </option>
                ))}
              </select>
            </div>

            <div className="text-xs text-slate-600 dark:text-slate-400 space-y-0.5">
              <div>
                <span className="font-medium text-slate-900 dark:text-white">
                  {selectedLead.founderName || 'Founder TBD'}
                </span>
                <span aria-hidden="true"> · </span>
                <span className="font-mono text-slate-700 dark:text-slate-300">
                  {selectedLead.email || 'No email logged'}
                </span>
              </div>
              <div>
                <span className="text-indigo-600 dark:text-indigo-300 font-medium">
                  {selectedLead.status}
                </span>
                <span aria-hidden="true"> · </span>
                <span className="font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                  ${selectedLead.coursePrice.toLocaleString()} course ({roiMultiplier}× ROI on $750 redesign)
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {selectedLead.mainSiteUrl && selectedLead.mainSiteUrl.startsWith('http') && (
              <a
                href={selectedLead.mainSiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#131C31] border border-slate-300 dark:border-slate-700 rounded-md hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                Main Site
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
            <a
              href={
                selectedLead.thinkificUrl.startsWith('http')
                  ? selectedLead.thinkificUrl
                  : `https://www.google.com/search?q=${encodeURIComponent(
                      selectedLead.thinkificUrl.replace(/^Search:\s*/i, '')
                    )}`
              }
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-sky-300 bg-white dark:bg-[#131C31] border border-slate-300 dark:border-slate-700 rounded-md hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              Open Thinkific Page
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Sub-tab Segmented Bar */}
        <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-700/80 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-[#131C31] border border-slate-200 dark:border-slate-700 rounded-lg">
            {(
              [
                ['audit', '01. Conversion Audit'],
                ['hero', '02. Hero Mockup & Figma Copy'],
                ['loom', '03. 90-Sec Loom Script'],
                ['outreach', '04. Cold Email & Follow-Ups'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setSubTab(id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  subTab === id
                    ? 'bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="url"
              value={selectedLead.figmaLink}
              onChange={(e) => onUpdateLead({ ...selectedLead, figmaLink: e.target.value })}
              placeholder="Paste Figma mockup URL..."
              aria-label="Figma link"
              className="w-44 px-2.5 py-1.5 text-xs font-mono bg-white dark:bg-[#131C31] border border-slate-300 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <input
              type="url"
              value={selectedLead.loomLink}
              onChange={(e) => onUpdateLead({ ...selectedLead, loomLink: e.target.value })}
              placeholder="Paste Loom video URL..."
              aria-label="Loom link"
              className="w-44 px-2.5 py-1.5 text-xs font-mono bg-white dark:bg-[#131C31] border border-slate-300 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>
      </div>

      {/* SUB-TAB 1: CONVERSION AUDIT + VISUAL REDESIGN COMPARISON */}
      {subTab === 'audit' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700/80 rounded-lg p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                    Live Page Conversion Leaks
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Verify these findings on their Thinkific page before recording your 90-second Loom.
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs font-mono tabular-nums text-rose-600 dark:text-rose-400 mr-1">
                    {kit.auditItems.filter((a) => a.checked).length}/{kit.auditItems.length} active
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy('audit-md', auditMd)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#131C31] border border-slate-300 dark:border-slate-700 rounded-md hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
                  >
                    {copiedKey === 'audit-md' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    {copiedKey === 'audit-md' ? 'Copied' : 'Copy Audit'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      triggerFileDownload(`${safeSlug}_Audit-Report.md`, auditMd, 'text/markdown')
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-500 whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download .md
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {kit.auditItems.map((item) => (
                  <label
                    key={item.id}
                    className="flex items-start gap-3 p-4 bg-slate-50/70 dark:bg-[#131C31] border border-slate-200 dark:border-slate-700/80 rounded-lg cursor-pointer hover:border-slate-300 dark:hover:border-slate-600 transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={item.checked}
                      onChange={(e) => {
                        onUpdatePitchKit(selectedLead.leadId, {
                          ...kit,
                          auditItems: kit.auditItems.map((a) =>
                            a.id === item.id ? { ...a, checked: e.target.checked } : a
                          ),
                        });
                      }}
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 dark:border-slate-600 text-indigo-600 focus:ring-indigo-500 bg-white dark:bg-slate-800"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium text-slate-900 dark:text-white">
                          {item.label}
                        </span>
                        <span
                          className={`text-xs font-medium whitespace-nowrap ${
                            item.severity === 'High'
                              ? 'text-rose-700 dark:text-rose-400'
                              : 'text-amber-700 dark:text-amber-400'
                          }`}
                        >
                          {item.severity} Impact
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                        {item.detail}
                      </p>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Side-by-Side Visual Redesign Comparison (Before Wireframe vs Figma Hero Mockup) */}
            <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700/80 rounded-lg p-6 space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                    Visual Redesign Comparison
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Before vs. Figma Hero frame blueprint for your 0:25 Loom reveal
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSubTab('hero')}
                  className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap"
                >
                  Open Live Hero Editor →
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch">
                {/* Before Wireframe */}
                <div className="bg-slate-50 dark:bg-[#131C31] border border-slate-200 dark:border-slate-700 rounded-md p-3.5 flex flex-col gap-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-rose-600 dark:text-rose-400 uppercase tracking-wider">
                      Before Screenshot
                    </span>
                    <ImageOff className="w-3.5 h-3.5 text-slate-400" />
                  </div>
                  <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 rounded p-3 flex flex-col justify-between min-h-[168px] gap-2.5">
                    <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700/80 pb-2">
                      <div className="w-16 h-2 rounded bg-slate-300 dark:bg-slate-700" />
                      <div className="flex gap-1.5">
                        <div className="w-7 h-2 rounded bg-slate-200 dark:bg-slate-700" />
                        <div className="w-7 h-2 rounded bg-slate-200 dark:bg-slate-700" />
                      </div>
                    </div>
                    <div className="space-y-1.5 my-auto">
                      <div className="w-4/5 h-2.5 rounded bg-slate-400 dark:bg-slate-600" />
                      <div className="w-full h-2 rounded bg-slate-200 dark:bg-slate-800" />
                      <div className="w-2/3 h-2 rounded bg-slate-200 dark:bg-slate-800" />
                      <div className="mt-2 px-2 py-1 rounded bg-rose-50 dark:bg-rose-950/70 border border-rose-200 dark:border-rose-900/80 text-rose-700 dark:text-rose-300 text-[11px] font-medium truncate">
                        {flawSnippet}
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-700/80 text-[11px]">
                      <span className="text-slate-500 dark:text-slate-400">Thinkific Default</span>
                      <span className="text-rose-600 dark:text-rose-400 font-medium">
                        Buried CTA
                      </span>
                    </div>
                  </div>
                </div>

                {/* After Figma Hero Summary */}
                <div className="bg-slate-50 dark:bg-[#131C31] border border-indigo-500/70 rounded-md p-3.5 flex flex-col gap-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                      Figma Hero Mockup
                    </span>
                    <Layers className="w-3.5 h-3.5 text-sky-500" />
                  </div>
                  <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 rounded p-3 flex flex-col justify-between min-h-[168px] gap-2.5">
                    <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700/80 pb-2 text-[11px] font-mono">
                      <span className="text-sky-600 dark:text-sky-400 truncate max-w-[130px]">
                        {selectedLead.niche || 'Flagship Track'}
                      </span>
                      <span className="text-emerald-600 dark:text-emerald-400 font-semibold tabular-nums">
                        ${selectedLead.coursePrice.toLocaleString()}
                      </span>
                    </div>
                    <div className="space-y-1.5 my-auto">
                      <div className="text-xs font-semibold text-slate-900 dark:text-white line-clamp-2 leading-snug">
                        {kit.hero.headline}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        <span className="px-2 py-1 rounded bg-indigo-600 text-white text-[11px] font-medium truncate max-w-[140px]">
                          {kit.hero.primaryCta}
                        </span>
                        <span className="px-2 py-1 rounded bg-slate-100 dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-[11px]">
                          Compare Tiers
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-700/80 text-[11px]">
                      <span className="text-indigo-600 dark:text-indigo-300 font-medium">
                        {HERO_THEMES[kit.hero.theme]?.name || 'Custom Frame'}
                      </span>
                      <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                        Trust Bar + CTA
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700/80 rounded-lg p-6 space-y-5">
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                Outreach Positioning &amp; ROI
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Customize your pitch angle so your Loom feels tailored rather than generic.
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Strategic Pitch Angle
              </label>
              <textarea
                rows={4}
                value={kit.pitchAngle}
                onChange={(e) =>
                  onUpdatePitchKit(selectedLead.leadId, {
                    ...kit,
                    pitchAngle: e.target.value,
                  })
                }
                className="w-full px-3 py-2 text-sm text-slate-800 dark:text-slate-100 bg-white dark:bg-[#131C31] border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-700/80 space-y-2.5">
              <div className="text-xs font-medium text-slate-700 dark:text-slate-300">
                ROI Close Anchor
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="p-3 bg-slate-50 dark:bg-[#131C31] border border-slate-200 dark:border-slate-700 rounded-md">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Their Course Tuition
                  </div>
                  <div className="mt-0.5 text-lg font-semibold font-mono tabular-nums text-slate-900 dark:text-white">
                    ${selectedLead.coursePrice.toLocaleString()}
                  </div>
                </div>
                <div className="p-3 bg-slate-50 dark:bg-[#131C31] border border-slate-200 dark:border-slate-700 rounded-md">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Starter Redesign Fee
                  </div>
                  <div className="mt-0.5 text-lg font-semibold font-mono tabular-nums text-indigo-600 dark:text-indigo-400">
                    $750 – $1,000
                  </div>
                </div>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                1 additional student covers a $750 page redesign{' '}
                <span className="font-mono font-medium text-emerald-600 dark:text-emerald-400">
                  {roiMultiplier}×
                </span>{' '}
                over.
              </p>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-700/80 space-y-2">
              <div className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Before vs. After Upgrade KPIs
              </div>
              <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                {THINKIFIC_BENCHMARK_METRICS.funnel.map((m) => (
                  <li key={m} className="leading-relaxed">
                    • {m}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Full-width Repeatable 4-Pillar Thinkific UX & Funnel Checklist */}
          <div className="lg:col-span-12 bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700/80 rounded-lg p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                  Repeatable Thinkific Course Audit Checklist (375px Mobile + Desktop)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Flag issues while inspecting their live page—items marked &ldquo;Needs Fix&rdquo; are automatically exported into Audit-Report.md.
                </p>
              </div>
              <div className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300 shrink-0">
                {
                  THINKIFIC_AUDIT_CHECKLIST.filter(
                    (c) => kit.checklistStatus?.[c.id] === 'issue'
                  ).length
                }{' '}
                issues flagged ·{' '}
                {
                  THINKIFIC_AUDIT_CHECKLIST.filter(
                    (c) => kit.checklistStatus?.[c.id] === 'pass'
                  ).length
                }{' '}
                passing
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {THINKIFIC_AUDIT_CHECKLIST.map((check) => {
                const current: AuditCheckStatus =
                  kit.checklistStatus?.[check.id] ?? 'untested';
                const setCheckStatus = (status: AuditCheckStatus) => {
                  onUpdatePitchKit(selectedLead.leadId, {
                    ...kit,
                    checklistStatus: {
                      ...(kit.checklistStatus ?? {}),
                      [check.id]: status,
                    },
                  });
                };

                return (
                  <div
                    key={check.id}
                    className="p-4 bg-slate-50/70 dark:bg-[#131C31] border border-slate-200 dark:border-slate-700/80 rounded-lg flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        {check.pillarLabel}
                      </div>
                      <div className="text-sm font-medium text-slate-900 dark:text-white mt-0.5">
                        {check.title}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                        {check.criteria}
                      </p>
                    </div>

                    <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 rounded-md self-start">
                      {(
                        [
                          ['untested', 'Untested'],
                          ['issue', 'Needs Fix'],
                          ['pass', 'Pass'],
                        ] as const
                      ).map(([val, lbl]) => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setCheckStatus(val)}
                          className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                            current === val
                              ? val === 'issue'
                                ? 'bg-rose-600 text-white'
                                : val === 'pass'
                                ? 'bg-emerald-600 text-white'
                                : 'bg-white dark:bg-[#1E293B] text-slate-900 dark:text-white shadow-sm'
                              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          {lbl}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: HERO REDESIGN MOCKUP & FIGMA COPY */}
      {subTab === 'hero' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left Editor Controls with Per-Field Copy Text + Copy All */}
          <div className="xl:col-span-4 bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700/80 rounded-lg p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Rewritten Hero Copy
              </h3>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleCopy('hero-all', allHeroCopyText)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#131C31] border border-slate-300 dark:border-slate-700 rounded hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
                >
                  {copiedKey === 'hero-all' ? (
                    <Check className="w-3 h-3 text-emerald-500" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                  {copiedKey === 'hero-all' ? 'Copied All' : 'Copy All'}
                </button>
                <button
                  type="button"
                  onClick={() => handleCopy('figma-spec', figmaSpec)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#131C31] border border-slate-300 dark:border-slate-700 rounded hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
                >
                  {copiedKey === 'figma-spec' ? (
                    <Check className="w-3 h-3 text-emerald-500" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                  Figma Spec
                </button>
                <button
                  type="button"
                  onClick={() =>
                    triggerFileDownload(`${safeSlug}_Hero-Copy-Spec.md`, figmaSpec, 'text/markdown')
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-white bg-indigo-600 rounded hover:bg-indigo-500 whitespace-nowrap"
                >
                  <Download className="w-3 h-3" />
                  .md
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Mockup Theme
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {(Object.keys(HERO_THEMES) as HeroThemeId[]).map((tid) => (
                  <button
                    key={tid}
                    type="button"
                    onClick={() => updateHeroField('theme', tid)}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded border text-left transition-colors ${
                      kit.hero.theme === tid
                        ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-200'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131C31] text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    {HERO_THEMES[tid].name}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Eyebrow Kicker
                </label>
                <button
                  type="button"
                  onClick={() => handleCopy('field-eyebrow', kit.hero.eyebrow)}
                  className="text-[11px] font-medium text-indigo-600 dark:text-indigo-300 hover:underline"
                >
                  {copiedKey === 'field-eyebrow' ? 'Copied' : 'Copy Text'}
                </button>
              </div>
              <input
                type="text"
                value={kit.hero.eyebrow}
                onChange={(e) => updateHeroField('eyebrow', e.target.value)}
                className="w-full px-3 py-1.5 text-xs bg-white dark:bg-[#131C31] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  H1 Headline
                </label>
                <button
                  type="button"
                  onClick={() => handleCopy('field-headline', kit.hero.headline)}
                  className="text-[11px] font-medium text-indigo-600 dark:text-indigo-300 hover:underline"
                >
                  {copiedKey === 'field-headline' ? 'Copied' : 'Copy Text'}
                </button>
              </div>
              <textarea
                rows={2}
                value={kit.hero.headline}
                onChange={(e) => updateHeroField('headline', e.target.value)}
                className="w-full px-3 py-1.5 text-xs bg-white dark:bg-[#131C31] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Subheadline
                </label>
                <button
                  type="button"
                  onClick={() => handleCopy('field-subheadline', kit.hero.subheadline)}
                  className="text-[11px] font-medium text-indigo-600 dark:text-indigo-300 hover:underline"
                >
                  {copiedKey === 'field-subheadline' ? 'Copied' : 'Copy Text'}
                </button>
              </div>
              <textarea
                rows={2}
                value={kit.hero.subheadline}
                onChange={(e) => updateHeroField('subheadline', e.target.value)}
                className="w-full px-3 py-1.5 text-xs bg-white dark:bg-[#131C31] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    Primary CTA
                  </label>
                  <button
                    type="button"
                    onClick={() => handleCopy('field-cta', kit.hero.primaryCta)}
                    className="text-[11px] font-medium text-indigo-600 dark:text-indigo-300 hover:underline"
                  >
                    {copiedKey === 'field-cta' ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <input
                  type="text"
                  value={kit.hero.primaryCta}
                  onChange={(e) => updateHeroField('primaryCta', e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-[#131C31] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Course Card Label
                </label>
                <input
                  type="text"
                  value={kit.hero.courseLabel}
                  onChange={(e) => updateHeroField('courseLabel', e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-[#131C31] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Tier Comparison
                </label>
                <button
                  type="button"
                  onClick={() => handleCopy('field-tiers', effectiveTierComparison)}
                  className="text-[11px] font-medium text-indigo-600 dark:text-indigo-300 hover:underline"
                >
                  {copiedKey === 'field-tiers' ? 'Copied' : 'Copy Text'}
                </button>
              </div>
              <textarea
                rows={3}
                value={effectiveTierComparison}
                onChange={(e) => updateHeroField('tierComparison', e.target.value)}
                className="w-full px-3 py-1.5 text-xs bg-white dark:bg-[#131C31] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Trust Proof Line
              </label>
              <input
                type="text"
                value={kit.hero.proofLine}
                onChange={(e) => updateHeroField('proofLine', e.target.value)}
                className="w-full px-3 py-1.5 text-xs bg-white dark:bg-[#131C31] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Right Live 1-Screen Hero Mockup Canvas (Screenshot-Ready for Loom) */}
          <div className="xl:col-span-8 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1">
              <span>Live 1-Screen Redesign Preview (Ready for Loom Walkthrough / Figma Reference)</span>
              <span className="font-mono">16:10 Desktop Viewport</span>
            </div>

            <div
              className={`rounded-lg border overflow-hidden shadow-sm ${theme.bg} ${theme.border} ${theme.text}`}
            >
              {/* Simulated Clean 3-Zone Header inside Mockup */}
              <div
                className={`flex items-center justify-between gap-6 px-8 py-4 border-b ${theme.border} ${theme.surface}`}
              >
                <span className="text-sm font-bold tracking-tight whitespace-nowrap truncate max-w-[220px]">
                  {selectedLead.academyName}
                </span>
                <div className={`hidden sm:flex items-center gap-6 text-xs font-medium ${theme.muted}`}>
                  <span>Curriculum</span>
                  <span>Outcomes</span>
                  <span>Reviews</span>
                  <span>FAQ</span>
                </div>
                <span
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 ${theme.accentBtn}`}
                >
                  Enroll Now
                </span>
              </div>

              {/* Hero Split Content */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 p-8 md:p-10 items-stretch">
                <div className="md:col-span-7 flex flex-col justify-center space-y-5">
                  <div className={`text-xs font-medium tracking-wide ${theme.muted}`}>
                    {kit.hero.eyebrow}
                  </div>
                  <h2
                    className="text-2xl sm:text-3xl font-bold leading-tight tracking-tight"
                    style={{ textWrap: 'balance' }}
                  >
                    {kit.hero.headline}
                  </h2>
                  <p className={`text-sm leading-relaxed ${theme.muted}`}>{kit.hero.subheadline}</p>

                  <ul className="space-y-2 pt-1">
                    {[kit.hero.bulletOne, kit.hero.bulletTwo, kit.hero.bulletThree].map(
                      (b, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 text-xs leading-relaxed">
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                          <span>{b}</span>
                        </li>
                      )
                    )}
                  </ul>

                  <div className="flex flex-wrap items-center gap-4 pt-2">
                    <span
                      className={`inline-flex items-center gap-2 px-5 py-3 text-xs font-semibold rounded-md whitespace-nowrap ${theme.accentBtn}`}
                    >
                      {kit.hero.primaryCta}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                    <span className={`text-xs font-medium underline underline-offset-4 ${theme.secondaryBtn}`}>
                      {kit.hero.secondaryCta}
                    </span>
                  </div>

                  <div className={`pt-4 border-t ${theme.border} text-[11px] ${theme.muted}`}>
                    {kit.hero.proofLine}
                  </div>
                </div>

                <div className="md:col-span-5 flex flex-col">
                  <div
                    className={`flex-1 rounded-lg p-6 flex flex-col justify-between ${theme.cardBg}`}
                  >
                    <div className="space-y-3">
                      <div className="text-[11px] uppercase tracking-wider opacity-70">
                        Flagship Enrollment
                      </div>
                      <div className="text-lg font-semibold leading-snug">
                        {kit.hero.courseLabel}
                      </div>
                      <div className="text-xs opacity-75">
                        Led by {selectedLead.founderName || 'Lead Instructor'}
                      </div>
                    </div>

                    <div className="my-5 py-4 border-y border-white/15 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="opacity-75">Full Program Access</span>
                        <span className="font-mono">Included</span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="opacity-75">Templates &amp; SOPs</span>
                        <span className="font-mono">Included</span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="opacity-75">Certificate</span>
                        <span className="font-mono">Verified</span>
                      </div>
                      {effectiveTierComparison && (
                        <div className="pt-2 mt-2 border-t border-white/10 text-[11px] opacity-80 leading-relaxed">
                          {effectiveTierComparison}
                        </div>
                      )}
                    </div>

                    <div className="flex items-baseline justify-between">
                      <div>
                        <div className="text-[11px] opacity-70">One-Time Tuition</div>
                        <div className="text-2xl font-bold font-mono tabular-nums">
                          ${selectedLead.coursePrice.toLocaleString()}
                        </div>
                      </div>
                      <span className="text-xs font-medium opacity-85">Instant Access</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: 90-SECOND LOOM TELEPROMPTER */}
      {subTab === 'loom' && (
        <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700/80 rounded-lg p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-700/80">
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                90-Second Loom Walkthrough Script
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Start recording with their live Thinkific page open, then switch to your Hero Mockup at 0:25.
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <div className="text-right mr-2">
                <div className="text-lg font-semibold font-mono tabular-nums text-slate-900 dark:text-white">
                  0:{String(Math.floor(loomSeconds / 60)).padStart(1, '0')}
                  {String(loomSeconds % 60).padStart(2, '0')} / 1:30
                </div>
                <div className="text-[11px] text-indigo-600 dark:text-indigo-300 font-medium">
                  {loomPhase}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setLoomRunning((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-500 whitespace-nowrap"
              >
                {loomRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {loomRunning ? 'Pause' : 'Start 90s Timer'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setLoomRunning(false);
                  setLoomSeconds(0);
                }}
                className="p-2 text-slate-600 dark:text-slate-300 bg-white dark:bg-[#131C31] border border-slate-300 dark:border-slate-700 rounded-md hover:bg-slate-50 dark:hover:bg-slate-800"
                aria-label="Reset Loom timer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div
              className={`p-5 rounded-lg border transition-colors ${
                loomRunning && loomSeconds < 15
                  ? 'border-indigo-500 bg-indigo-50/40 dark:bg-indigo-950/40'
                  : 'border-slate-200 dark:border-slate-700/80 bg-slate-50/50 dark:bg-[#131C31]'
              }`}
            >
              <div className="text-xs font-mono font-medium text-slate-500 dark:text-slate-400">
                0:00 – 0:15 · Hook
              </div>
              <p className="mt-3 text-sm text-slate-900 dark:text-slate-100 leading-relaxed">
                {loomScript.hook}
              </p>
            </div>

            <div
              className={`p-5 rounded-lg border transition-colors ${
                loomRunning && loomSeconds >= 15 && loomSeconds < 55
                  ? 'border-indigo-500 bg-indigo-50/40 dark:bg-indigo-950/40'
                  : 'border-slate-200 dark:border-slate-700/80 bg-slate-50/50 dark:bg-[#131C31]'
              }`}
            >
              <div className="text-xs font-mono font-medium text-slate-500 dark:text-slate-400">
                0:15 – 0:55 · Before vs. After
              </div>
              <p className="mt-3 text-sm text-slate-900 dark:text-slate-100 leading-relaxed">
                {loomScript.walkthrough}
              </p>
            </div>

            <div
              className={`p-5 rounded-lg border transition-colors ${
                loomRunning && loomSeconds >= 55
                  ? 'border-indigo-500 bg-indigo-50/40 dark:bg-indigo-950/40'
                  : 'border-slate-200 dark:border-slate-700/80 bg-slate-50/50 dark:bg-[#131C31]'
              }`}
            >
              <div className="text-xs font-mono font-medium text-slate-500 dark:text-slate-400">
                0:55 – 1:30 · ROI Close
              </div>
              <p className="mt-3 text-sm text-slate-900 dark:text-slate-100 leading-relaxed">
                {loomScript.close}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() =>
                handleCopy(
                  'loom-all',
                  `90-SECOND LOOM SCRIPT — ${selectedLead.academyName}\n\n[0:00–0:15 HOOK]\n${loomScript.hook}\n\n[0:15–0:55 BEFORE VS. AFTER WALKTHROUGH]\n${loomScript.walkthrough}\n\n[0:55–1:30 ROI CLOSE]\n${loomScript.close}`
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#131C31] border border-slate-300 dark:border-slate-700 rounded-md hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              {copiedKey === 'loom-all' ? (
                <Check className="w-3.5 h-3.5 text-emerald-500" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              {copiedKey === 'loom-all' ? 'Copied Script' : 'Copy Full Script'}
            </button>
            <button
              type="button"
              onClick={() =>
                triggerFileDownload(
                  `${safeSlug}_Loom-Script.txt`,
                  `90-SECOND LOOM SCRIPT — ${selectedLead.academyName}\nTarget Contact: ${selectedLead.founderName} (${selectedLead.email})\nCourse Price: $${selectedLead.coursePrice.toLocaleString()}\n\n[0:00–0:15 HOOK — Show their live Thinkific page on screen]\n${loomScript.hook}\n\n[0:15–0:55 BEFORE VS. AFTER — Switch tab to your Hero Redesign Mockup at 0:25]\n${loomScript.walkthrough}\n\n[0:55–1:30 ROI CLOSE — End on the redesigned Hero CTA]\n${loomScript.close}\n`,
                  'text/plain;charset=utf-8'
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-500"
            >
              <Download className="w-3.5 h-3.5" />
              Download Loom-Script.txt
            </button>
          </div>
        </div>
      )}

      {/* SUB-TAB 4: COLD EMAIL & DAY 3 / DAY 7 / DAY 14 FOLLOW-UPS */}
      {subTab === 'outreach' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Day 1 Email + DM */}
          <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700/80 rounded-lg p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Day 1 · Primary Cold Email + Loom
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Send during 6:00 PM – 9:30 PM PKT (8:00 AM – 11:30 AM EST).
                </p>
              </div>
              <button
                type="button"
                onClick={() => logOutreachAction('day1')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-500 whitespace-nowrap shrink-0"
              >
                <Send className="w-3 h-3" />
                Log Day 1 Sent (+3d)
              </button>
            </div>

            <div className="p-3 bg-slate-50 dark:bg-[#131C31] border border-slate-200 dark:border-slate-700 rounded-md flex items-center justify-between gap-2">
              <div className="text-xs text-slate-800 dark:text-slate-100 truncate">
                <span className="font-medium text-slate-500 dark:text-slate-400">Subject: </span>
                {outreach.day1EmailSubject}
              </div>
              <button
                type="button"
                onClick={() => handleCopy('subj', outreach.day1EmailSubject)}
                className="text-xs font-medium text-indigo-600 dark:text-indigo-300 hover:underline shrink-0"
              >
                {copiedKey === 'subj' ? 'Copied' : 'Copy'}
              </button>
            </div>

            <pre className="whitespace-pre-wrap font-sans text-xs text-slate-800 dark:text-slate-200 leading-relaxed p-4 bg-slate-50 dark:bg-[#131C31] border border-slate-200 dark:border-slate-700 rounded-md">
              {outreach.day1EmailBody}
            </pre>

            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() =>
                  handleCopy(
                    'day1-body',
                    `Subject: ${outreach.day1EmailSubject}\n\n${outreach.day1EmailBody}`
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#131C31] border border-slate-300 dark:border-slate-700 rounded-md hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                {copiedKey === 'day1-body' ? (
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                {copiedKey === 'day1-body' ? 'Copied Email' : 'Copy Subject + Body'}
              </button>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-700/80 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Day 1 LinkedIn / Instagram Companion DM
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy('dm', outreach.socialDm)}
                  className="text-xs font-medium text-indigo-600 dark:text-indigo-300 hover:underline"
                >
                  {copiedKey === 'dm' ? 'Copied DM' : 'Copy DM'}
                </button>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-200 p-3 bg-slate-50 dark:bg-[#131C31] border border-slate-200 dark:border-slate-700 rounded-md leading-relaxed">
                {outreach.socialDm}
              </p>
            </div>
          </div>

          {/* Day 3, Day 7, Day 14 Follow-Ups */}
          <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700/80 rounded-lg p-6 space-y-5">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Follow-Up Sequence (Day 3 · Day 7 · Day 14)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Most replies happen on Follow-Up #2 or #3. Logging marks status &amp; sets Next Action Date.
              </p>
            </div>

            {[
              {
                key: 'day3' as const,
                title: 'Day 3 · Quick Inbox Bump',
                text: outreach.day3Bump,
                btnLabel: 'Log Day 3 (+4d)',
              },
              {
                key: 'day7' as const,
                title: 'Day 7 · ROI Value Bump',
                text: outreach.day7ValueBump,
                btnLabel: 'Log Day 7 (+7d)',
              },
              {
                key: 'day14' as const,
                title: 'Day 14 · Polite Close',
                text: outreach.day14Close,
                btnLabel: 'Log Day 14 (Done)',
              },
            ].map((item) => (
              <div
                key={item.key}
                className="p-4 bg-slate-50/70 dark:bg-[#131C31] border border-slate-200 dark:border-slate-700 rounded-lg space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-900 dark:text-white">
                    {item.title}
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleCopy(item.key, item.text)}
                      className="text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                    >
                      {copiedKey === item.key ? 'Copied' : 'Copy'}
                    </button>
                    <button
                      type="button"
                      onClick={() => logOutreachAction(item.key)}
                      className="px-2.5 py-1 text-xs font-medium text-indigo-700 dark:text-indigo-200 bg-indigo-50 dark:bg-indigo-950/70 hover:bg-indigo-100 dark:hover:bg-indigo-900/80 border border-indigo-200 dark:border-indigo-700/60 rounded whitespace-nowrap"
                    >
                      {item.btnLabel}
                    </button>
                  </div>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  {item.text}
                </p>
              </div>
            ))}

            <div className="p-3.5 bg-slate-50 dark:bg-[#131C31] border border-slate-200 dark:border-slate-700 rounded-lg space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="verified-portfolio-url"
                  className="text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                >
                  Optional Live Portfolio Proof URL (Included in Day 7 Follow-Up)
                </label>
                {portfolioUrl.startsWith('http') && (
                  <a
                    href={portfolioUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:underline whitespace-nowrap"
                  >
                    Test Link
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
              <input
                id="verified-portfolio-url"
                type="url"
                value={portfolioUrl}
                onChange={(e) => onChangePortfolioUrl(e.target.value)}
                placeholder="Paste verified Vercel / Framer demo URL (leave blank until live)..."
                className="w-full px-2.5 py-1.5 text-xs font-mono bg-white dark:bg-[#0F172A] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder-slate-400 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
