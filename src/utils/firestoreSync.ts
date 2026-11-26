import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  AuditItem,
  BuildPlatform,
  ClientDelivery,
  HeroThemeId,
  LEAD_STATUSES,
  Lead,
  LeadStatus,
  PaymentStatus,
  PitchKitState,
  WeeklyKpi,
} from '../types';

export interface WorkspaceSettingsData {
  monthlyGoal: number;
  bottleneckNotes: string;
  routineChecked: Record<string, boolean>;
  portfolioUrl: string;
  theme: 'dark' | 'light';
  seededStarterData: boolean;
}

export interface LocalWorkspaceSnapshot {
  leads: Lead[];
  deliveries: ClientDelivery[];
  kpis: WeeklyKpi[];
  pitchKits: Record<string, PitchKitState>;
  settings: Omit<WorkspaceSettingsData, 'seededStarterData'>;
}

const VALID_PAYMENT_STATUSES: PaymentStatus[] = ['Pending', 'Invoiced', 'Paid'];
const VALID_PLATFORMS: BuildPlatform[] = ['Thinkific', 'Framer', 'Webflow', 'WordPress'];
const VALID_HERO_THEMES: HeroThemeId[] = [
  'clinical-slate',
  'editorial-ivory',
  'executive-navy',
  'obsidian-gold',
];

