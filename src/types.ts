export type LeadStatus =
  | '1 - To Audit'
  | '2 - Ready to Pitch'
  | '3 - Pitched (Day 1)'
  | '4 - Follow-Up Sent'
  | '5 - Replied / Interested'
  | '6 - Call Booked'
  | '7 - Proposal / Invoice Sent'
  | '8 - Closed Won'
  | '9 - Closed Lost / No Reply';

export const LEAD_STATUSES: LeadStatus[] = [
  '1 - To Audit',
  '2 - Ready to Pitch',
  '3 - Pitched (Day 1)',
  '4 - Follow-Up Sent',
  '5 - Replied / Interested',
  '6 - Call Booked',
  '7 - Proposal / Invoice Sent',
  '8 - Closed Won',
  '9 - Closed Lost / No Reply',
];

export interface Lead {
  leadId: string;
  academyName: string;
  niche: string;
  coursePrice: number;
  thinkificUrl: string;
  mainSiteUrl: string;
  founderName: string;
  email: string;
  socialHandle: string;
  mainDesignFlaw: string;
  figmaLink: string;
  loomLink: string;
  status: LeadStatus;
  firstSentDate: string;
  followUpCount: number;
  nextActionDate: string;
  notes: string;
}

export type PaymentStatus = 'Pending' | 'Invoiced' | 'Paid';
export type BuildPlatform = 'Thinkific' | 'Framer' | 'Webflow' | 'WordPress';

export interface ClientDelivery {
  id: string;
  clientName: string;
  packageName: string;
  totalPrice: number;
  depositStatus: PaymentStatus;
  finalStatus: PaymentStatus;
  platform: BuildPlatform;
  checkoutTested: boolean;
  draftDueDate: string;
  launchDate: string;
  testimonialLink: string;
}

export interface WeeklyKpi {
  id: string;
  weekStarting: string;
  leadsAdded: number;
  newLoomsSent: number;
  followUpsSent: number;
  replies: number;
  callsBooked: number;
  dealsClosed: number;
  revenue: number;
}

export type HeroThemeId = 'clinical-slate' | 'editorial-ivory' | 'executive-navy' | 'obsidian-gold';

export interface HeroMockupConfig {
  eyebrow: string;
  headline: string;
  subheadline: string;
  primaryCta: string;
  secondaryCta: string;
  proofLine: string;
  bulletOne: string;
  bulletTwo: string;
  bulletThree: string;
  theme: HeroThemeId;
  courseLabel: string;
  tierComparison?: string;
}

export type AuditPillarId = 'aboveFold' | 'mobileUx' | 'packaging' | 'curriculum';
export type AuditCheckStatus = 'untested' | 'issue' | 'pass';

export interface ThinkificChecklistDefinition {
  id: string;
  pillar: AuditPillarId;
  pillarLabel: string;
  title: string;
  criteria: string;
}

export interface AuditItem {
  id: string;
  label: string;
  detail: string;
  severity: 'High' | 'Medium';
  checked: boolean;
}

export interface PitchKitState {
  auditItems: AuditItem[];
  pitchAngle: string;
  hero: HeroMockupConfig;
  checklistStatus?: Record<string, AuditCheckStatus>;
}

export type AppTab = 'command' | 'pipeline' | 'studio' | 'delivery' | 'kpis' | 'playbook';
