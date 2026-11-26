import { ClientDelivery, LEAD_STATUSES, Lead, LeadStatus, WeeklyKpi } from '../types';

export const LEADS_CSV_HEADERS = [
  'Lead ID',
  'Academy Name',
  'Niche',
  'Course Price ($)',
  'Thinkific URL',
  'Main Site URL',
  'Founder Name',
  'Email',
  'LinkedIn / IG',
  'Main Design Flaw',
  'Figma Link',
  'Loom Link',
  'Status',
  'First Sent Date',
  'Follow-Up Count',
  'Next Action Date',
  'Notes',
] as const;

function parseCsvRows(text: string): string[][] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = '';
  let inQuotes = false;

  const clean = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');

  for (let i = 0; i < clean.length; i++) {
    const char = clean[i];
    const nextChar = clean[i + 1];

    if (inQuotes) {
      if (char === '"' && nextChar === '"') {
        currentField += '"';
        i++;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        currentField += char;
      }
    } else {
      if (char === '"') {
        inQuotes = true;
      } else if (char === ',') {
        currentRow.push(currentField);
        currentField = '';
      } else if (char === '\n') {
        currentRow.push(currentField);
        if (currentRow.some((cell) => cell.trim() !== '')) {
          rows.push(currentRow);
        }
        currentRow = [];
        currentField = '';
      } else {
        currentField += char;
      }
    }
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField);
    if (currentRow.some((cell) => cell.trim() !== '')) {
      rows.push(currentRow);
    }
  }

  return rows;
}

function normalizeStatus(raw: string): LeadStatus {
  const trimmed = raw.trim();
  const exact = LEAD_STATUSES.find((s) => s.toLowerCase() === trimmed.toLowerCase());
  if (exact) return exact;
  const prefix = LEAD_STATUSES.find((s) => trimmed.startsWith(s.charAt(0)));
  return prefix ?? '1 - To Audit';
}

function parsePrice(raw: string): number {
  const num = Number(String(raw || '').replace(/[^0-9.]/g, ''));
  return Number.isFinite(num) ? num : 0;
}

export function parseLeadsCsv(csvText: string): { leads: Lead[]; errors: string[] } {
  const rows = parseCsvRows(csvText);
  if (rows.length === 0) {
    return { leads: [], errors: ['CSV file appears empty.'] };
  }

  const headerRow = rows[0].map((h) => h.trim().toLowerCase());
  const hasHeader =
    headerRow.includes('lead id') ||
    headerRow.includes('academy name') ||
    headerRow.includes('course price ($)');

  const dataRows = hasHeader ? rows.slice(1) : rows;
  const leads: Lead[] = [];
  const errors: string[] = [];

  const getIndex = (candidates: string[], fallbackIndex: number) => {
    if (!hasHeader) return fallbackIndex;
    for (const c of candidates) {
      const idx = headerRow.indexOf(c);
      if (idx !== -1) return idx;
    }
    return fallbackIndex;
  };

  const idxMap = {
    leadId: getIndex(['lead id', 'id'], 0),
    academyName: getIndex(['academy name', 'academy', 'company'], 1),
    niche: getIndex(['niche', 'category'], 2),
    coursePrice: getIndex(['course price ($)', 'course price', 'price'], 3),
    thinkificUrl: getIndex(['thinkific url', 'thinkific'], 4),
    mainSiteUrl: getIndex(['main site url', 'main site', 'website'], 5),
    founderName: getIndex(['founder name', 'founder', 'contact'], 6),
    email: getIndex(['email'], 7),
    socialHandle: getIndex(['linkedin / ig', 'linkedin', 'ig', 'social'], 8),
    mainDesignFlaw: getIndex(['main design flaw', 'design flaw', 'flaw'], 9),
    figmaLink: getIndex(['figma link', 'figma'], 10),
    loomLink: getIndex(['loom link', 'loom'], 11),
    status: getIndex(['status'], 12),
    firstSentDate: getIndex(['first sent date', 'sent date'], 13),
    followUpCount: getIndex(['follow-up count', 'followup count', 'follow ups'], 14),
    nextActionDate: getIndex(['next action date', 'next action'], 15),
    notes: getIndex(['notes'], 16),
  };

  dataRows.forEach((row, index) => {
    const academyName = (row[idxMap.academyName] ?? '').trim();
    if (!academyName) {
      errors.push(`Row ${index + (hasHeader ? 2 : 1)} skipped: missing Academy Name.`);
      return;
    }

    const rawId = (row[idxMap.leadId] ?? '').trim();
    const followRaw = Number((row[idxMap.followUpCount] ?? '0').trim());
    const rawPrice = (row[idxMap.coursePrice] ?? '').trim();
    const parsedPrice = parsePrice(rawPrice);
    const rawNotes = (row[idxMap.notes] ?? '').trim();
    const hasPriceRange = /\d.*\s-\s.*\d/.test(rawPrice);
    const mergedNotes =
      hasPriceRange && !rawNotes.includes(rawPrice)
        ? `Detected prices: $${rawPrice}${rawNotes ? ' · ' + rawNotes : ''}`
        : rawNotes;

    leads.push({
      leadId: rawId || `L-${String(index + 1).padStart(3, '0')}`,
      academyName,
      niche: (row[idxMap.niche] ?? '').trim(),
      coursePrice: parsedPrice,
      thinkificUrl: (row[idxMap.thinkificUrl] ?? '').trim(),
      mainSiteUrl: (row[idxMap.mainSiteUrl] ?? '').trim(),
      founderName: (row[idxMap.founderName] ?? '').trim(),
      email: (row[idxMap.email] ?? '').trim(),
      socialHandle: (row[idxMap.socialHandle] ?? '').trim(),
      mainDesignFlaw: (row[idxMap.mainDesignFlaw] ?? '').trim(),
      figmaLink: (row[idxMap.figmaLink] ?? '').trim(),
      loomLink: (row[idxMap.loomLink] ?? '').trim(),
      status: normalizeStatus(row[idxMap.status] ?? ''),
      firstSentDate: (row[idxMap.firstSentDate] ?? '').trim(),
      followUpCount: Number.isFinite(followRaw) ? followRaw : 0,
      nextActionDate: (row[idxMap.nextActionDate] ?? '').trim(),
      notes: mergedNotes,
    });
  });

  return { leads, errors };
}

