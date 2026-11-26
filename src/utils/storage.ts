import { ClientDelivery, Lead, PitchKitState, WeeklyKpi } from '../types';
import {
  STARTER_DELIVERIES,
  STARTER_KPIS,
  STARTER_LEADS,
} from '../data/starterData';

const KEYS = {
  LEADS: 'courselift_leads_v1',
  DELIVERIES: 'courselift_deliveries_v1',
  KPIS: 'courselift_kpis_v1',
  PITCH_KITS: 'courselift_pitchkits_v1',
  ROUTINE: 'courselift_routine_v1',
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage quota exceeded or private browsing fallback
  }
}

export function loadLeads(): Lead[] {
  return safeRead<Lead[]>(KEYS.LEADS, STARTER_LEADS);
}

export function saveLeads(leads: Lead[]): void {
  safeWrite(KEYS.LEADS, leads);
}

export function loadDeliveries(): ClientDelivery[] {
  return safeRead<ClientDelivery[]>(KEYS.DELIVERIES, STARTER_DELIVERIES);
}

export function saveDeliveries(deliveries: ClientDelivery[]): void {
  safeWrite(KEYS.DELIVERIES, deliveries);
}

export function loadWeeklyKpis(): WeeklyKpi[] {
  return safeRead<WeeklyKpi[]>(KEYS.KPIS, STARTER_KPIS);
}

export function saveWeeklyKpis(kpis: WeeklyKpi[]): void {
  safeWrite(KEYS.KPIS, kpis);
}

export function loadPitchKits(): Record<string, PitchKitState> {
  return safeRead<Record<string, PitchKitState>>(KEYS.PITCH_KITS, {});
}

export function savePitchKits(kits: Record<string, PitchKitState>): void {
  safeWrite(KEYS.PITCH_KITS, kits);
}

export function loadRoutineChecked(): Record<string, boolean> {
  return safeRead<Record<string, boolean>>(KEYS.ROUTINE, {});
}

export function saveRoutineChecked(checked: Record<string, boolean>): void {
  safeWrite(KEYS.ROUTINE, checked);
}

export function loadBottleneckNotes(): string {
  return safeRead<string>(
    'courselift_bottleneck_notes_v1',
    'Medical CE and aesthetics founders respond best to Looms showing mobile checkout friction and brand mismatch. Keep 5 custom hero concepts prepped before 6:00 PM PKT.'
  );
}

export function saveBottleneckNotes(notes: string): void {
  safeWrite('courselift_bottleneck_notes_v1', notes);
}

export function loadMonthlyGoal(): number {
  return safeRead<number>('courselift_monthly_goal_v1', 5000);
}

export function saveMonthlyGoal(goal: number): void {
  safeWrite('courselift_monthly_goal_v1', goal);
}

export function loadTheme(): 'dark' | 'light' {
  return safeRead<'dark' | 'light'>('courselift_theme_v1', 'dark');
}

export function saveTheme(theme: 'dark' | 'light'): void {
  safeWrite('courselift_theme_v1', theme);
}

export function loadPortfolioUrl(): string {
  return safeRead<string>('courselift_portfolio_url_v1', '');
}

export function savePortfolioUrl(url: string): void {
  safeWrite('courselift_portfolio_url_v1', url);
}

export function addDaysIso(baseDateIso: string, days: number): string {
  const date = baseDateIso ? new Date(`${baseDateIso}T12:00:00`) : new Date();
  if (Number.isNaN(date.getTime())) {
    const fallback = new Date();
    fallback.setDate(fallback.getDate() + days);
    return fallback.toISOString().slice(0, 10);
  }
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}