export function sanitizeDocId(raw: string, fallbackPrefix = 'doc'): string {
  const cleaned = String(raw || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  if (cleaned.length > 0) return cleaned;
  return `${fallbackPrefix}-${Date.now()}`.slice(0, 64);
}

function clip(value: unknown, maxLen: number): string {
  return String(value ?? '').slice(0, maxLen);
}

function clampNum(value: unknown, min: number, max: number, fallback = 0): number {
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function normalizeLeadStatus(status: unknown): LeadStatus {
  return LEAD_STATUSES.includes(status as LeadStatus)
    ? (status as LeadStatus)
    : '1 - To Audit';
}

function normalizePaymentStatus(status: unknown): PaymentStatus {
  return VALID_PAYMENT_STATUSES.includes(status as PaymentStatus)
    ? (status as PaymentStatus)
    : 'Pending';
}

function normalizePlatform(platform: unknown): BuildPlatform {
  return VALID_PLATFORMS.includes(platform as BuildPlatform)
    ? (platform as BuildPlatform)
    : 'Thinkific';
}

function normalizeHeroTheme(theme: unknown): HeroThemeId {
  return VALID_HERO_THEMES.includes(theme as HeroThemeId)
    ? (theme as HeroThemeId)
    : 'clinical-slate';
}

export function sanitizeLeadPayload(uid: string, lead: Lead) {
  const docId = sanitizeDocId(lead.leadId, 'lead');
  return {
    docId,
    data: {
      ownerId: uid,
      leadId: docId,
      academyName: clip(lead.academyName || 'Untitled Academy', 240) || 'Untitled Academy',
      niche: clip(lead.niche, 160),
      coursePrice: clampNum(lead.coursePrice, 0, 1000000, 0),
      thinkificUrl: clip(lead.thinkificUrl, 500),
      mainSiteUrl: clip(lead.mainSiteUrl, 500),
      founderName: clip(lead.founderName, 160),
      email: clip(lead.email, 200),
      socialHandle: clip(lead.socialHandle, 200),
      mainDesignFlaw: clip(lead.mainDesignFlaw, 1000),
      figmaLink: clip(lead.figmaLink, 500),
      loomLink: clip(lead.loomLink, 500),
      status: normalizeLeadStatus(lead.status),
      firstSentDate: clip(lead.firstSentDate, 32),
      followUpCount: clampNum(lead.followUpCount, 0, 100, 0),
      nextActionDate: clip(lead.nextActionDate, 32),
      notes: clip(lead.notes, 4000),
    },
  };
}

export function sanitizeDeliveryPayload(uid: string, delivery: ClientDelivery) {
  const docId = sanitizeDocId(delivery.id, 'cd');
  return {
    docId,
    data: {
      ownerId: uid,
      id: docId,
      clientName: clip(delivery.clientName || 'Untitled Client', 240) || 'Untitled Client',
      packageName: clip(delivery.packageName, 240),
      totalPrice: clampNum(delivery.totalPrice, 0, 1000000, 0),
      depositStatus: normalizePaymentStatus(delivery.depositStatus),
      finalStatus: normalizePaymentStatus(delivery.finalStatus),
      platform: normalizePlatform(delivery.platform),
      checkoutTested: Boolean(delivery.checkoutTested),
      draftDueDate: clip(delivery.draftDueDate, 32),
      launchDate: clip(delivery.launchDate, 32),
      testimonialLink: clip(delivery.testimonialLink, 500),
    },
  };
}

export function sanitizeKpiPayload(uid: string, kpi: WeeklyKpi) {
  const docId = sanitizeDocId(kpi.id, 'wk');
  return {
    docId,
    data: {
      ownerId: uid,
      id: docId,
      weekStarting: clip(kpi.weekStarting || new Date().toISOString().slice(0, 10), 32) || '2026-01-01',
      leadsAdded: clampNum(kpi.leadsAdded, 0, 100000, 0),
      newLoomsSent: clampNum(kpi.newLoomsSent, 0, 100000, 0),
      followUpsSent: clampNum(kpi.followUpsSent, 0, 100000, 0),
      replies: clampNum(kpi.replies, 0, 100000, 0),
      callsBooked: clampNum(kpi.callsBooked, 0, 100000, 0),
      dealsClosed: clampNum(kpi.dealsClosed, 0, 100000, 0),
      revenue: clampNum(kpi.revenue, 0, 10000000, 0),
    },
  };
}

export function sanitizePitchKitPayload(uid: string, rawLeadId: string, kit: PitchKitState) {
  const docId = sanitizeDocId(rawLeadId, 'lead');
  const auditItems: AuditItem[] = (Array.isArray(kit.auditItems) ? kit.auditItems : [])
    .slice(0, 20)
    .map((item, idx) => ({
      id: sanitizeDocId(item.id || `a${idx + 1}`, 'a'),
      label: clip(item.label, 200),
      detail: clip(item.detail, 600),
      severity: item.severity === 'Medium' ? 'Medium' : 'High',
      checked: Boolean(item.checked),
    }));

  const checklistEntries = Object.entries(kit.checklistStatus ?? {}).slice(0, 30);
  const checklistStatus: Record<string, 'untested' | 'issue' | 'pass'> = {};
  for (const [k, v] of checklistEntries) {
    if (v === 'issue' || v === 'pass' || v === 'untested') {
      checklistStatus[clip(k, 64)] = v;
    }
  }

  return {
    docId,
    data: {
      ownerId: uid,
      leadId: docId,
      auditItems,
      pitchAngle: clip(kit.pitchAngle, 2000),
      hero: {
        eyebrow: clip(kit.hero?.eyebrow, 200),
        headline: clip(kit.hero?.headline, 400),
        subheadline: clip(kit.hero?.subheadline, 800),
        primaryCta: clip(kit.hero?.primaryCta, 120),
        secondaryCta: clip(kit.hero?.secondaryCta, 120),
        proofLine: clip(kit.hero?.proofLine, 400),
        bulletOne: clip(kit.hero?.bulletOne, 400),
        bulletTwo: clip(kit.hero?.bulletTwo, 400),
        bulletThree: clip(kit.hero?.bulletThree, 400),
        theme: normalizeHeroTheme(kit.hero?.theme),
        courseLabel: clip(kit.hero?.courseLabel, 200),
        tierComparison: clip(kit.hero?.tierComparison, 800),
      },
      checklistStatus,
    },
  };
}

export function sanitizeWorkspaceSettingsPayload(
  uid: string,
  settings: WorkspaceSettingsData
) {
  const routineEntries = Object.entries(settings.routineChecked ?? {}).slice(0, 40);
  const routineChecked: Record<string, boolean> = {};
  for (const [k, v] of routineEntries) {
    routineChecked[clip(k, 64)] = Boolean(v);
  }

  return {
    ownerId: uid,
    monthlyGoal: clampNum(settings.monthlyGoal, 0, 10000000, 5000),
    bottleneckNotes: clip(settings.bottleneckNotes, 4000),
    routineChecked,
    portfolioUrl: clip(settings.portfolioUrl, 500),
    theme: settings.theme === 'light' ? 'light' : 'dark',
    seededStarterData: Boolean(settings.seededStarterData),
  };
}

type BatchOp =
  | { type: 'set'; ref: ReturnType<typeof doc>; data: Record<string, unknown> }
  | { type: 'update'; ref: ReturnType<typeof doc>; data: Record<string, unknown> }
  | { type: 'delete'; ref: ReturnType<typeof doc> };

async function commitBatchedOps(ops: BatchOp[], errorPath: string): Promise<void> {
  const CHUNK_SIZE = 400;
  for (let i = 0; i < ops.length; i += CHUNK_SIZE) {
    const chunk = ops.slice(i, i + CHUNK_SIZE);
    const batch = writeBatch(db);
    for (const op of chunk) {
      if (op.type === 'set') {
        batch.set(op.ref, op.data);
      } else if (op.type === 'update') {
        batch.update(op.ref, op.data);
      } else {
        batch.delete(op.ref);
      }
    }
    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, errorPath);
    }
  }
}

