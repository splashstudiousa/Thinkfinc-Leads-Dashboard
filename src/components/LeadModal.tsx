import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { LEAD_STATUSES, Lead, LeadStatus } from '../types';

interface LeadModalProps {
  isOpen: boolean;
  initialLead: Lead | null;
  suggestedId: string;
  onClose: () => void;
  onSave: (lead: Lead, isNew: boolean) => void;
}

export const LeadModal: React.FC<LeadModalProps> = ({
  isOpen,
  initialLead,
  suggestedId,
  onClose,
  onSave,
}) => {
  const isNew = !initialLead;

  const [form, setForm] = useState<Lead>({
    leadId: suggestedId,
    academyName: '',
    niche: '',
    coursePrice: 997,
    thinkificUrl: '',
    mainSiteUrl: '',
    founderName: '',
    email: '',
    socialHandle: '',
    mainDesignFlaw: '',
    figmaLink: '',
    loomLink: '',
    status: '1 - To Audit',
    firstSentDate: '',
    followUpCount: 0,
    nextActionDate: '',
    notes: '',
  });

  useEffect(() => {
    if (!isOpen) return;
    if (initialLead) {
      setForm(initialLead);
    } else {
      setForm({
        leadId: suggestedId,
        academyName: '',
        niche: '',
        coursePrice: 997,
        thinkificUrl: '',
        mainSiteUrl: '',
        founderName: '',
        email: '',
        socialHandle: '',
        mainDesignFlaw: '',
        figmaLink: '',
        loomLink: '',
        status: '1 - To Audit',
        firstSentDate: '',
        followUpCount: 0,
        nextActionDate: '',
        notes: '',
      });
    }
  }, [isOpen, initialLead, suggestedId]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.academyName.trim()) return;
    onSave(
      {
        ...form,
        leadId: form.leadId.trim() || suggestedId,
        academyName: form.academyName.trim(),
      },
      isNew
    );
    onClose();
  };

  const inputClass =
    'w-full px-3 py-2 text-sm bg-white dark:bg-[#131C31] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder-slate-400 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500';
  const labelClass = 'block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-[1px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lead-modal-title"
    >
      <div className="w-full max-w-3xl max-h-[90vh] flex flex-col bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 rounded-lg shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-700/80">
          <div>
            <h2
              id="lead-modal-title"
              className="text-base font-semibold text-slate-900 dark:text-white"
            >
              {isNew ? 'Add High-Ticket Thinkific Lead' : `Edit Lead · ${form.leadId}`}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Matches the 17-column Leads Pipeline CSV schema.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto px-6 py-5 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>Lead ID</label>
              <input
                type="text"
                value={form.leadId}
                onChange={(e) => setForm({ ...form, leadId: e.target.value })}
                className={`${inputClass} font-mono`}
                required
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Academy Name</label>
              <input
                type="text"
                value={form.academyName}
                onChange={(e) => setForm({ ...form, academyName: e.target.value })}
                placeholder="e.g., Injectables EDU"
                className={inputClass}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>Niche</label>
              <input
                type="text"
                value={form.niche}
                onChange={(e) => setForm({ ...form, niche: e.target.value })}
                placeholder="e.g., Med Spa / Aesthetics"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Course Price ($)</label>
              <input
                type="number"
                min={0}
                value={form.coursePrice}
                onChange={(e) =>
                  setForm({ ...form, coursePrice: Number(e.target.value) || 0 })
                }
                className={`${inputClass} font-mono tabular-nums`}
              />
            </div>
            <div>
              <label className={labelClass}>Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as LeadStatus })}
                className={inputClass}
              >
                {LEAD_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Thinkific URL</label>
              <input
                type="text"
                value={form.thinkificUrl}
                onChange={(e) => setForm({ ...form, thinkificUrl: e.target.value })}
                placeholder="https://academy.thinkific.com"
                className={`${inputClass} font-mono`}
              />
            </div>
            <div>
              <label className={labelClass}>Main Site URL</label>
              <input
                type="text"
                value={form.mainSiteUrl}
                onChange={(e) => setForm({ ...form, mainSiteUrl: e.target.value })}
                placeholder="https://example.com"
                className={`${inputClass} font-mono`}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>Founder Name</label>
              <input
                type="text"
                value={form.founderName}
                onChange={(e) => setForm({ ...form, founderName: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Email</label>
              <input
                type="text"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className={`${inputClass} font-mono`}
              />
            </div>
            <div>
              <label className={labelClass}>LinkedIn / IG</label>
              <input
                type="text"
                value={form.socialHandle}
                onChange={(e) => setForm({ ...form, socialHandle: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Main Design Flaw</label>
            <input
              type="text"
              value={form.mainDesignFlaw}
              onChange={(e) => setForm({ ...form, mainDesignFlaw: e.target.value })}
              placeholder="e.g., Brand mismatch between main site and Thinkific catalog"
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Figma Link</label>
              <input
                type="text"
                value={form.figmaLink}
                onChange={(e) => setForm({ ...form, figmaLink: e.target.value })}
                placeholder="https://figma.com/file/..."
                className={`${inputClass} font-mono`}
              />
            </div>
            <div>
              <label className={labelClass}>Loom Link</label>
              <input
                type="text"
                value={form.loomLink}
                onChange={(e) => setForm({ ...form, loomLink: e.target.value })}
                placeholder="https://loom.com/share/..."
                className={`${inputClass} font-mono`}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>First Sent Date</label>
              <input
                type="date"
                value={form.firstSentDate}
                onChange={(e) => setForm({ ...form, firstSentDate: e.target.value })}
                className={`${inputClass} font-mono`}
              />
            </div>
            <div>
              <label className={labelClass}>Follow-Up Count</label>
              <input
                type="number"
                min={0}
                value={form.followUpCount}
                onChange={(e) =>
                  setForm({ ...form, followUpCount: Number(e.target.value) || 0 })
                }
                className={`${inputClass} font-mono tabular-nums`}
              />
            </div>
            <div>
              <label className={labelClass}>Next Action Date</label>
              <input
                type="date"
                value={form.nextActionDate}
                onChange={(e) => setForm({ ...form, nextActionDate: e.target.value })}
                className={`${inputClass} font-mono`}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Notes</label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className={inputClass}
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-200 dark:border-slate-700/80">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#131C31] border border-slate-300 dark:border-slate-700 rounded-md hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-500 transition-colors whitespace-nowrap shrink-0"
            >
              {isNew ? 'Add Lead' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
