import React, { useMemo, useRef, useState } from 'react';
import {
  FileSpreadsheet,
  FolderOpen,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { Lead } from '../types';
import { parseLeadsCsv } from '../utils/csv';

interface QueuedCsvFile {
  id: string;
  filename: string;
  leads: Lead[];
  errors: string[];
}

export type BulkImportStrategy = 'smart-dedupe' | 'append-renumber' | 'overwrite-id';

interface BulkImportModalProps {
  isOpen: boolean;
  existingLeads: Lead[];
  onClose: () => void;
  onCommitImport: (nextLeads: Lead[], summaryMessage: string) => void;
}

export const BulkImportModal: React.FC<BulkImportModalProps> = ({
  isOpen,
  existingLeads,
  onClose,
  onCommitImport,
}) => {
  const [queuedFiles, setQueuedFiles] = useState<QueuedCsvFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [strategy, setStrategy] = useState<BulkImportStrategy>('smart-dedupe');
  const [pasteMode, setPasteMode] = useState(false);
  const [pastedCsv, setPastedCsv] = useState('');

  const multiFileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);

  const processFileList = async (files: FileList | File[]) => {
    const csvFiles = Array.from(files).filter(
      (f) => f.name.toLowerCase().endsWith('.csv') || f.type.includes('csv')
    );
    if (csvFiles.length === 0) return;

    const parsedBatch: QueuedCsvFile[] = await Promise.all(
      csvFiles.map(async (file, idx) => {
        const text = await file.text();
        const { leads, errors } = parseLeadsCsv(text);
        return {
          id: `${file.name}-${file.size}-${Date.now()}-${idx}`,
          filename: file.name,
          leads,
          errors,
        };
      })
    );

    setQueuedFiles((prev) => {
      const existingNames = new Set(prev.map((p) => p.filename));
      const fresh = parsedBatch.filter((item) => !existingNames.has(item.filename));
      return [...prev, ...fresh];
    });
  };

  const handleAddPastedCsv = () => {
    if (!pastedCsv.trim()) return;
    const { leads, errors } = parseLeadsCsv(pastedCsv);
    setQueuedFiles((prev) => [
      ...prev,
      {
        id: `pasted-${Date.now()}`,
        filename: `Pasted-CSV-${prev.length + 1}.csv`,
        leads,
        errors,
      },
    ]);
    setPastedCsv('');
    setPasteMode(false);
  };

  const importPreview = useMemo(() => {
    const allIncoming = queuedFiles.flatMap((q) => q.leads);
    if (allIncoming.length === 0) {
      return {
        totalIncoming: 0,
        finalLeads: existingLeads,
        addedCount: 0,
        updatedCount: 0,
        skippedDuplicates: 0,
        renumberedIds: 0,
      };
    }

    let maxNum = 0;
    existingLeads.forEach((l) => {
      const m = l.leadId.match(/(\d+)$/);
      if (m) maxNum = Math.max(maxNum, Number(m[1]));
    });

    const usedIds = new Set(existingLeads.map((l) => l.leadId.toLowerCase()));
    const knownAcademies = new Set(
      existingLeads.map((l) => l.academyName.trim().toLowerCase())
    );

    if (strategy === 'overwrite-id') {
      const mergedMap = new Map(existingLeads.map((l) => [l.leadId.toLowerCase(), l]));
      let addedCount = 0;
      let updatedCount = 0;
      allIncoming.forEach((lead) => {
        const key = lead.leadId.toLowerCase();
        if (mergedMap.has(key)) {
          updatedCount += 1;
        } else {
          addedCount += 1;
        }
        mergedMap.set(key, lead);
      });
      return {
        totalIncoming: allIncoming.length,
        finalLeads: Array.from(mergedMap.values()),
        addedCount,
        updatedCount,
        skippedDuplicates: 0,
        renumberedIds: 0,
      };
    }

    const appended: Lead[] = [];
    let skippedDuplicates = 0;
    let renumberedIds = 0;

    allIncoming.forEach((lead) => {
      const academyKey = lead.academyName.trim().toLowerCase();
      if (strategy === 'smart-dedupe' && knownAcademies.has(academyKey)) {
        skippedDuplicates += 1;
        return;
      }
      knownAcademies.add(academyKey);

      let finalId = lead.leadId;
      if (!finalId || usedIds.has(finalId.toLowerCase())) {
        maxNum += 1;
        finalId = `L-${String(maxNum).padStart(3, '0')}`;
        renumberedIds += 1;
      }
      usedIds.add(finalId.toLowerCase());
      appended.push({ ...lead, leadId: finalId });
    });

    return {
      totalIncoming: allIncoming.length,
      finalLeads: [...existingLeads, ...appended],
      addedCount: appended.length,
      updatedCount: 0,
      skippedDuplicates,
      renumberedIds,
    };
  }, [queuedFiles, existingLeads, strategy]);

  if (!isOpen) return null;

  const handleCommit = () => {
    if (importPreview.addedCount === 0 && importPreview.updatedCount === 0) return;

    const parts: string[] = [];
    if (importPreview.addedCount > 0) {
      parts.push(`Imported ${importPreview.addedCount} new leads`);
    }
    if (importPreview.updatedCount > 0) {
      parts.push(`updated ${importPreview.updatedCount} matching Lead IDs`);
    }
    if (importPreview.skippedDuplicates > 0) {
      parts.push(`skipped ${importPreview.skippedDuplicates} duplicate academies`);
    }
    if (importPreview.renumberedIds > 0) {
      parts.push(`auto-renumbered ${importPreview.renumberedIds} colliding IDs`);
    }

    onCommitImport(
      importPreview.finalLeads,
      `${parts.join(', ')} from ${queuedFiles.length} file${queuedFiles.length === 1 ? '' : 's'}.`
    );
    setQueuedFiles([]);
    onClose();
  };

  const folderInputProps = {
    webkitdirectory: '',
    directory: '',
  } as React.InputHTMLAttributes<HTMLInputElement>;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-[1px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bulk-import-title"
    >
      <div className="w-full max-w-3xl max-h-[90vh] flex flex-col bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 rounded-lg shadow-xl overflow-hidden">
        <input
          ref={multiFileInputRef}
          type="file"
          accept=".csv,text/csv"
          multiple
          onChange={(e) => {
            if (e.target.files) processFileList(e.target.files);
            e.target.value = '';
          }}
          className="hidden"
        />
        <input
          ref={folderInputRef}
          type="file"
          {...folderInputProps}
          onChange={(e) => {
            if (e.target.files) processFileList(e.target.files);
            e.target.value = '';
          }}
          className="hidden"
        />

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-700/80">
          <div>
            <h2
              id="bulk-import-title"
              className="text-base font-semibold text-slate-900 dark:text-white"
            >
              Bulk Import Lead CSV Files
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Drop multiple 17-column CSVs or select your entire{' '}
              <span className="font-mono text-slate-700 dark:text-slate-200">
                02_Leads-And-CSVs
              </span>{' '}
              folder at once.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-md hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Close bulk import modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto px-6 py-5 space-y-5">
          {/* Dropzone + Picker Buttons */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              if (e.dataTransfer.files) {
                processFileList(e.dataTransfer.files);
              }
            }}
            className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
              isDragging
                ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/40'
                : 'border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-[#131C31]'
            }`}
          >
            <Upload className="w-6 h-6 text-slate-400 mx-auto" />
            <p className="mt-2 text-sm font-medium text-slate-900 dark:text-white">
              Drag &amp; drop multiple <span className="font-mono">.csv</span> files here
            </p>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Supports Starter, Batch 2, Master, and Google SERP Bookmarklet CSVs
            </p>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => multiFileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-500 whitespace-nowrap"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                Select Multiple CSVs
              </button>
              <button
                type="button"
                onClick={() => folderInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#1E293B] border border-slate-300 dark:border-slate-700 rounded-md hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                <FolderOpen className="w-3.5 h-3.5" />
                Import Entire Folder
              </button>
              <button
                type="button"
                onClick={() => setPasteMode((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#1E293B] border border-slate-300 dark:border-slate-700 rounded-md hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                {pasteMode ? 'Hide Paste Box' : 'Paste Raw CSV'}
              </button>
            </div>
          </div>

          {/* Optional Raw CSV Paste Box */}
          {pasteMode && (
            <div className="p-4 border border-slate-200 dark:border-slate-700 rounded-lg space-y-3 bg-slate-50/40 dark:bg-[#131C31]">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Paste CSV rows (with or without the 17-column header)
              </label>
              <textarea
                rows={4}
                value={pastedCsv}
                onChange={(e) => setPastedCsv(e.target.value)}
                placeholder="Lead ID,Academy Name,Niche,Course Price ($),..."
                className="w-full px-3 py-2 text-xs font-mono bg-white dark:bg-[#0F172A] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleAddPastedCsv}
                  className="px-3 py-1.5 text-xs font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-500"
                >
                  Queue Pasted CSV
                </button>
              </div>
            </div>
          )}

          {/* Queued Files List */}
          {queuedFiles.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-900 dark:text-white">
                  Queued Files ({queuedFiles.length})
                </span>
                <button
                  type="button"
                  onClick={() => setQueuedFiles([])}
                  className="text-xs text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400"
                >
                  Clear All
                </button>
              </div>

              <div className="border border-slate-200 dark:border-slate-700 rounded-lg divide-y divide-slate-200 dark:divide-slate-700 max-h-44 overflow-y-auto bg-white dark:bg-[#131C31]">
                {queuedFiles.map((file) => (
                  <div
                    key={file.id}
                    className="px-4 py-2.5 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-mono font-medium text-slate-900 dark:text-white truncate">
                        {file.filename}
                      </div>
                      <div className="text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                        {file.leads.length} valid leads
                        {file.errors.length > 0 ? ` · ${file.errors.length} warnings` : ''}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setQueuedFiles((prev) => prev.filter((q) => q.id !== file.id))
                      }
                      className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded"
                      aria-label={`Remove ${file.filename}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Deduplication & ID Strategy */}
              <div className="space-y-2 pt-1">
                <div className="text-xs font-semibold text-slate-900 dark:text-white">
                  Duplicate &amp; Lead ID Handling
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                  {(
                    [
                      [
                        'smart-dedupe',
                        'Skip Duplicate Academies',
                        'Skips identical Academy Names across files and auto-renumbers colliding Lead IDs.',
                      ],
                      [
                        'append-renumber',
                        'Append All + Renumber IDs',
                        'Imports every row from all CSVs and assigns fresh L-XXX IDs on collisions.',
                      ],
                      [
                        'overwrite-id',
                        'Merge / Overwrite by ID',
                        'Updates existing pipeline rows when Lead ID matches (best for Master backups).',
                      ],
                    ] as const
                  ).map(([id, title, desc]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setStrategy(id)}
                      className={`p-3 text-left rounded-lg border transition-colors ${
                        strategy === id
                          ? 'border-indigo-500 bg-indigo-50/60 dark:bg-indigo-950/60'
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131C31] hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <div className="text-xs font-semibold text-slate-900 dark:text-white">
                        {title}
                      </div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                        {desc}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-[#131C31] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
            {queuedFiles.length === 0 ? (
              'Select or drop CSV files to preview import.'
            ) : (
              <>
                <span className="font-medium text-slate-900 dark:text-white">
                  {importPreview.addedCount} new
                </span>
                {importPreview.updatedCount > 0 && (
                  <span> · {importPreview.updatedCount} updated</span>
                )}
                {importPreview.skippedDuplicates > 0 && (
                  <span> · {importPreview.skippedDuplicates} duplicates skipped</span>
                )}
                {importPreview.renumberedIds > 0 && (
                  <span> · {importPreview.renumberedIds} IDs renumbered</span>
                )}
              </>
            )}
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#1E293B] border border-slate-300 dark:border-slate-700 rounded-md hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={importPreview.addedCount === 0 && importPreview.updatedCount === 0}
              onClick={handleCommit}
              className="px-4 py-2 text-xs font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-500 disabled:opacity-40 disabled:pointer-events-none whitespace-nowrap"
            >
              Import {importPreview.addedCount + importPreview.updatedCount} Leads
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