export async function ensureUserWorkspaceInitialized(
  user: User,
  localSnapshot: LocalWorkspaceSnapshot
): Promise<'seeded' | 'existing'> {
  const userPath = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);

  let userExists = false;
  try {
    const snap = await getDoc(userRef);
    userExists = snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userPath);
  }

  if (!userExists) {
    try {
      await setDoc(userRef, {
        uid: user.uid,
        displayName: clip(user.displayName || 'Agency Owner', 120),
        email: clip(user.email || '', 200),
        photoURL: clip(user.photoURL || '', 500),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, userPath);
    }
  } else {
    try {
      await updateDoc(userRef, {
        displayName: clip(user.displayName || 'Agency Owner', 120),
        email: clip(user.email || '', 200),
        photoURL: clip(user.photoURL || '', 500),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, userPath);
    }
  }

  const settingsPath = `users/${user.uid}/workspace/settings`;
  const settingsRef = doc(db, 'users', user.uid, 'workspace', 'settings');
  let settingsExists = false;
  try {
    const settingsSnap = await getDoc(settingsRef);
    settingsExists = settingsSnap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, settingsPath);
  }

  if (settingsExists) {
    return 'existing';
  }

  // First-time cloud setup: seed current local workspace into Firestore
  const ops: BatchOp[] = [];
  const seenLeadIds = new Set<string>();
  for (const lead of localSnapshot.leads) {
    const { docId, data } = sanitizeLeadPayload(user.uid, lead);
    if (seenLeadIds.has(docId)) continue;
    seenLeadIds.add(docId);
    ops.push({
      type: 'set',
      ref: doc(db, 'users', user.uid, 'leads', docId),
      data: {
        ...data,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
    });
  }

  const seenDeliveryIds = new Set<string>();
  for (const delivery of localSnapshot.deliveries) {
    const { docId, data } = sanitizeDeliveryPayload(user.uid, delivery);
    if (seenDeliveryIds.has(docId)) continue;
    seenDeliveryIds.add(docId);
    ops.push({
      type: 'set',
      ref: doc(db, 'users', user.uid, 'deliveries', docId),
      data: {
        ...data,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
    });
  }

  const seenKpiIds = new Set<string>();
  for (const kpi of localSnapshot.kpis) {
    const { docId, data } = sanitizeKpiPayload(user.uid, kpi);
    if (seenKpiIds.has(docId)) continue;
    seenKpiIds.add(docId);
    ops.push({
      type: 'set',
      ref: doc(db, 'users', user.uid, 'kpis', docId),
      data: {
        ...data,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
    });
  }

  const seenKitIds = new Set<string>();
  for (const [leadId, kit] of Object.entries(localSnapshot.pitchKits)) {
    const { docId, data } = sanitizePitchKitPayload(user.uid, leadId, kit);
    if (seenKitIds.has(docId)) continue;
    seenKitIds.add(docId);
    ops.push({
      type: 'set',
      ref: doc(db, 'users', user.uid, 'pitchKits', docId),
      data: {
        ...data,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
    });
  }

  ops.push({
    type: 'set',
    ref: settingsRef,
    data: {
      ...sanitizeWorkspaceSettingsPayload(user.uid, {
        ...localSnapshot.settings,
        seededStarterData: true,
      }),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    },
  });

  await commitBatchedOps(ops, `users/${user.uid}`);
  return 'seeded';
}

export interface WorkspaceSubscriptionHandlers {
  onLeads: (leads: Lead[], knownIds: Set<string>) => void;
  onDeliveries: (deliveries: ClientDelivery[], knownIds: Set<string>) => void;
  onKpis: (kpis: WeeklyKpi[], knownIds: Set<string>) => void;
  onPitchKits: (kits: Record<string, PitchKitState>, knownIds: Set<string>) => void;
  onSettings: (settings: WorkspaceSettingsData | null) => void;
  onError: (err: Error) => void;
}

export function subscribeToUserWorkspace(
  uid: string,
  handlers: WorkspaceSubscriptionHandlers
): () => void {
  const reportSnapshotError = (error: unknown, path: string) => {
    try {
      handleFirestoreError(error, OperationType.GET, path);
    } catch (wrapped) {
      handlers.onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
    }
  };

  const leadsPath = `users/${uid}/leads`;
  const unsubLeads = onSnapshot(
    query(collection(db, 'users', uid, 'leads'), where('ownerId', '==', uid)),
    (snapshot) => {
      const known = new Set<string>();
      const items: Lead[] = snapshot.docs.map((d) => {
        known.add(d.id);
        const raw = d.data();
        return {
          leadId: String(raw.leadId ?? d.id),
          academyName: String(raw.academyName ?? ''),
          niche: String(raw.niche ?? ''),
          coursePrice: Number(raw.coursePrice ?? 0),
          thinkificUrl: String(raw.thinkificUrl ?? ''),
          mainSiteUrl: String(raw.mainSiteUrl ?? ''),
          founderName: String(raw.founderName ?? ''),
          email: String(raw.email ?? ''),
          socialHandle: String(raw.socialHandle ?? ''),
          mainDesignFlaw: String(raw.mainDesignFlaw ?? ''),
          figmaLink: String(raw.figmaLink ?? ''),
          loomLink: String(raw.loomLink ?? ''),
          status: normalizeLeadStatus(raw.status),
          firstSentDate: String(raw.firstSentDate ?? ''),
          followUpCount: Number(raw.followUpCount ?? 0),
          nextActionDate: String(raw.nextActionDate ?? ''),
          notes: String(raw.notes ?? ''),
        };
      });
      items.sort((a, b) => a.leadId.localeCompare(b.leadId));
      handlers.onLeads(items, known);
    },
    (error) => reportSnapshotError(error, leadsPath)
  );

  const deliveriesPath = `users/${uid}/deliveries`;
  const unsubDeliveries = onSnapshot(
    query(collection(db, 'users', uid, 'deliveries'), where('ownerId', '==', uid)),
    (snapshot) => {
      const known = new Set<string>();
      const items: ClientDelivery[] = snapshot.docs.map((d) => {
        known.add(d.id);
        const raw = d.data();
        return {
          id: String(raw.id ?? d.id),
          clientName: String(raw.clientName ?? ''),
          packageName: String(raw.packageName ?? ''),
          totalPrice: Number(raw.totalPrice ?? 0),
          depositStatus: normalizePaymentStatus(raw.depositStatus),
          finalStatus: normalizePaymentStatus(raw.finalStatus),
          platform: normalizePlatform(raw.platform),
          checkoutTested: Boolean(raw.checkoutTested),
          draftDueDate: String(raw.draftDueDate ?? ''),
          launchDate: String(raw.launchDate ?? ''),
          testimonialLink: String(raw.testimonialLink ?? ''),
        };
      });
      handlers.onDeliveries(items, known);
    },
    (error) => reportSnapshotError(error, deliveriesPath)
  );

  const kpisPath = `users/${uid}/kpis`;
  const unsubKpis = onSnapshot(
    query(collection(db, 'users', uid, 'kpis'), where('ownerId', '==', uid)),
    (snapshot) => {
      const known = new Set<string>();
      const items: WeeklyKpi[] = snapshot.docs.map((d) => {
        known.add(d.id);
        const raw = d.data();
        return {
          id: String(raw.id ?? d.id),
          weekStarting: String(raw.weekStarting ?? ''),
          leadsAdded: Number(raw.leadsAdded ?? 0),
          newLoomsSent: Number(raw.newLoomsSent ?? 0),
          followUpsSent: Number(raw.followUpsSent ?? 0),
          replies: Number(raw.replies ?? 0),
          callsBooked: Number(raw.callsBooked ?? 0),
          dealsClosed: Number(raw.dealsClosed ?? 0),
          revenue: Number(raw.revenue ?? 0),
        };
      });
      items.sort((a, b) => b.weekStarting.localeCompare(a.weekStarting));
      handlers.onKpis(items, known);
    },
    (error) => reportSnapshotError(error, kpisPath)
  );

  const kitsPath = `users/${uid}/pitchKits`;
  const unsubKits = onSnapshot(
    query(collection(db, 'users', uid, 'pitchKits'), where('ownerId', '==', uid)),
    (snapshot) => {
      const known = new Set<string>();
      const kits: Record<string, PitchKitState> = {};
      snapshot.docs.forEach((d) => {
        known.add(d.id);
        const raw = d.data();
        const leadId = String(raw.leadId ?? d.id);
        kits[leadId] = {
          auditItems: Array.isArray(raw.auditItems) ? (raw.auditItems as AuditItem[]) : [],
          pitchAngle: String(raw.pitchAngle ?? ''),
          hero: {
            eyebrow: String(raw.hero?.eyebrow ?? ''),
            headline: String(raw.hero?.headline ?? ''),
            subheadline: String(raw.hero?.subheadline ?? ''),
            primaryCta: String(raw.hero?.primaryCta ?? ''),
            secondaryCta: String(raw.hero?.secondaryCta ?? ''),
            proofLine: String(raw.hero?.proofLine ?? ''),
            bulletOne: String(raw.hero?.bulletOne ?? ''),
            bulletTwo: String(raw.hero?.bulletTwo ?? ''),
            bulletThree: String(raw.hero?.bulletThree ?? ''),
            theme: normalizeHeroTheme(raw.hero?.theme),
            courseLabel: String(raw.hero?.courseLabel ?? ''),
            tierComparison: raw.hero?.tierComparison ? String(raw.hero.tierComparison) : '',
          },
          checklistStatus: (raw.checklistStatus ?? {}) as PitchKitState['checklistStatus'],
        };
      });
      handlers.onPitchKits(kits, known);
    },
    (error) => reportSnapshotError(error, kitsPath)
  );

  const settingsPath = `users/${uid}/workspace/settings`;
  const unsubSettings = onSnapshot(
    doc(db, 'users', uid, 'workspace', 'settings'),
    (snap) => {
      if (!snap.exists()) {
        handlers.onSettings(null);
        return;
      }
      const raw = snap.data();
      handlers.onSettings({
        monthlyGoal: Number(raw.monthlyGoal ?? 5000),
        bottleneckNotes: String(raw.bottleneckNotes ?? ''),
        routineChecked: (raw.routineChecked ?? {}) as Record<string, boolean>,
        portfolioUrl: String(raw.portfolioUrl ?? ''),
        theme: raw.theme === 'light' ? 'light' : 'dark',
        seededStarterData: Boolean(raw.seededStarterData),
      });
    },
    (error) => reportSnapshotError(error, settingsPath)
  );

  return () => {
    unsubLeads();
    unsubDeliveries();
    unsubKpis();
    unsubKits();
    unsubSettings();
  };
}

export async function upsertLeadInFirestore(
  uid: string,
  lead: Lead,
  knownExistingIds?: Set<string>
): Promise<void> {
  const { docId, data } = sanitizeLeadPayload(uid, lead);
  const path = `users/${uid}/leads/${docId}`;
  const ref = doc(db, 'users', uid, 'leads', docId);

  let exists = knownExistingIds?.has(docId) ?? false;
  if (!exists) {
    try {
      const snap = await getDoc(ref);
      exists = snap.exists();
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }
  }

  if (exists) {
    const { ownerId: _o, leadId: _l, ...updatable } = data;
    try {
      await updateDoc(ref, { ...updatable, updatedAt: serverTimestamp() });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  } else {
    try {
      await setDoc(ref, {
        ...data,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }
}

export async function deleteLeadInFirestore(uid: string, leadId: string): Promise<void> {
  const docId = sanitizeDocId(leadId, 'lead');
  const path = `users/${uid}/leads/${docId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'leads', docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function bulkSyncLeadsInFirestore(
  uid: string,
  nextLeads: Lead[],
  knownExistingIds: Set<string>
): Promise<void> {
  const ops: BatchOp[] = [];
  const nextIds = new Set<string>();

  for (const lead of nextLeads) {
    const { docId, data } = sanitizeLeadPayload(uid, lead);
    if (nextIds.has(docId)) continue;
    nextIds.add(docId);
    const ref = doc(db, 'users', uid, 'leads', docId);
    if (knownExistingIds.has(docId)) {
      const { ownerId: _o, leadId: _l, ...updatable } = data;
      ops.push({
        type: 'update',
        ref,
        data: { ...updatable, updatedAt: serverTimestamp() },
      });
    } else {
      ops.push({
        type: 'set',
        ref,
        data: {
          ...data,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
      });
    }
  }

  for (const existingId of knownExistingIds) {
    if (!nextIds.has(existingId)) {
      ops.push({
        type: 'delete',
        ref: doc(db, 'users', uid, 'leads', existingId),
      });
    }
  }

  if (ops.length > 0) {
    await commitBatchedOps(ops, `users/${uid}/leads`);
  }
}

export async function upsertDeliveryInFirestore(
  uid: string,
  delivery: ClientDelivery,
  knownExistingIds?: Set<string>
): Promise<void> {
  const { docId, data } = sanitizeDeliveryPayload(uid, delivery);
  const path = `users/${uid}/deliveries/${docId}`;
  const ref = doc(db, 'users', uid, 'deliveries', docId);

  let exists = knownExistingIds?.has(docId) ?? false;
  if (!exists) {
    try {
      const snap = await getDoc(ref);
      exists = snap.exists();
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }
  }

  if (exists) {
    const { ownerId: _o, id: _id, ...updatable } = data;
    try {
      await updateDoc(ref, { ...updatable, updatedAt: serverTimestamp() });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  } else {
    try {
      await setDoc(ref, {
        ...data,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }
}

export async function deleteDeliveryInFirestore(uid: string, deliveryId: string): Promise<void> {
  const docId = sanitizeDocId(deliveryId, 'cd');
  const path = `users/${uid}/deliveries/${docId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'deliveries', docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function upsertKpiInFirestore(
  uid: string,
  kpi: WeeklyKpi,
  knownExistingIds?: Set<string>
): Promise<void> {
  const { docId, data } = sanitizeKpiPayload(uid, kpi);
  const path = `users/${uid}/kpis/${docId}`;
  const ref = doc(db, 'users', uid, 'kpis', docId);

  let exists = knownExistingIds?.has(docId) ?? false;
  if (!exists) {
    try {
      const snap = await getDoc(ref);
      exists = snap.exists();
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }
  }

  if (exists) {
    const { ownerId: _o, id: _id, ...updatable } = data;
    try {
      await updateDoc(ref, { ...updatable, updatedAt: serverTimestamp() });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  } else {
    try {
      await setDoc(ref, {
        ...data,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }
}

export async function deleteKpiInFirestore(uid: string, kpiId: string): Promise<void> {
  const docId = sanitizeDocId(kpiId, 'wk');
  const path = `users/${uid}/kpis/${docId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'kpis', docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function upsertPitchKitInFirestore(
  uid: string,
  leadId: string,
  kit: PitchKitState,
  knownExistingIds?: Set<string>
): Promise<void> {
  const { docId, data } = sanitizePitchKitPayload(uid, leadId, kit);
  const path = `users/${uid}/pitchKits/${docId}`;
  const ref = doc(db, 'users', uid, 'pitchKits', docId);

  let exists = knownExistingIds?.has(docId) ?? false;
  if (!exists) {
    try {
      const snap = await getDoc(ref);
      exists = snap.exists();
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }
  }

  if (exists) {
    const { ownerId: _o, leadId: _l, ...updatable } = data;
    try {
      await updateDoc(ref, { ...updatable, updatedAt: serverTimestamp() });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  } else {
    try {
      await setDoc(ref, {
        ...data,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }
}

export async function saveWorkspaceSettingsInFirestore(
  uid: string,
  settings: WorkspaceSettingsData
): Promise<void> {
  const path = `users/${uid}/workspace/settings`;
  const ref = doc(db, 'users', uid, 'workspace', 'settings');
  const sanitized = sanitizeWorkspaceSettingsPayload(uid, settings);

  let exists = false;
  try {
    const snap = await getDoc(ref);
    exists = snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }

  if (exists) {
    const { ownerId: _o, ...updatable } = sanitized;
    try {
      await updateDoc(ref, { ...updatable, updatedAt: serverTimestamp() });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  } else {
    try {
      await setDoc(ref, {
        ...sanitized,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }
}
