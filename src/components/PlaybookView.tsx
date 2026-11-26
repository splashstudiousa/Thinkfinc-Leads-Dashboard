import React, { useState } from 'react';
import { Check, Copy, Download, ExternalLink, FileSpreadsheet, Search } from 'lucide-react';
import {
  ASCEND_CASE_STUDY,
  GOOGLE_SEARCH_DORKS,
  SALES_PAGE_BLUEPRINT_MD,
  THINKIFIC_AUDIT_CHECKLIST_MD,
  THINKIFIC_BENCHMARK_METRICS,
} from '../data/starterData';
import { triggerFileDownload } from '../utils/csv';

interface PlaybookViewProps {
  onTriggerImportCsv: () => void;
}

const GOOGLE_SERP_BOOKMARKLET = `javascript:(()=>{const H=["Lead ID","Academy Name","Niche","Course Price ($)","Thinkific URL","Main Site URL","Founder Name","Email","LinkedIn / IG","Main Design Flaw","Figma Link","Loom Link","Status","First Sent Date","Follow-Up Count","Next Action Date","Notes"];const esc=s=>'"'+String(s||"").replace(/"/g,'""')+'"';const seen=new Set();const rows=[H.map(esc).join(",")];let n=1;document.querySelectorAll("a").forEach(a=>{const h3=a.querySelector("h3");if(!h3||!a.href||!a.href.startsWith("http")||/^https?:\\/\\/([^/]*\\.)?google\\./i.test(a.href)||seen.has(a.href))return;seen.add(a.href);const box=a.closest("div.MjjYud,div.g,div[data-hveid]")||a.parentElement.parentElement;const txt=(box?box.innerText:"").replace(/\\s+/g," ");const prices=txt.match(/\\$[\\d,]+/g)||[];const emails=txt.match(/[a-zA-Z0-9._\\x25+-]+@[a-zA-Z0-9.-]+\\.[a-z]{2,}/gi)||[];const isTh=a.href.includes("thinkific.com");const r=["SERP-"+String(n++).padStart(3,"0"),h3.innerText.trim(),"",prices.slice(0,2).join(" - ").replace(/\\$/g,""),isTh?a.href:"",isTh?"":a.href,"",emails[0]||"","","","","","1 - To Audit","","0","",txt.slice(0,180)];rows.push(r.map(esc).join(","));});const b=new Blob([rows.join("\\r\\n")],{type:"text/csv"});const l=document.createElement("a");l.href=URL.createObjectURL(b);l.download="google-serp-leads.csv";l.click();alert("Exported "+(n-1)+" Google leads!");})();`;

