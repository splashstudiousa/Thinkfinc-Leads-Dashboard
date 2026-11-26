import React, { useState } from 'react';
import { Download, Plus, Trash2 } from 'lucide-react';
import { BuildPlatform, ClientDelivery, PaymentStatus } from '../types';
import { exportDeliveriesToCsv, triggerFileDownload } from '../utils/csv';

interface ClientDeliveryViewProps {
  deliveries: ClientDelivery[];
  onAddDelivery: (item: ClientDelivery) => void;
  onUpdateDelivery: (item: ClientDelivery) => void;
  onDeleteDelivery: (id: string) => void;
}

const PLATFORMS: BuildPlatform[] = ['Thinkific', 'Framer', 'Webflow', 'WordPress'];
const PAYMENT_STATUSES: PaymentStatus[] = ['Pending', 'Invoiced', 'Paid'];

export const ClientDeliveryView: React.FC<ClientDeliveryViewProps> = ({
  deliveries,
  onAddDelivery,
  onUpdateDelivery,
  onDeleteDelivery,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [clientName, setClientName] = useState('');
  const [packageName, setPackageName] = useState('Flagship Sales Page Redesign');
  const [totalPrice, setTotalPrice] = useState(850);
  const [platform, setPlatform] = useState<BuildPlatform>('Thinkific');
  const [draftDueDate, setDraftDueDate] = useState('');

  const totalBooked = deliveries.reduce((sum, d) => sum + (d.totalPrice || 0), 0);
  const collected = deliveries.reduce((sum, d) => {
    const half = (d.totalPrice || 0) / 2;
    return (
      sum +
      (d.depositStatus === 'Paid' ? half : 0) +
      (d.finalStatus === 'Paid' ? half : 0)
    );
  }, 0);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim()) return;
    onAddDelivery({
      id: `cd-${Date.now()}`,
      clientName: clientName.trim(),
      packageName: packageName.trim() || 'Flagship Sales Page Redesign',
      totalPrice: Number(totalPrice) || 750,
      depositStatus: 'Invoiced',
      finalStatus: 'Pending',
      platform,
      checkoutTested: false,
      draftDueDate,
      launchDate: '',
      testimonialLink: '',
    });
    setClientName('');
    setShowAddForm(false);
  };

  return (
    <div className="space-y-6">
      {/* 4-Column Delivery Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700/80 rounded-lg divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-700/80">
        <div className="px-5 py-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Active Projects
          </div>
          <div className="mt-1 text-2xl font-semibold font-mono tabular-nums text-slate-900 dark:text-white">
            {deliveries.length}
          </div>
        </div>
        <div className="px-5 py-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Total Booked Value
          </div>
          <div className="mt-1 text-2xl font-semibold font-mono tabular-nums text-slate-900 dark:text-white">
            ${totalBooked.toLocaleString()}
          </div>
        </div>
        <div className="px-5 py-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Collected Cash
          </div>
          <div className="mt-1 text-2xl font-semibold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
            ${collected.toLocaleString()}
          </div>
        </div>
        <div className="px-5 py-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Checkout Links Verified
          </div>
          <div className="mt-1 text-2xl font-semibold font-mono tabular-nums text-slate-900 dark:text-sky-400">
            {deliveries.filter((d) => d.checkoutTested).length} / {deliveries.length}
          </div>
        </div>
      </div>

      {/* Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Client Delivery Tracker (50% Deposit → Build → Final 50%)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Track builds across Thinkific Site Builder, Framer, Webflow, or WordPress.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              triggerFileDownload(
                'Thinkific-Agency_Client-Delivery.csv',
                exportDeliveriesToCsv(deliveries)
              )
            }
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#1E293B] border border-slate-300 dark:border-slate-700 rounded-md hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Export Delivery CSV
          </button>
          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-500 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Client Project
          </button>
        </div>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleCreate}
          className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700/80 rounded-lg p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end"
        >
          <div className="lg:col-span-2">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Client / Academy
            </label>
            <input
              type="text"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="e.g., Injectables EDU"
              className="w-full px-3 py-2 text-sm bg-white dark:bg-[#131C31] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-md"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Package
            </label>
            <input
              type="text"
              value={packageName}
              onChange={(e) => setPackageName(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white dark:bg-[#131C31] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-md"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Price ($)
            </label>
            <input
              type="number"
              value={totalPrice}
              onChange={(e) => setTotalPrice(Number(e.target.value) || 0)}
              className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white dark:bg-[#131C31] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-md"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Platform
            </label>
            <select
              value={platform}
              onChange={(e) => setPlatform(e.target.value as BuildPlatform)}
              className="w-full px-3 py-2 text-sm bg-white dark:bg-[#131C31] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-md"
            >
              {PLATFORMS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex-1">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Draft Due
              </label>
              <input
                type="date"
                value={draftDueDate}
                onChange={(e) => setDraftDueDate(e.target.value)}
                className="w-full px-2 py-2 text-xs font-mono bg-white dark:bg-[#131C31] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-md"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-500 whitespace-nowrap"
            >
              Save
            </button>
          </div>
        </form>
      )}

      {/* Delivery Table */}
      <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700/80 rounded-lg overflow-hidden">
        {deliveries.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-slate-900 dark:text-white">
              No active client projects yet.
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              When a lead moves to &ldquo;8 - Closed Won&rdquo; in your pipeline, click &ldquo;+ Add to Client Delivery&rdquo; or create a project above.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-[#131C31] text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 px-4">Client &amp; Package</th>
                  <th className="py-2.5 px-4 text-right whitespace-nowrap">Total ($)</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Deposit 50%</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Final 50%</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Platform</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Checkout Tested</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Draft / Launch</th>
                  <th className="py-2.5 px-4 text-right">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700/80 text-sm">
                {deliveries.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50 dark:hover:bg-[#273549]/60 transition-colors"
                  >
                    <td className="py-3 px-4 min-w-[200px]">
                      <div className="font-medium text-slate-900 dark:text-white">
                        {item.clientName}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {item.packageName}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-medium text-slate-900 dark:text-white">
                      ${item.totalPrice.toLocaleString()}
                    </td>
                    <td className="py-3 px-4">
                      <select
                        value={item.depositStatus}
                        onChange={(e) =>
                          onUpdateDelivery({
                            ...item,
                            depositStatus: e.target.value as PaymentStatus,
                          })
                        }
                        className={`text-xs border border-slate-200 dark:border-slate-700 rounded px-2 py-1 bg-white dark:bg-[#131C31] ${
                          item.depositStatus === 'Paid'
                            ? 'text-emerald-700 dark:text-emerald-400 font-medium'
                            : 'text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        {PAYMENT_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 px-4">
                      <select
                        value={item.finalStatus}
                        onChange={(e) =>
                          onUpdateDelivery({
                            ...item,
                            finalStatus: e.target.value as PaymentStatus,
                          })
                        }
                        className={`text-xs border border-slate-200 dark:border-slate-700 rounded px-2 py-1 bg-white dark:bg-[#131C31] ${
                          item.finalStatus === 'Paid'
                            ? 'text-emerald-700 dark:text-emerald-400 font-medium'
                            : 'text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        {PAYMENT_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 px-4">
                      <select
                        value={item.platform}
                        onChange={(e) =>
                          onUpdateDelivery({
                            ...item,
                            platform: e.target.value as BuildPlatform,
                          })
                        }
                        className="text-xs border border-slate-200 dark:border-slate-700 rounded px-2 py-1 bg-white dark:bg-[#131C31] text-slate-700 dark:text-slate-200"
                      >
                        {PLATFORMS.map((p) => (
                          <option key={p} value={p}>
                            {p}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 px-4">
                      <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-200 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={item.checkoutTested}
                          onChange={(e) =>
                            onUpdateDelivery({ ...item, checkoutTested: e.target.checked })
                          }
                          className="h-4 w-4 rounded border-slate-300 dark:border-slate-600 text-indigo-600 bg-white dark:bg-slate-800"
                        />
                        {item.checkoutTested ? 'Verified' : 'Unverified'}
                      </label>
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      <div>Draft: {item.draftDueDate || 'TBD'}</div>
                      <div className="mt-1">
                        <input
                          type="date"
                          value={item.launchDate}
                          aria-label={`Launch date for ${item.clientName}`}
                          onChange={(e) =>
                            onUpdateDelivery({ ...item, launchDate: e.target.value })
                          }
                          className="text-[11px] bg-white dark:bg-[#131C31] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded px-1.5 py-0.5"
                        />
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => onDeleteDelivery(item.id)}
                        className="p-1.5 text-slate-400 dark:text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/60 rounded"
                        aria-label={`Remove ${item.clientName}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
