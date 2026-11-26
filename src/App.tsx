import React, { useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import {
  BarChart3,
  BookOpen,
  Briefcase,
  Cloud,
  Download,
  FileSpreadsheet,
  FolderKanban,
  FolderOpen,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Moon,
  Plus,
  Sparkles,
  Sun,
  X,
  Zap,
} from 'lucide-react';
import { BulkImportModal } from './components/BulkImportModal';
import { ClientDeliveryView } from './components/ClientDeliveryView';
import { CommandCenterView } from './components/CommandCenterView';
import { LeadModal } from './components/LeadModal';
import { LeadsPipelineView } from './components/LeadsPipelineView';
import { PitchStudioView } from './components/PitchStudioView';
import { PlaybookView } from './components/PlaybookView';
import { WeeklyKpisView } from './components/WeeklyKpisView';
import { BATCH2_LEADS, createDefaultPitchKit, STARTER_LEADS } from './data/starterData';
import { auth, signInWithGoogle } from './firebase';
import { AppTab, ClientDelivery, Lead, PitchKitState, WeeklyKpi } from './types';
import { exportLeadsToCsv, triggerFileDownload } from './utils/csv';
import {
  bulkSyncLeadsInFirestore,
  deleteDeliveryInFirestore,
  deleteKpiInFirestore,
  deleteLeadInFirestore,
  ensureUserWorkspaceInitialized,
  LocalWorkspaceSnapshot,
  sanitizeDocId,
  saveWorkspaceSettingsInFirestore,
  subscribeToUserWorkspace,
  upsertDeliveryInFirestore,
  upsertKpiInFirestore,
  upsertLeadInFirestore,
  upsertPitchKitInFirestore,
  WorkspaceSettingsData,
} from './utils/firestoreSync';
import {
  loadBottleneckNotes,
  loadDeliveries,
  loadLeads,
  loadMonthlyGoal,
  loadPitchKits,
  loadPortfolioUrl,
  loadRoutineChecked,
  loadTheme,
  loadWeeklyKpis,
  saveBottleneckNotes,
  saveDeliveries,
  saveLeads,
  saveMonthlyGoal,
  savePitchKits,
  savePortfolioUrl,
  saveRoutineChecked,
  saveTheme,
  saveWeeklyKpis,
} from './utils/storage';

interface NoticeBanner {
  id: number;
  tone: 'info' | 'success' | 'warning';
  message: string;
  undoLeads?: Lead[];
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('command');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => loadTheme());

  const [leads, setLeads] = useState<Lead[]>(() => loadLeads());
  const [deliveries, setDeliveries] = useState<ClientDelivery[]>(() => loadDeliveries());
  const [kpis, setKpis] = useState<WeeklyKpi[]>(() => loadWeeklyKpis());
  const [pitchKits, setPitchKits] = useState<Record<string, PitchKitState>>(() => loadPitchKits());
  const [routineChecked, setRoutineChecked] = useState<Record<string, boolean>>(() =>
    loadRoutineChecked()
  );
  const [bottleneckNotes, setBottleneckNotes] = useState<string>(() => loadBottleneckNotes());
  const [monthlyGoal, setMonthlyGoal] = useState<number>(() => loadMonthlyGoal());
  const [portfolioUrl, setPortfolioUrl] = useState<string>(() => loadPortfolioUrl());

  const [selectedLeadId, setSelectedLeadId] = useState<string>(() => {
    const initial = loadLeads();
    return initial[0]?.leadId ?? 'L-001';
  });

  const [leadModalOpen, setLeadModalOpen] = useState(false);
  const [bulkImportOpen, setBulkImportOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [notice, setNotice] = useState<NoticeBanner | null>(null);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [syncError, setSyncError] = useState<Error | null>(null);
  const [dismissCloudPrompt, setDismissCloudPrompt] = useState(false);

  const knownLeadIdsRef = useRef<Set<string>>(new Set());
  const knownDeliveryIdsRef = useRef<Set<string>>(new Set());
  const knownKpiIdsRef = useRef<Set<string>>(new Set());
  const knownPitchKitIdsRef = useRef<Set<string>>(new Set());
  const settingsTimerRef = useRef<number | null>(null);
  const kitTimersRef = useRef<Record<string, number>>({});
  const signInLockRef = useRef(false);

  const localSnapshotRef = useRef<LocalWorkspaceSnapshot>({
    leads,
    deliveries,
    kpis,
    pitchKits,
    settings: {
      monthlyGoal,
      bottleneckNotes,
      routineChecked,
      portfolioUrl,
      theme,
    },
  });

  localSnapshotRef.current = {
    leads,
    deliveries,
    kpis,
    pitchKits,
    settings: {
      monthlyGoal,
      bottleneckNotes,
      routineChecked,
      portfolioUrl,
      theme,
    },
  };

  if (syncError) {
    throw syncError;
  }

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    saveLeads(leads);
  }, [leads]);

  useEffect(() => {
    saveDeliveries(deliveries);
  }, [deliveries]);

  useEffect(() => {
    saveWeeklyKpis(kpis);
  }, [kpis]);

  useEffect(() => {
    savePitchKits(pitchKits);
  }, [pitchKits]);

  useEffect(() => {
    saveRoutineChecked(routineChecked);
  }, [routineChecked]);

  useEffect(() => {
    saveBottleneckNotes(bottleneckNotes);
  }, [bottleneckNotes]);

  useEffect(() => {
    saveMonthlyGoal(monthlyGoal);
  }, [monthlyGoal]);

  useEffect(() => {
    savePortfolioUrl(portfolioUrl);
  }, [portfolioUrl]);

  useEffect(() => {
    let unsubWorkspace: (() => void) | null = null;
    let cancelled = false;

    const unsubAuth = onAuthStateChanged(auth, async (nextUser) => {
      if (unsubWorkspace) {
        unsubWorkspace();
        unsubWorkspace = null;
      }

      setUser(nextUser);
      setAuthReady(true);

      if (!nextUser) {
        knownLeadIdsRef.current = new Set();
        knownDeliveryIdsRef.current = new Set();
        knownKpiIdsRef.current = new Set();
        knownPitchKitIdsRef.current = new Set();
        return;
      }

      try {
        const result = await ensureUserWorkspaceInitialized(
          nextUser,
          localSnapshotRef.current
        );
        if (cancelled) return;

        if (result === 'seeded') {
          setNotice({
            id: Date.now(),
            tone: 'success',
            message: `Cloud sync enabled (${nextUser.email ?? 'Google Account'}). Your leads and data are now saved across devices.`,
          });
        }

        unsubWorkspace = subscribeToUserWorkspace(nextUser.uid, {
          onLeads: (cloudLeads, knownIds) => {
            knownLeadIdsRef.current = knownIds;
            setLeads(cloudLeads);
            setSelectedLeadId((prevId) => {
              if (cloudLeads.some((l) => l.leadId === prevId)) return prevId;
              return cloudLeads[0]?.leadId ?? '';
            });
          },
          onDeliveries: (cloudDeliveries, knownIds) => {
            knownDeliveryIdsRef.current = knownIds;
            setDeliveries(cloudDeliveries);
          },
          onKpis: (cloudKpis, knownIds) => {
            knownKpiIdsRef.current = knownIds;
            setKpis(cloudKpis);
          },
          onPitchKits: (cloudKits, knownIds) => {
            knownPitchKitIdsRef.current = knownIds;
            setPitchKits(cloudKits);
          },
          onSettings: (cloudSettings) => {
            if (!cloudSettings) return;
            setMonthlyGoal(cloudSettings.monthlyGoal);
            setBottleneckNotes(cloudSettings.bottleneckNotes);
            setRoutineChecked(cloudSettings.routineChecked);
            setPortfolioUrl(cloudSettings.portfolioUrl);
            setTheme(cloudSettings.theme);
          },
          onError: (err) => {
            setSyncError(err);
          },
        });
      } catch (err) {
        if (!cancelled) {
          setSyncError(err instanceof Error ? err : new Error(String(err)));
        }
      }
    });

    const handleAuthPopupRace = (event: PromiseRejectionEvent) => {
      const reasonMsg =
        event.reason instanceof Error ? event.reason.message : String(event.reason ?? '');
      if (reasonMsg.includes('Pending promise was never set')) {
        event.preventDefault();
        signInLockRef.current = false;
        setAuthBusy(false);
        if (!auth.currentUser) {
          setNotice({
            id: Date.now(),
            tone: 'info',
            message: 'Google sign-in timed out or popup was interrupted. Please click Sign in with Google again.',
          });
        }
      }
    };
    window.addEventListener('unhandledrejection', handleAuthPopupRace);

    return () => {
      cancelled = true;
      window.removeEventListener('unhandledrejection', handleAuthPopupRace);
      unsubAuth();
      if (unsubWorkspace) unsubWorkspace();
      if (settingsTimerRef.current) window.clearTimeout(settingsTimerRef.current);
      Object.values(kitTimersRef.current).forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const showNotice = (
    message: string,
    tone: 'info' | 'success' | 'warning' = 'info',
    undoLeads?: Lead[]
  ) => {
    setNotice({ id: Date.now(), tone, message, undoLeads });
  };

  const handleGoogleSignIn = async () => {
    if (signInLockRef.current) return;
    signInLockRef.current = true;
    setAuthBusy(true);
    try {
      await signInWithGoogle();
      setDismissCloudPrompt(true);
    } catch (err) {
      const code = (err as { code?: string })?.code ?? '';
      const msg = err instanceof Error ? err.message : 'Google sign-in failed.';
      if (code === 'auth/popup-blocked') {
        showNotice(
          'Sign-in popup was blocked by the browser. Please allow popups for this page and try again.',
          'warning'
        );
      } else if (
        code === 'auth/popup-closed-by-user' ||
        code === 'auth/cancelled-popup-request' ||
        msg.includes('popup-closed-by-user')
      ) {
        showNotice(
          'Google sign-in popup closed before completing. Please click Sign in with Google again.',
          'info'
        );
      } else if (!msg.includes('Pending promise was never set')) {
        showNotice(`Sign-in could not complete: ${msg}`, 'warning');
      }
    } finally {
      signInLockRef.current = false;
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    setAuthBusy(true);
    try {
      await signOut(auth);
      showNotice('Signed out of cloud sync. Local browser cache remains active.', 'info');
    } catch (err) {
      showNotice(
        `Sign-out failed: ${err instanceof Error ? err.message : String(err)}`,
        'warning'
      );
    } finally {
      setAuthBusy(false);
    }
  };

  const scheduleSettingsSync = (patch: Partial<WorkspaceSettingsData>) => {
    if (!user) return;
    const uid = user.uid;
    const current = localSnapshotRef.current.settings;
    const nextSettings: WorkspaceSettingsData = {
      monthlyGoal: patch.monthlyGoal ?? current.monthlyGoal,
      bottleneckNotes: patch.bottleneckNotes ?? current.bottleneckNotes,
      routineChecked: patch.routineChecked ?? current.routineChecked,
      portfolioUrl: patch.portfolioUrl ?? current.portfolioUrl,
      theme: patch.theme ?? current.theme,
      seededStarterData: true,
    };
    if (settingsTimerRef.current) {
      window.clearTimeout(settingsTimerRef.current);
    }
    settingsTimerRef.current = window.setTimeout(() => {
      saveWorkspaceSettingsInFirestore(uid, nextSettings).catch((err) => {
        setSyncError(err instanceof Error ? err : new Error(String(err)));
      });
    }, 300);
  };

  const suggestedNextId = useMemo(() => {
    let maxNum = 0;
    leads.forEach((l) => {
      const m = l.leadId.match(/(\d+)$/);
      if (m) {
        maxNum = Math.max(maxNum, Number(m[1]));
      }
    });
    return `L-${String(maxNum + 1).padStart(3, '0')}`;
  }, [leads]);

  const getKitForLead = (lead: Lead): PitchKitState => {
    return pitchKits[lead.leadId] ?? createDefaultPitchKit(lead);
  };

  const handleUpdatePitchKit = (leadId: string, nextKit: PitchKitState) => {
    setPitchKits((prev) => ({ ...prev, [leadId]: nextKit }));
    if (user) {
      const uid = user.uid;
      if (kitTimersRef.current[leadId]) {
        window.clearTimeout(kitTimersRef.current[leadId]);
      }
      kitTimersRef.current[leadId] = window.setTimeout(() => {
        upsertPitchKitInFirestore(uid, leadId, nextKit, knownPitchKitIdsRef.current).catch(
          (err) => {
            setSyncError(err instanceof Error ? err : new Error(String(err)));
          }
        );
      }, 350);
    }
  };

  const handleSaveLead = (saved: Lead, isNew: boolean) => {
    if (isNew) {
      const normalized = sanitizeDocId(saved.leadId, 'L');
      const exists = leads.some((l) => l.leadId.toLowerCase() === normalized.toLowerCase());
      const finalId = exists ? suggestedNextId : normalized;
      const newLead = { ...saved, leadId: finalId };
      setLeads((prev) => [newLead, ...prev]);
      setSelectedLeadId(finalId);
      showNotice(`Added ${newLead.academyName} (${finalId}) to pipeline.`, 'success');
      if (user) {
        upsertLeadInFirestore(user.uid, newLead, knownLeadIdsRef.current).catch((err) => {
          setSyncError(err instanceof Error ? err : new Error(String(err)));
        });
      }
    } else {
      setLeads((prev) => prev.map((l) => (l.leadId === saved.leadId ? saved : l)));
      showNotice(`Updated ${saved.academyName}.`, 'success');
      if (user) {
        upsertLeadInFirestore(user.uid, saved, knownLeadIdsRef.current).catch((err) => {
          setSyncError(err instanceof Error ? err : new Error(String(err)));
        });
      }
    }
  };

  const handleUpdateLead = (updated: Lead) => {
    setLeads((prev) => prev.map((l) => (l.leadId === updated.leadId ? updated : l)));
    if (user) {
      upsertLeadInFirestore(user.uid, updated, knownLeadIdsRef.current).catch((err) => {
        setSyncError(err instanceof Error ? err : new Error(String(err)));
      });
    }
  };

  const handleDeleteLead = (leadId: string) => {
    const target = leads.find((l) => l.leadId === leadId);
    const snapshot = [...leads];
    const next = leads.filter((l) => l.leadId !== leadId);
    setLeads(next);
    if (selectedLeadId === leadId) {
      setSelectedLeadId(next[0]?.leadId ?? '');
    }
    if (target) {
      showNotice(`Removed ${target.academyName} (${leadId}).`, 'info', snapshot);
    }
    if (user) {
      deleteLeadInFirestore(user.uid, leadId).catch((err) => {
        setSyncError(err instanceof Error ? err : new Error(String(err)));
      });
    }
  };

  const handleExportMasterCsv = () => {
    const dateStamp = new Date().toISOString().slice(0, 10);
    triggerFileDownload(
      `Thinkific-Agency_Leads-Master_${dateStamp}.csv`,
      exportLeadsToCsv(leads)
    );
    showNotice('Exported 17-column Master CSV backup.', 'success');
  };

  const handlePromoteToDelivery = (lead: Lead) => {
    const alreadyExists = deliveries.some(
      (d) => d.clientName.toLowerCase() === lead.academyName.toLowerCase()
    );
    if (alreadyExists) {
      setActiveTab('delivery');
      showNotice(`${lead.academyName} is already in Client Delivery.`, 'info');
      return;
    }

    const newProject: ClientDelivery = {
      id: `cd-${Date.now()}`,
      clientName: lead.academyName,
      packageName: 'Flagship Sales Page Redesign',
      totalPrice: 850,
      depositStatus: 'Invoiced',
      finalStatus: 'Pending',
      platform: 'Thinkific',
      checkoutTested: false,
      draftDueDate: '',
      launchDate: '',
      testimonialLink: '',
    };
    setDeliveries((prev) => [newProject, ...prev]);
    setActiveTab('delivery');
    showNotice(`Created Client Delivery project for ${lead.academyName}.`, 'success');
    if (user) {
      upsertDeliveryInFirestore(user.uid, newProject, knownDeliveryIdsRef.current).catch((err) => {
        setSyncError(err instanceof Error ? err : new Error(String(err)));
      });
    }
  };

  const navItems: {
    id: AppTab;
    label: string;
    folderHint: string;
    icon: React.ComponentType<{ className?: string }>;
    count?: number;
  }[] = [
    {
      id: 'command',
      label: 'Command Center',
      folderHint: '00_Command-Center',
      icon: LayoutDashboard,
    },
    {
      id: 'pipeline',
      label: 'Leads Pipeline',
      folderHint: '02_Leads-And-CSVs',
      icon: FolderKanban,
      count: leads.length,
    },
    {
      id: 'studio',
      label: 'Prospect Audits',
      folderHint: '03_Prospect-Audits',
      icon: Sparkles,
    },
    {
      id: 'delivery',
      label: 'Client Delivery',
      folderHint: '04_Active-Clients',
      icon: Briefcase,
    },
    {
      id: 'kpis',
      label: 'Weekly KPIs',
      folderHint: '00_Weekly-Scorecard',
      icon: BarChart3,
    },
    {
      id: 'playbook',
      label: 'Mining & Playbook',
      folderHint: '01_Templates',
      icon: BookOpen,
    },
  ];

  const activeNav = navItems.find((n) => n.id === activeTab) ?? navItems[0];

  const handleResetStarterData = () => {
    setLeads(STARTER_LEADS);
    setSelectedLeadId(STARTER_LEADS[0].leadId);
    showNotice('Restored the 7 verified starter Thinkific leads.', 'info');
    if (user) {
      bulkSyncLeadsInFirestore(user.uid, STARTER_LEADS, knownLeadIdsRef.current).catch((err) => {
        setSyncError(err instanceof Error ? err : new Error(String(err)));
      });
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-[#0F172A] text-slate-900 dark:text-slate-50">
      {/* Desktop Sidebar (240px) */}
      <aside className="hidden lg:flex lg:w-60 lg:flex-col lg:fixed lg:inset-y-0 bg-white dark:bg-[#131C31] border-r border-slate-200 dark:border-slate-800 justify-between">
        <div>
          {/* Brand + Local Workspace Folder */}
          <div className="px-4 py-4 border-b border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-md bg-indigo-600 flex items-center justify-center text-white shrink-0">
                <Zap className="w-4 h-4 fill-current" />
              </div>
              <span className="text-base font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
                Thinkific OS
              </span>
            </div>
            <div className="px-2.5 py-1.5 rounded bg-slate-100 dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700/80 flex items-center gap-2">
              <FolderOpen className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" />
              <span className="text-[11px] font-mono text-slate-600 dark:text-slate-300 truncate">
                I:\Thinkific-Agency
              </span>
            </div>
          </div>

          <nav className="px-3 py-4 space-y-1" aria-label="Workspace navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-md text-left transition-colors ${
                    active
                      ? 'bg-indigo-50 dark:bg-indigo-950/90 text-indigo-700 dark:text-indigo-200 font-semibold border border-indigo-200 dark:border-indigo-700/60'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#1E293B] font-medium border border-transparent'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        active ? 'text-indigo-600 dark:text-indigo-300' : 'text-slate-400'
                      }`}
                    />
                    <span className="text-xs leading-tight truncate">{item.label}</span>
                  </span>
                  {typeof item.count === 'number' && (
                    <span className="text-[11px] font-mono tabular-nums px-1.5 py-0.5 rounded bg-slate-100 dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 shrink-0">
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer: Account Sync + Next Peak Outreach + Theme Switcher */}
        <div className="p-3.5 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
          {user ? (
            <div className="bg-slate-50 dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700/80 rounded-lg p-2.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Cloud className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span className="text-[11px] font-semibold text-slate-900 dark:text-white truncate">
                    {user.displayName || 'Cloud Synced'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={authBusy}
                  title="Sign out"
                  className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {user.email}
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={authBusy || !authReady}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 rounded-md transition-colors"
            >
              <LogIn className="w-3.5 h-3.5" />
              {authBusy ? 'Connecting...' : 'Sign in to Sync Cloud'}
            </button>
          )}

          <div className="bg-slate-50 dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700/80 rounded-lg p-3 space-y-1">
            <div className="flex items-center gap-2">
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
              <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                Next Peak Outreach
              </span>
            </div>
            <div className="text-sm font-semibold text-slate-900 dark:text-white font-mono">
              6:00 PM PKT
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              US/UK Morning Window
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              const nextTheme = theme === 'dark' ? 'light' : 'dark';
              setTheme(nextTheme);
              scheduleSettingsSync({ theme: nextTheme });
            }}
            className="w-full flex items-center justify-between px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 rounded-md hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
          >
            <span className="flex items-center gap-2">
              {theme === 'dark' ? (
                <Sun className="w-3.5 h-3.5 text-amber-400" />
              ) : (
                <Moon className="w-3.5 h-3.5 text-indigo-600" />
              )}
              {theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}
            </span>
            <span className="font-mono text-[10px] uppercase text-slate-500 dark:text-slate-400">
              {theme}
            </span>
          </button>

          {leads.length === 0 && (
            <button
              type="button"
              onClick={handleResetStarterData}
              className="w-full px-3 py-1.5 text-xs font-medium text-indigo-700 dark:text-indigo-200 bg-indigo-50 dark:bg-indigo-950/70 hover:bg-indigo-100 dark:hover:bg-indigo-900 rounded"
            >
              Load 7 Starter Leads
            </button>
          )}
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/60"
            onClick={() => setMobileNavOpen(false)}
          />
          <div className="relative w-64 max-w-xs bg-white dark:bg-[#131C31] border-r border-slate-200 dark:border-slate-800 flex flex-col justify-between">
            <div>
              <div className="h-16 px-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-md bg-indigo-600 flex items-center justify-center text-white">
                    <Zap className="w-4 h-4 fill-current" />
                  </div>
                  <span className="text-sm font-bold text-slate-900 dark:text-white">
                    Thinkific OS
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(false)}
                  className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  aria-label="Close navigation"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <nav className="p-3 space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileNavOpen(false);
                      }}
                      className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-md text-left text-sm ${
                        active
                          ? 'bg-indigo-50 dark:bg-indigo-950/90 text-indigo-700 dark:text-indigo-200 font-semibold'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1E293B]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {typeof item.count === 'number' && (
                        <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                          {item.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
              {user ? (
                <div className="flex items-center justify-between gap-2 px-3 py-2 bg-slate-50 dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 rounded-md">
                  <span className="text-xs text-slate-700 dark:text-slate-200 truncate">
                    {user.email}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      void handleSignOut();
                      setMobileNavOpen(false);
                    }}
                    className="text-xs font-medium text-indigo-600 dark:text-indigo-400 shrink-0"
                  >
                    Sign out
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    void handleGoogleSignIn();
                    setMobileNavOpen(false);
                  }}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-md"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  Sign in with Google
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  const nextTheme = theme === 'dark' ? 'light' : 'dark';
                  setTheme(nextTheme);
                  scheduleSettingsSync({ theme: nextTheme });
                }}
                className="w-full flex items-center justify-between px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 rounded-md"
              >
                <span className="flex items-center gap-2">
                  {theme === 'dark' ? (
                    <Sun className="w-3.5 h-3.5 text-amber-400" />
                  ) : (
                    <Moon className="w-3.5 h-3.5 text-indigo-600" />
                  )}
                  {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-60 flex flex-col min-w-0">
        {/* Top Bar Contract */}
        <header className="h-16 bg-white dark:bg-[#0F172A] border-b border-slate-200 dark:border-slate-800 px-4 sm:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white rounded-md hover:bg-slate-100 dark:hover:bg-[#1E293B]"
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2.5 text-sm truncate">
              <span className="text-slate-400 dark:text-slate-500 hidden sm:inline font-mono text-xs">
                {activeNav.folderHint}
              </span>
              <span className="text-slate-300 dark:text-slate-700 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <h1 className="font-semibold text-base sm:text-lg text-slate-900 dark:text-white truncate">
                {activeNav.label}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {authReady && !user && (
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={authBusy}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-indigo-700 dark:text-indigo-200 bg-indigo-50 dark:bg-indigo-950/70 border border-indigo-200 dark:border-indigo-700/70 rounded-md hover:bg-indigo-100 dark:hover:bg-indigo-900 transition-colors whitespace-nowrap shrink-0"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign in to Sync</span>
                <span className="sm:hidden">Sign in</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setBulkImportOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#1E293B] border border-slate-300 dark:border-slate-700 rounded-md hover:bg-slate-50 dark:hover:bg-[#273549] transition-colors whitespace-nowrap shrink-0"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              Import CSV
            </button>
            <button
              type="button"
              onClick={handleExportMasterCsv}
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-emerald-700 dark:text-emerald-400 bg-white dark:bg-[#1E293B] border border-emerald-500/60 dark:border-emerald-500/70 rounded-md hover:bg-emerald-50 dark:hover:bg-emerald-950/50 transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              Export Master CSV
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingLead(null);
                setLeadModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-500 transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Lead
            </button>
          </div>
        </header>

        {/* Workspace Viewport */}
        <main className="flex-1 p-4 sm:p-8 max-w-[1440px] w-full mx-auto space-y-5">
          {/* Cloud Sync Prompt When Signed Out */}
          {authReady && !user && !dismissCloudPrompt && (
            <div className="bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800/70 rounded-lg px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2.5 text-indigo-900 dark:text-indigo-100">
                <Cloud className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                <span>
                  Sign in with Google to save updated leads, audits, deliveries, and KPIs to the cloud across sessions and devices.
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={authBusy}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-md transition-colors"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  {authBusy ? 'Signing in...' : 'Sign in with Google'}
                </button>
                <button
                  type="button"
                  onClick={() => setDismissCloudPrompt(true)}
                  className="p-1 text-indigo-500 hover:text-indigo-800 dark:text-indigo-300 dark:hover:text-white"
                  aria-label="Dismiss cloud sync prompt"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Contextual Notice / Undo Banner */}
          {notice && (
            <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 rounded-lg px-4 py-3 flex items-center justify-between gap-4 text-xs">
              <span className="text-slate-700 dark:text-slate-200">{notice.message}</span>
              <div className="flex items-center gap-3 shrink-0">
                {notice.undoLeads && (
                  <button
                    type="button"
                    onClick={() => {
                      const restored = notice.undoLeads!;
                      setLeads(restored);
                      setNotice(null);
                      if (user) {
                        bulkSyncLeadsInFirestore(user.uid, restored, knownLeadIdsRef.current).catch(
                          (err) => {
                            setSyncError(err instanceof Error ? err : new Error(String(err)));
                          }
                        );
                      }
                    }}
                    className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    Undo
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setNotice(null)}
                  className="text-slate-400 hover:text-slate-700 dark:hover:text-white"
                  aria-label="Dismiss notification"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {activeTab === 'command' && (
            <CommandCenterView
              leads={leads}
              deliveries={deliveries}
              kpis={kpis}
              routineChecked={routineChecked}
              onToggleRoutine={(taskId) => {
                const next = { ...routineChecked, [taskId]: !routineChecked[taskId] };
                setRoutineChecked(next);
                scheduleSettingsSync({ routineChecked: next });
              }}
              onResetRoutine={() => {
                setRoutineChecked({});
                scheduleSettingsSync({ routineChecked: {} });
              }}
              bottleneckNotes={bottleneckNotes}
              onChangeBottleneckNotes={(notes) => {
                setBottleneckNotes(notes);
                scheduleSettingsSync({ bottleneckNotes: notes });
              }}
              monthlyGoal={monthlyGoal}
              onChangeMonthlyGoal={(goal) => {
                setMonthlyGoal(goal);
                scheduleSettingsSync({ monthlyGoal: goal });
              }}
              onUpdateLead={handleUpdateLead}
              onOpenPitchKit={(leadId) => {
                setSelectedLeadId(leadId);
                setActiveTab('studio');
              }}
              onGoToPipeline={() => setActiveTab('pipeline')}
            />
          )}

          {activeTab === 'pipeline' && (
            <LeadsPipelineView
              leads={leads}
              onUpdateLead={handleUpdateLead}
              onDeleteLead={handleDeleteLead}
              onOpenModalForNew={() => {
                setEditingLead(null);
                setLeadModalOpen(true);
              }}
              onOpenModalForEdit={(lead) => {
                setEditingLead(lead);
                setLeadModalOpen(true);
              }}
              onOpenPitchKit={(leadId) => {
                setSelectedLeadId(leadId);
                setActiveTab('studio');
              }}
              onExportCsv={handleExportMasterCsv}
              onTriggerImportCsv={() => setBulkImportOpen(true)}
              onPromoteToDelivery={handlePromoteToDelivery}
              batch2LoadedCount={
                BATCH2_LEADS.filter((b) =>
                  leads.some((l) => l.leadId.toLowerCase() === b.leadId.toLowerCase())
                ).length
              }
              onLoadBatch2={() => {
                const existingIds = new Set(leads.map((l) => l.leadId.toLowerCase()));
                const toAdd = BATCH2_LEADS.filter(
                  (b) => !existingIds.has(b.leadId.toLowerCase())
                );
                if (toAdd.length === 0) {
                  showNotice('All 10 Batch 2 leads are already in your pipeline.', 'info');
                  return;
                }
                const nextLeads = [...leads, ...toAdd];
                setLeads(nextLeads);
                showNotice(
                  `Loaded ${toAdd.length} new $1,000+ Thinkific leads (L-008 to L-017).`,
                  'success'
                );
                if (user) {
                  bulkSyncLeadsInFirestore(user.uid, nextLeads, knownLeadIdsRef.current).catch(
                    (err) => {
                      setSyncError(err instanceof Error ? err : new Error(String(err)));
                    }
                  );
                }
              }}
              onDownloadBatch2Csv={() => {
                triggerFileDownload(
                  '2026-11_Batch2_HighTicket_Leads.csv',
                  exportLeadsToCsv(BATCH2_LEADS)
                );
                showNotice(
                  'Downloaded 2026-11_Batch2_HighTicket_Leads.csv for 02_Leads-And-CSVs.',
                  'success'
                );
              }}
            />
          )}

          {activeTab === 'studio' && (
            <PitchStudioView
              leads={leads}
              selectedLeadId={selectedLeadId}
              onSelectLeadId={setSelectedLeadId}
              pitchKits={pitchKits}
              onUpdatePitchKit={handleUpdatePitchKit}
              getKitForLead={getKitForLead}
              onUpdateLead={handleUpdateLead}
              portfolioUrl={portfolioUrl}
              onChangePortfolioUrl={(url) => {
                setPortfolioUrl(url);
                scheduleSettingsSync({ portfolioUrl: url });
              }}
            />
          )}

          {activeTab === 'delivery' && (
            <ClientDeliveryView
              deliveries={deliveries}
              onAddDelivery={(item) => {
                setDeliveries((prev) => [item, ...prev]);
                if (user) {
                  upsertDeliveryInFirestore(user.uid, item, knownDeliveryIdsRef.current).catch(
                    (err) => {
                      setSyncError(err instanceof Error ? err : new Error(String(err)));
                    }
                  );
                }
              }}
              onUpdateDelivery={(item) => {
                setDeliveries((prev) => prev.map((d) => (d.id === item.id ? item : d)));
                if (user) {
                  upsertDeliveryInFirestore(user.uid, item, knownDeliveryIdsRef.current).catch(
                    (err) => {
                      setSyncError(err instanceof Error ? err : new Error(String(err)));
                    }
                  );
                }
              }}
              onDeleteDelivery={(id) => {
                setDeliveries((prev) => prev.filter((d) => d.id !== id));
                if (user) {
                  deleteDeliveryInFirestore(user.uid, id).catch((err) => {
                    setSyncError(err instanceof Error ? err : new Error(String(err)));
                  });
                }
              }}
            />
          )}

          {activeTab === 'kpis' && (
            <WeeklyKpisView
              kpis={kpis}
              onAddWeek={(wk) => {
                setKpis((prev) => [wk, ...prev]);
                if (user) {
                  upsertKpiInFirestore(user.uid, wk, knownKpiIdsRef.current).catch((err) => {
                    setSyncError(err instanceof Error ? err : new Error(String(err)));
                  });
                }
              }}
              onUpdateWeek={(wk) => {
                setKpis((prev) => prev.map((item) => (item.id === wk.id ? wk : item)));
                if (user) {
                  upsertKpiInFirestore(user.uid, wk, knownKpiIdsRef.current).catch((err) => {
                    setSyncError(err instanceof Error ? err : new Error(String(err)));
                  });
                }
              }}
              onDeleteWeek={(id) => {
                setKpis((prev) => prev.filter((item) => item.id !== id));
                if (user) {
                  deleteKpiInFirestore(user.uid, id).catch((err) => {
                    setSyncError(err instanceof Error ? err : new Error(String(err)));
                  });
                }
              }}
              routineChecked={routineChecked}
              onToggleRoutine={(taskId) => {
                const next = { ...routineChecked, [taskId]: !routineChecked[taskId] };
                setRoutineChecked(next);
                scheduleSettingsSync({ routineChecked: next });
              }}
              onResetRoutine={() => {
                setRoutineChecked({});
                scheduleSettingsSync({ routineChecked: {} });
              }}
            />
          )}

          {activeTab === 'playbook' && (
            <PlaybookView onTriggerImportCsv={() => setBulkImportOpen(true)} />
          )}
        </main>
      </div>

      {/* Add / Edit Lead Modal */}
      <LeadModal
        isOpen={leadModalOpen}
        initialLead={editingLead}
        suggestedId={suggestedNextId}
        onClose={() => setLeadModalOpen(false)}
        onSave={handleSaveLead}
      />

      {/* Bulk Multi-CSV & Folder Import Modal */}
      <BulkImportModal
        isOpen={bulkImportOpen}
        existingLeads={leads}
        onClose={() => setBulkImportOpen(false)}
        onCommitImport={(nextLeads, summaryMessage) => {
          const previousSnapshot = [...leads];
          setLeads(nextLeads);
          if (!selectedLeadId && nextLeads[0]) {
            setSelectedLeadId(nextLeads[0].leadId);
          }
          setActiveTab('pipeline');
          showNotice(summaryMessage, 'success', previousSnapshot);
          if (user) {
            bulkSyncLeadsInFirestore(user.uid, nextLeads, knownLeadIdsRef.current).catch((err) => {
              setSyncError(err instanceof Error ? err : new Error(String(err)));
            });
          }
        }}
      />
    </div>
  );
}