export const PlaybookView: React.FC<PlaybookViewProps> = ({ onTriggerImportCsv }) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [customNiche, setCustomNiche] = useState('real estate');
  const [customPrice, setCustomPrice] = useState('$1,500');

  const customDork = `site:thinkific.com "${customNiche.trim() || 'certification'}" ("${
    customPrice.trim() || '$1,500'
  }" OR "$997" OR "$2,000")`;

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="space-y-6">
      {/* 6-Step Agency Pipeline */}
      <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700/80 rounded-lg p-6 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            6-Step End-to-End Agency Workflow (Lead to Paid Client)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Run every high-ticket Thinkific prospect through these six stages without skipping proof assets.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          {[
            ['01. Find Lead', 'Run Google Dorks for $750+ Thinkific academies.'],
            ['02. Qualify & Audit', 'Spot stock themes, expired timers, or brand mismatch.'],
            ['03. Mockup + Loom', 'Build 1-screen Hero redesign & record 90s walkthrough.'],
            ['04. Outreach + 3 FUs', 'Send Day 1 Email + DM, then Day 3 / Day 7 / Day 14 bumps.'],
            ['05. 15-Min Call', 'Confirm funnel goal & pitch $750–$1,000 Flagship Page.'],
            ['06. 50% Invoice & Build', 'Collect 50% deposit, build & test checkout, collect final 50%.'],
          ].map(([title, desc]) => (
            <div
              key={title}
              className="p-3.5 border border-slate-200 dark:border-slate-700/80 rounded-md bg-slate-50/70 dark:bg-[#131C31]"
            >
              <div className="text-xs font-semibold text-slate-900 dark:text-white">{title}</div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                {desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* 1-Click Google SERP -> Dashboard Bookmarklet */}
      <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700/80 rounded-lg p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              1-Click Google SERP → CSV Bookmarklet
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Run any Google Dork below, click your bookmark once, and download{' '}
              <span className="font-mono text-slate-700 dark:text-slate-200">
                google-serp-leads.csv
              </span>{' '}
              formatted 100% for Leads Pipeline import.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleCopy('bookmarklet', GOOGLE_SERP_BOOKMARKLET)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-500 whitespace-nowrap"
            >
              {copiedId === 'bookmarklet' ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              {copiedId === 'bookmarklet' ? 'Copied Bookmarklet' : 'Copy Bookmarklet URL'}
            </button>
            <button
              type="button"
              onClick={onTriggerImportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#131C31] border border-slate-300 dark:border-slate-700 rounded-md hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              Import SERP CSV
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-slate-700 dark:text-slate-300">
          <div className="p-3 bg-slate-50 dark:bg-[#131C31] border border-slate-200 dark:border-slate-700/80 rounded-md">
            <span className="font-semibold text-slate-900 dark:text-white">
              1. Show Bookmarks Bar:
            </span>{' '}
            Press <span className="font-mono text-sky-600 dark:text-sky-400">Ctrl + Shift + B</span>{' '}
            in Chrome.
          </div>
          <div className="p-3 bg-slate-50 dark:bg-[#131C31] border border-slate-200 dark:border-slate-700/80 rounded-md">
            <span className="font-semibold text-slate-900 dark:text-white">2. Add Bookmark:</span>{' '}
            Right-click the Bookmarks Bar → <span className="font-medium">Add page...</span> → Name
            it <span className="font-mono text-sky-600 dark:text-sky-400">Scrape Google → CSV</span>.
          </div>
          <div className="p-3 bg-slate-50 dark:bg-[#131C31] border border-slate-200 dark:border-slate-700/80 rounded-md">
            <span className="font-semibold text-slate-900 dark:text-white">
              3. Paste &amp; Scrape:
            </span>{' '}
            Paste the copied <span className="font-mono">javascript:...</span> code into the URL
            field, then click it on any Google Search page.
          </div>
        </div>

        <pre className="p-3 bg-slate-50 dark:bg-[#131C31] border border-slate-200 dark:border-slate-700/80 rounded-md text-[11px] font-mono text-slate-600 dark:text-slate-300 overflow-x-auto select-all">
          {GOOGLE_SERP_BOOKMARKLET}
        </pre>
      </div>

      {/* Lead Mining Google Dorks */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700/80 rounded-lg p-6 space-y-4">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              Lead Mining · Exact Google Search Dorks
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Search directly in Google to uncover fresh $750–$3,000+ Thinkific courses.
            </p>
          </div>

          {/* Custom Niche Dork Builder */}
          <div className="p-4 border border-slate-200 dark:border-slate-700/80 rounded-lg bg-slate-50/60 dark:bg-[#131C31] space-y-3">
            <div className="text-xs font-semibold text-slate-900 dark:text-white">
              Custom Niche Dork Builder
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Target Niche Keyword
                </label>
                <input
                  type="text"
                  value={customNiche}
                  onChange={(e) => setCustomNiche(e.target.value)}
                  placeholder="e.g., dental, roofing, pilates, executive"
                  className="w-full px-3 py-1.5 text-xs bg-white dark:bg-[#0F172A] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-md"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Minimum Price Keyword
                </label>
                <input
                  type="text"
                  value={customPrice}
                  onChange={(e) => setCustomPrice(e.target.value)}
                  placeholder="$1,500"
                  className="w-full px-3 py-1.5 text-xs font-mono bg-white dark:bg-[#0F172A] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-md"
                />
              </div>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1">
              <code className="text-xs font-mono text-slate-800 dark:text-sky-300 break-all">
                {customDork}
              </code>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleCopy('custom-dork', customDork)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#1E293B] border border-slate-300 dark:border-slate-700 rounded hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  {copiedId === 'custom-dork' ? (
                    <Check className="w-3 h-3 text-emerald-500" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                  Copy
                </button>
                <a
                  href={`https://www.google.com/search?q=${encodeURIComponent(customDork)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-indigo-600 rounded hover:bg-indigo-500 whitespace-nowrap"
                >
                  <Search className="w-3 h-3" />
                  Search Google
                </a>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {GOOGLE_SEARCH_DORKS.map((dork) => (
              <div
                key={dork.id}
                className="p-4 bg-slate-50/40 dark:bg-[#131C31] border border-slate-200 dark:border-slate-700/80 rounded-lg space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-medium text-slate-900 dark:text-white">
                      {dork.title}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {dork.category}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleCopy(dork.id, dork.query)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#1E293B] border border-slate-300 dark:border-slate-700 rounded hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      {copiedId === dork.id ? (
                        <Check className="w-3 h-3 text-emerald-500" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                      {copiedId === dork.id ? 'Copied' : 'Copy'}
                    </button>
                    <a
                      href={`https://www.google.com/search?q=${encodeURIComponent(dork.query)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-indigo-700 dark:text-indigo-200 bg-indigo-50 dark:bg-indigo-950/70 border border-indigo-200 dark:border-indigo-700/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/80 rounded whitespace-nowrap"
                    >
                      Open Search
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
                <pre className="p-2.5 bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 rounded text-xs font-mono text-slate-800 dark:text-slate-200 overflow-x-auto">
                  {dork.query}
                </pre>
                <p className="text-xs text-slate-600 dark:text-slate-400">{dork.whyItWorks}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Reusable Sales-Page-Copy-Blueprint.md */}
        <div className="lg:col-span-5 bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700/80 rounded-lg p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                Sales-Page-Copy-Blueprint.md
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Drop into 01_Templates-And-Blueprints/
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleCopy('blueprint', SALES_PAGE_BLUEPRINT_MD)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#131C31] border border-slate-300 dark:border-slate-700 rounded hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                {copiedId === 'blueprint' ? (
                  <Check className="w-3 h-3 text-emerald-500" />
                ) : (
                  <Copy className="w-3 h-3" />
                )}
                Copy
              </button>
              <button
                type="button"
                onClick={() =>
                  triggerFileDownload(
                    'Sales-Page-Copy-Blueprint.md',
                    SALES_PAGE_BLUEPRINT_MD,
                    'text/markdown'
                  )
                }
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-indigo-600 rounded hover:bg-indigo-500"
              >
                <Download className="w-3 h-3" />
                Download .md
              </button>
            </div>
          </div>

          <pre className="whitespace-pre-wrap font-mono text-xs text-slate-700 dark:text-slate-300 leading-relaxed p-4 bg-slate-50 dark:bg-[#131C31] border border-slate-200 dark:border-slate-700/80 rounded-md max-h-[560px] overflow-y-auto">
            {SALES_PAGE_BLUEPRINT_MD}
          </pre>
        </div>
      </div>

      {/* Case Study & Audit Standards (05_Portfolio-And-Case-Studies) */}
      <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700/80 rounded-lg p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-700/80">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              {ASCEND_CASE_STUDY.title}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {ASCEND_CASE_STUDY.subtitle}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleCopy('audit-checklist-md', THINKIFIC_AUDIT_CHECKLIST_MD)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#131C31] border border-slate-300 dark:border-slate-700 rounded hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              {copiedId === 'audit-checklist-md' ? (
                <Check className="w-3 h-3 text-emerald-500" />
              ) : (
                <Copy className="w-3 h-3" />
              )}
              {copiedId === 'audit-checklist-md' ? 'Copied Checklist' : 'Copy Audit Checklist'}
            </button>
            <button
              type="button"
              onClick={() =>
                triggerFileDownload(
                  'Thinkific-Course-Audit-Checklist.md',
                  THINKIFIC_AUDIT_CHECKLIST_MD,
                  'text/markdown'
                )
              }
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-indigo-600 rounded hover:bg-indigo-500 whitespace-nowrap"
            >
              <Download className="w-3 h-3" />
              Download Checklist .md
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ASCEND_CASE_STUDY.items.map((item) => (
            <div
              key={item.area}
              className="p-4 bg-slate-50/50 dark:bg-[#131C31] border border-slate-200 dark:border-slate-700/80 rounded-lg space-y-2.5"
            >
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                {item.area}
              </div>
              <div className="text-xs text-rose-700 dark:text-rose-300 leading-relaxed">
                <span className="font-semibold">Issue Found: </span>
                {item.issue}
              </div>
              <div className="text-xs text-emerald-800 dark:text-emerald-300 leading-relaxed">
                <span className="font-semibold">Fix Applied: </span>
                {item.fix}
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-200 dark:border-slate-700/80">
          <div className="p-4 bg-slate-50 dark:bg-[#131C31] border border-slate-200 dark:border-slate-700/80 rounded-lg space-y-1.5">
            <div className="text-xs font-semibold text-slate-900 dark:text-white">
              Technical &amp; UX Benchmarks (Before vs. After)
            </div>
            <ul className="text-xs text-slate-600 dark:text-slate-400 space-y-1">
              {THINKIFIC_BENCHMARK_METRICS.technical.map((m) => (
                <li key={m}>• {m}</li>
              ))}
            </ul>
          </div>
          <div className="p-4 bg-slate-50 dark:bg-[#131C31] border border-slate-200 dark:border-slate-700/80 rounded-lg space-y-1.5">
            <div className="text-xs font-semibold text-slate-900 dark:text-white">
              Conversion &amp; Funnel KPIs to Track
            </div>
            <ul className="text-xs text-slate-600 dark:text-slate-400 space-y-1">
              {THINKIFIC_BENCHMARK_METRICS.funnel.map((m) => (
                <li key={m}>• {m}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