function escapeCsvCell(value: string | number | boolean): string {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportLeadsToCsv(leads: Lead[]): string {
  const lines = [
    LEADS_CSV_HEADERS.join(','),
    ...leads.map((l) =>
      [
        l.leadId,
        l.academyName,
        l.niche,
        l.coursePrice,
        l.thinkificUrl,
        l.mainSiteUrl,
        l.founderName,
        l.email,
        l.socialHandle,
        l.mainDesignFlaw,
        l.figmaLink,
        l.loomLink,
        l.status,
        l.firstSentDate,
        l.followUpCount,
        l.nextActionDate,
        l.notes,
      ]
        .map(escapeCsvCell)
        .join(',')
    ),
  ];
  return lines.join('\n');
}

export function exportDeliveriesToCsv(items: ClientDelivery[]): string {
  const headers = [
    'Client Name',
    'Package',
    'Total Price ($)',
    'Deposit 50% Status',
    'Final 50% Status',
    'Platform (Framer/Webflow/Thinkific)',
    'Checkout Link Tested?',
    'Draft Due Date',
    'Launch Date',
    'Testimonial Link',
  ];
  const lines = [
    headers.join(','),
    ...items.map((c) =>
      [
        c.clientName,
        c.packageName,
        c.totalPrice,
        c.depositStatus,
        c.finalStatus,
        c.platform,
        c.checkoutTested ? 'Yes' : 'No',
        c.draftDueDate,
        c.launchDate,
        c.testimonialLink,
      ]
        .map(escapeCsvCell)
        .join(',')
    ),
  ];
  return lines.join('\n');
}

export function exportWeeklyKpisToCsv(items: WeeklyKpi[]): string {
  const headers = [
    'Week Starting',
    'Leads Added',
    'New Looms Sent',
    'Follow-Ups Sent',
    'Replies',
    'Calls Booked',
    'Deals Closed',
    'Revenue ($)',
  ];
  const lines = [
    headers.join(','),
    ...items.map((w) =>
      [
        w.weekStarting,
        w.leadsAdded,
        w.newLoomsSent,
        w.followUpsSent,
        w.replies,
        w.callsBooked,
        w.dealsClosed,
        w.revenue,
      ]
        .map(escapeCsvCell)
        .join(',')
    ),
  ];
  return lines.join('\n');
}

export function triggerFileDownload(filename: string, content: string, mimeType = 'text/csv;charset=utf-8;') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
