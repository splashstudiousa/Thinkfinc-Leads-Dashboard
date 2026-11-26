import { ClientDelivery, Lead, PitchKitState, WeeklyKpi } from '../types';

export const STARTER_LEADS: Lead[] = [
  {
    leadId: 'L-001',
    academyName: 'The Center For Permanent and Corrective Cosmetics',
    niche: 'PMU / Beauty',
    coursePrice: 2500,
    thinkificUrl: 'Search: "The Center For Permanent and Corrective Cosmetics" site:thinkific.com',
    mainSiteUrl: 'https://www.cfpacc.com',
    founderName: 'Krista Thompson',
    email: 'Book@cfpacc.com',
    socialHandle: 'IG: @microblade_miami_ftlauderdale',
    mainDesignFlaw: 'Expired 00:00:00 countdown timer, copy typos, stock Thinkific layout on $2,500-$4,500 courses',
    figmaLink: '',
    loomLink: '',
    status: '1 - To Audit',
    firstSentDate: '',
    followUpCount: 0,
    nextActionDate: '',
    notes: 'Easiest first outreach - email already public. Note: Krista has web design background, frame politely as done-for-you conversion polish.',
  },
  {
    leadId: 'L-002',
    academyName: 'Injectables EDU',
    niche: 'Med Spa / Aesthetics',
    coursePrice: 1325,
    thinkificUrl: 'https://injectablesedu.thinkific.com',
    mainSiteUrl: 'https://injectablesedu.com',
    founderName: 'Suzanne & Cassie',
    email: 'Check injectablesedu.com contact page',
    socialHandle: 'Search LinkedIn: Injectables EDU',
    mainDesignFlaw: 'Brand mismatch between main site and Thinkific catalog; sells $1,325 bundle & $6,800 mentorship',
    figmaLink: '',
    loomLink: '',
    status: '1 - To Audit',
    firstSentDate: '',
    followUpCount: 0,
    nextActionDate: '',
    notes: 'High-revenue academy; seamless brand bridge between injectablesedu.com and Thinkific checkout.',
  },
  {
    leadId: 'L-003',
    academyName: 'Rock On Success Academy',
    niche: 'Career / Executive Coaching',
    coursePrice: 3000,
    thinkificUrl: 'Search: "Rock On Success" site:thinkific.com',
    mainSiteUrl: 'https://www.rockonsuccess.com',
    founderName: 'Pat Roque',
    email: 'Check rockonsuccess.com contact page',
    socialHandle: 'Search LinkedIn: Pat Roque Rock On Success',
    mainDesignFlaw: '2023 copyright footer, outdated 2023 dates in copy, cluttered text on $3,000-$6,000 offers',
    figmaLink: '',
    loomLink: '',
    status: '1 - To Audit',
    firstSentDate: '',
    followUpCount: 0,
    nextActionDate: '',
    notes: 'Strong B2B / executive positioning angle.',
  },
  {
    leadId: 'L-004',
    academyName: 'Book Writing with Karen Rowe',
    niche: 'Author / Publishing',
    coursePrice: 997,
    thinkificUrl: 'Search: "Book Writing with Karen Rowe" site:thinkific.com',
    mainSiteUrl: 'http://bookwritingmaster.com',
    founderName: 'Karen Rowe',
    email: 'Check site contact page',
    socialHandle: 'Search LinkedIn: Karen Rowe book writing',
    mainDesignFlaw: 'Powered By Thinkific footer, broken timer text, plain template for $997 course',
    figmaLink: '',
    loomLink: '',
    status: '1 - To Audit',
    firstSentDate: '',
    followUpCount: 0,
    nextActionDate: '',
    notes: 'Great testimonial quotes already on page to highlight above the fold.',
  },
  {
    leadId: 'L-005',
    academyName: 'BizChix Academy',
    niche: 'Business Operations',
    coursePrice: 997,
    thinkificUrl: 'Search: "BizChix Academy" site:thinkific.com',
    mainSiteUrl: 'https://NatalieMBA.com',
    founderName: 'Natalie',
    email: 'Check NatalieMBA.com contact page',
    socialHandle: 'Search LinkedIn: Natalie BizChix',
    mainDesignFlaw: 'Repetitive all-caps CTAs and generic blocks on $997 hiring course',
    figmaLink: '',
    loomLink: '',
    status: '1 - To Audit',
    firstSentDate: '',
    followUpCount: 0,
    nextActionDate: '',
    notes: 'Clean brand with high-ticket B2B offer (Your Next Best Hire).',
  },
  {
    leadId: 'L-006',
    academyName: 'Brands On Brands Pro',
    niche: 'Personal Branding',
    coursePrice: 1997,
    thinkificUrl: 'Search: "Brands On Brands" "Brandon Birkmeyer" site:thinkific.com',
    mainSiteUrl: 'https://www.brandsonbrands.com',
    founderName: 'Brandon Birkmeyer',
    email: 'Check brandsonbrands.com contact page',
    socialHandle: 'Search LinkedIn: Brandon Birkmeyer',
    mainDesignFlaw: 'Long wall-of-text bullet list despite Fortune-100 branding authority',
    figmaLink: '',
    loomLink: '',
    status: '1 - To Audit',
    firstSentDate: '',
    followUpCount: 0,
    nextActionDate: '',
    notes: 'Pitch premium visual hierarchy matching his Fortune-100 branding expertise.',
  },
  {
    leadId: 'L-007',
    academyName: 'First Five EMS Education',
    niche: 'Medical / EMT Training',
    coursePrice: 2100,
    thinkificUrl: 'Search: "First Five EMS" site:thinkific.com',
    mainSiteUrl: '',
    founderName: 'Director / Admissions',
    email: 'Check main site contact page',
    socialHandle: 'Search LinkedIn: First Five EMS Education',
    mainDesignFlaw: 'Visible typos (cerifited/Usally) and basic bullet layout on $2,100 tuition',
    figmaLink: '',
    loomLink: '',
    status: '1 - To Audit',
    firstSentDate: '',
    followUpCount: 0,
    nextActionDate: '',
    notes: 'Local Chicagoland high-ticket certification program.',
  },
];

export const BATCH2_LEADS: Lead[] = [
  {
    leadId: 'L-008',
    academyName: 'AANE Neurodiverse Couples Institute',
    niche: 'Therapy / Clinical Certification',
    coursePrice: 1500,
    thinkificUrl: 'Search: "AANE Neurodiverse Couples Institute" site:thinkific.com',
    mainSiteUrl: 'https://aane.org',
    founderName: 'Grace Myhill & Dania Jekel',
    email: 'institute@aane.org',
    socialHandle: 'Search LinkedIn: AANE Neurodiverse Couples Institute',
    mainDesignFlaw: 'Brand disconnect between aane.org and Thinkific catalog; $1,500-$1,750 certifications lack CE trust strip and bundle comparison',
    figmaLink: '',
    loomLink: '',
    status: '1 - To Audit',
    firstSentDate: '',
    followUpCount: 0,
    nextActionDate: '',
    notes: 'Certification 201 ($1,500) + Training 101/201 bundle ($1,750); public email verified.',
  },
  {
    leadId: 'L-009',
    academyName: 'AFCN Learning Institute',
    niche: 'Medical / Nursing CE',
    coursePrice: 1950,
    thinkificUrl: 'Search: "AFCN Learning Institute" site:thinkific.com',
    mainSiteUrl: 'https://advancedfootnurse.com',
    founderName: 'Janis MacDonald',
    email: 'info@advancedfootnurse.com',
    socialHandle: 'Search LinkedIn: AFCN Learning Institute',
    mainDesignFlaw: 'CNA-accredited hybrid training and included tool kit value buried in plain Thinkific blocks; weak 375px mobile hero proof',
    figmaLink: '',
    loomLink: '',
    status: '1 - To Audit',
    firstSentDate: '',
    followUpCount: 0,
    nextActionDate: '',
    notes: 'Advanced Foot Care Nurse Course ($1,950 CAD + HST); direct founder email public.',
  },
  {
    leadId: 'L-010',
    academyName: 'FEA Academy (Master Abaqus FEA)',
    niche: 'Engineering / Technical Training',
    coursePrice: 1500,
    thinkificUrl: 'Search: "Master Abaqus FEA" site:thinkific.com',
    mainSiteUrl: 'https://www.fea-academy.com',
    founderName: 'Dominique Madier',
    email: 'dominique.madier@fea-academy.com',
    socialHandle: 'Search LinkedIn: Dominique Madier FEA Academy',
    mainDesignFlaw: 'High-value engineering authority undersold by dense Thinkific text; missing corporate B2B group quote calculator',
    figmaLink: '',
    loomLink: '',
    status: '1 - To Audit',
    firstSentDate: '',
    followUpCount: 0,
    nextActionDate: '',
    notes: 'Master Abaqus FEA ($1,500); B2B engineering firms buy multiple seats.',
  },
  {
    leadId: 'L-011',
    academyName: 'EMDR Professional Training',
    niche: 'Mental Health / Clinician CE',
    coursePrice: 1500,
    thinkificUrl: 'Search: "EMDR Professional Training" site:thinkific.com',
    mainSiteUrl: 'https://www.emdrprofessionaltraining.com',
    founderName: 'Training Admissions',
    email: 'info@emdrprofessionaltraining.com',
    socialHandle: 'Search LinkedIn: EMDR Professional Training',
    mainDesignFlaw: 'Multi-part clinical tracks ($1,500-$2,000) lack side-by-side tier comparison and above-the-fold CE accreditation strip',
    figmaLink: '',
    loomLink: '',
    status: '1 - To Audit',
    firstSentDate: '',
    followUpCount: 0,
    nextActionDate: '',
    notes: 'Sells $1,500-$2,000 virtual & live clinician cohorts; direct email verified.',
  },
  {
    leadId: 'L-012',
    academyName: 'Julie Rosen EMDR Training',
    niche: 'Mental Health / EMDR Training',
    coursePrice: 1200,
    thinkificUrl: 'Search: "Julie Rosen" EMDR site:thinkific.com',
    mainSiteUrl: 'https://www.julierosenlcsw.com',
    founderName: 'Julie Adler Rosen, LCSW',
    email: 'Check julierosenlcsw.com contact page',
    socialHandle: 'Search LinkedIn: Julie Adler Rosen LCSW',
    mainDesignFlaw: 'Warm clinical credibility on main practice site drops onto generic Thinkific sales page without sample syllabus previews',
    figmaLink: '',
    loomLink: '',
    status: '1 - To Audit',
    firstSentDate: '',
    followUpCount: 0,
    nextActionDate: '',
    notes: 'EMDR Basic Training priced at $1,200; clean brand-bridge pitch.',
  },
  {
    leadId: 'L-013',
    academyName: 'SomaSensing Certification',
    niche: 'Wellness / Movement Certification',
    coursePrice: 1800,
    thinkificUrl: 'Search: "SomaSensing" site:thinkific.com',
    mainSiteUrl: 'Verify via Google',
    founderName: 'Certification Team',
    email: 'bodysensing@gmail.com',
    socialHandle: 'Search IG: SomaSensing',
    mainDesignFlaw: 'High-ticket $1,800 certification uses stock Thinkific layout with unclear tier comparison and pre-checkout policy framing',
    figmaLink: '',
    loomLink: '',
    status: '1 - To Audit',
    firstSentDate: '',
    followUpCount: 0,
    nextActionDate: '',
    notes: 'Priced at $1,800 (regular $2,500); direct email found on Thinkific page.',
  },
  {
    leadId: 'L-014',
    academyName: 'Dulce Lash Artistry (DLA Pro Academy)',
    niche: 'Beauty / Lash Certification',
    coursePrice: 1000,
    thinkificUrl: 'Search: "Dulce Lash Artistry" site:thinkific.com',
    mainSiteUrl: 'https://dlaproacademy.com',
    founderName: 'Academy Director',
    email: 'info@dulcelashartistry.com',
    socialHandle: 'Search IG: @dulcelashartistry',
    mainDesignFlaw: 'Visual beauty brand needs editorial polish; stock Thinkific blocks hurt $1,000 hands-on lash course conversion',
    figmaLink: '',
    loomLink: '',
    status: '1 - To Audit',
    firstSentDate: '',
    followUpCount: 0,
    nextActionDate: '',
    notes: 'Classic lash certification ($1,000); public academy email verified.',
  },
  {
    leadId: 'L-015',
    academyName: 'Behavioral Tech Institute',
    niche: 'Clinical / DBT Training',
    coursePrice: 1000,
    thinkificUrl: 'Search: "Behavioral Tech" site:thinkific.com',
    mainSiteUrl: 'https://behavioraltech.org',
    founderName: 'Training Operations',
    email: 'support@behavioraltech.org',
    socialHandle: 'Search LinkedIn: Behavioral Tech Institute',
    mainDesignFlaw: 'Institutional buyer flow relies on legacy portal handoff; needs employer reimbursement brochure & group quote CTA',
    figmaLink: '',
    loomLink: '',
    status: '1 - To Audit',
    firstSentDate: '',
    followUpCount: 0,
    nextActionDate: '',
    notes: 'Programs start with $1,000+ deposit; high institutional B2B budget.',
  },
  {
    leadId: 'L-016',
    academyName: 'Seaways Training (SchoolWays)',
    niche: 'Trades / Marine Certification',
    coursePrice: 1000,
    thinkificUrl: 'Search: "Seaways Training" site:thinkific.com',
    mainSiteUrl: 'Search: Seaways Training Australia',
    founderName: 'Training Director',
    email: 'admin@seaways.net.au',
    socialHandle: 'Search LinkedIn: Seaways Training',
    mainDesignFlaw: 'Practical marine certification value hidden in generic text lists; needs clear licensing outcomes and mobile-first syllabus view',
    figmaLink: '',
    loomLink: '',
    status: '1 - To Audit',
    firstSentDate: '',
    followUpCount: 0,
    nextActionDate: '',
    notes: 'Marine training courses ($1,000 AUD); direct admin email public.',
  },
  {
    leadId: 'L-017',
    academyName: 'We Habilitate (CHWDC)',
    niche: 'Healthcare / CHW Training',
    coursePrice: 1500,
    thinkificUrl: 'https://wehab.thinkific.com',
    mainSiteUrl: 'https://wehab.thinkific.com',
    founderName: 'Claude Gracy Jr.',
    email: 'Verify via wehab.thinkific.com',
    socialHandle: 'Search LinkedIn: Claude Gracy Jr We Habilitate',
    mainDesignFlaw: '12-week cohort ($1,500 tuition + books) needs structured cohort timeline, FAQ accordion, and sticky mobile enroll bar',
    figmaLink: '',
    loomLink: '',
    status: '1 - To Audit',
    firstSentDate: '',
    followUpCount: 0,
    nextActionDate: '',
    notes: 'Community Health Worker Digital Training Program ($1,500 tuition).',
  },
];

export const STARTER_DELIVERIES: ClientDelivery[] = [];

export const STARTER_KPIS: WeeklyKpi[] = [
  {
    id: 'wk-initial',
    weekStarting: new Date().toISOString().slice(0, 10),
    leadsAdded: 7,
    newLoomsSent: 0,
    followUpsSent: 0,
    replies: 0,
    callsBooked: 0,
    dealsClosed: 0,
    revenue: 0,
  },
];

const CUSTOM_KITS: Record<string, PitchKitState> = {
  'L-001': {
    pitchAngle:
      'Krista has a background in web design—do NOT critique her taste. Frame this as a done-for-you conversion polish to remove an expired 00:00:00 timer and align her $2,500 Lip Blush sales page with her studio authority.',
    auditItems: [
      {
        id: 'a1',
        label: 'Expired Urgency Timer (0 Days; 00 Hours)',
        detail: 'A frozen countdown timer on a $2,500–$4,500 PMU certification signals an abandoned page to high-ticket buyers.',
        severity: 'High',
        checked: true,
      },
      {
        id: 'a2',
        label: 'Above-the-Fold Trust & Credential Gap',
        detail: 'Clinical aesthetics buyers expect state licensing clarity, instructor credentials, and student work results before scrolling.',
        severity: 'High',
        checked: true,
      },
      {
        id: 'a3',
        label: 'Minor Copy Typos & Stock Thinkific Spacing',
        detail: 'Unstyled default Thinkific blocks create visual friction between her polished cfpacc.com main brand and checkout.',
        severity: 'Medium',
        checked: true,
      },
    ],
    hero: {
      eyebrow: 'Accredited PMU Certification · Miami & Online',
      headline: 'Master Corrective Lip Blush & Build a $2,500+ Procedure Menu',
      subheadline:
        'Step-by-step clinical video training, pigment color theory, and live correction case studies taught by Krista Thompson.',
      primaryCta: 'Enroll in Lip Blush Certification — $2,500',
      secondaryCta: 'View Full 8-Module Curriculum',
      proofLine: 'Licensed PMU Training · Lifetime Curriculum Access · Starter Kit Guidance Included',
      bulletOne: 'High-definition macro needle depth & stretch technique demonstrations',
      bulletTwo: 'Fitzpatrick skin-tone pigment matching & neutralizer protocols',
      bulletThree: 'Direct instructor feedback + certificate of completion',
      theme: 'editorial-ivory',
      courseLabel: 'Online Lip Blush Training Course',
    },
    checklistStatus: {
      'af-value': 'issue',
      'af-proof': 'issue',
      'af-logo': 'issue',
      'mob-widgets': 'issue',
      'mob-sticky': 'issue',
      'mob-targets': 'untested',
      'pkg-tiers': 'issue',
      'pkg-coupons': 'untested',
      'pkg-policy': 'issue',
      'cur-syllabus': 'issue',
      'cur-capture': 'issue',
    },
  },
  'L-002': {
    pitchAngle:
      'Bridge the visual drop-off between their polished main brand (injectablesedu.com) and their stock Thinkific course catalog ($1,325 bundles & $6,800 Mentorship Cohort).',
    auditItems: [
      {
        id: 'a1',
        label: 'Main Site to Thinkific Brand Mismatch',
        detail: 'Clicking Enroll sends medical professionals from injectablesedu.com onto a generic Thinkific template, breaking visual continuity.',
        severity: 'High',
        checked: true,
      },
      {
        id: 'a2',
        label: 'Under-Presented $6,800 Mentorship Value Stack',
        detail: 'High-ticket clinical cohorts require clear ROI breakdown, CME/CE eligibility clarity, and practitioner testimonials above the fold.',
        severity: 'High',
        checked: true,
      },
      {
        id: 'a3',
        label: 'Dense Curriculum Accordion Without Visual Anchors',
        detail: 'Splitting modules into scannable outcome cards reduces hesitation for busy nurse injectors and physicians.',
        severity: 'Medium',
        checked: true,
      },
    ],
    hero: {
      eyebrow: 'Clinical Aesthetics Training · For NPs, RNs & Physicians',
      headline: 'Confident, Safe & Profitable Aesthetic Injecting—Without Guesswork',
      subheadline:
        'Evidence-based neurotoxin, dermal filler, and practice-growth training led by Suzanne & Cassie.',
      primaryCta: 'Join the Certification Track — $1,325',
      secondaryCta: 'Explore $6,800 Alumni Mentorship',
      proofLine: 'Trusted by 1,200+ Medical Aesthetics Providers · Anatomy-First Curriculum',
      bulletOne: 'Facial anatomy & vascular complication prevention protocols',
      bulletTwo: 'Consultation scripts and treatment pricing templates',
      bulletThree: 'Direct pathway to live hands-on clinical mentorship',
      theme: 'clinical-slate',
      courseLabel: 'Injectables Clinical Bundle',
    },
  },
  'L-003': {
    pitchAngle:
      'Highlight the trust leak of 2023 copyright footers and stale 2023 dates on $3,000–$6,000 executive programs—instant easy win to modernize before Q1 corporate budgets.',
    auditItems: [
      {
        id: 'a1',
        label: 'Outdated 2023 Dates & Copyright Footer',
        detail: 'Executives paying $3,000+ notice stale 2023 timestamps immediately and wonder if the cohort is still active.',
        severity: 'High',
        checked: true,
      },
      {
        id: 'a2',
        label: 'Text-Heavy Above-the-Fold Hero',
        detail: 'Dense paragraphs hide Pat Roque’s executive coaching outcomes and corporate credibility.',
        severity: 'High',
        checked: true,
      },
      {
        id: 'a3',
        label: 'Missing Executive Outcome Metrics',
        detail: 'Surfacing promotion timelines, compensation jumps, and client logos right next to the primary CTA accelerates B2B signups.',
        severity: 'Medium',
        checked: true,
      },
    ],
    hero: {
      eyebrow: 'Executive Career Acceleration · Led by Pat Roque',
      headline: 'Land Your Next VP or Director Role Without Endless Cold Applications',
      subheadline:
        'A structured executive positioning, negotiation, and leadership visibility system for senior professionals.',
      primaryCta: 'Apply for Career CPR — $3,000',
      secondaryCta: 'Review Executive Case Studies',
      proofLine: '2026 Cohort Open · 1:1 Executive Strategy + On-Demand Playbooks',
      bulletOne: 'Board-ready executive narrative & LinkedIn positioning overhaul',
      bulletTwo: 'Hidden-market outreach scripts for $200k+ leadership roles',
      bulletThree: 'Total compensation & equity negotiation frameworks',
      theme: 'executive-navy',
      courseLabel: 'Career CPR Executive Program',
    },
  },
};

export function createDefaultPitchKit(lead: Lead): PitchKitState {
  if (CUSTOM_KITS[lead.leadId]) {
    return structuredClone(CUSTOM_KITS[lead.leadId]);
  }

  const priceFormatted = `$${lead.coursePrice.toLocaleString()}`;
  const founder = lead.founderName && !lead.founderName.toLowerCase().includes('verify')
    ? lead.founderName
    : 'Founder';

  return {
    pitchAngle: `Show ${founder} how their ${priceFormatted} offer loses high-intent buyers on a default Thinkific layout (${lead.mainDesignFlaw || 'generic template & weak above-the-fold proof'}), and how 1 extra student covers the redesign.`,
    auditItems: [
      {
        id: 'a1',
        label: 'Primary Flaw: ' + (lead.mainDesignFlaw || 'Default Thinkific Template'),
        detail: `Buyers considering a ${priceFormatted} investment evaluate credibility within 5 seconds of landing on the page.`,
        severity: 'High',
        checked: true,
      },
      {
        id: 'a2',
        label: 'Above-the-Fold Value & Proof Disconnect',
        detail: 'Social proof, instructor authority, and clear transformation outcomes sit too far below the scroll fold.',
        severity: 'High',
        checked: true,
      },
      {
        id: 'a3',
        label: 'Generic Checkout & Curriculum Framing',
        detail: 'Replacing plain bullet lists with a structured outcome breakdown and risk-reversal block increases checkout clicks.',
        severity: 'Medium',
        checked: true,
      },
    ],
    hero: {
      eyebrow: `${lead.niche || 'Flagship Certification'} · ${lead.academyName}`,
      headline: `Transform Your ${lead.niche || 'Professional'} Results With Proven Step-by-Step Training`,
      subheadline: `A structured, high-accountability curriculum led by ${founder}—built to take students from theory to measurable real-world outcomes.`,
      primaryCta: `Enroll in the Program — ${priceFormatted}`,
      secondaryCta: 'Preview Curriculum & Outcomes',
      proofLine: `Instant Access · Comprehensive Video Modules · Verified Graduate Outcomes`,
      bulletOne: 'Complete step-by-step frameworks you can apply immediately',
      bulletTwo: 'Downloadable templates, SOPs, and real-world case studies',
      bulletThree: 'Direct clarity on milestones, certification, and support',
      theme: 'clinical-slate',
      courseLabel: lead.academyName,
      tierComparison: `Self-Paced Track (${priceFormatted}): Full On-Demand Modules + Certificate · VIP Cohort (+40%): Everything Included + Live Implementation Review & Direct Feedback`,
    },
  };
}

export interface SearchDork {
  id: string;
  title: string;
  category: string;
  query: string;
  whyItWorks: string;
}

export const GOOGLE_SEARCH_DORKS: SearchDork[] = [
  {
    id: 'd1',
    title: 'Thinkific Subdomains ($997–$3,000+)',
    category: 'High-Ticket Subdomains',
    query: 'site:thinkific.com ("$997" OR "$1,997" OR "$2,000" OR "$2,500" OR "$3,000")',
    whyItWorks: 'Finds creators still hosting on default name.thinkific.com domains where design mismatches are strongest.',
  },
  {
    id: 'd2',
    title: 'Custom-Domain Thinkific Academies',
    category: 'Custom Domains',
    query: '"Powered by Thinkific" ("$997" OR "$1,500" OR "$1,997" OR "$2,000")',
    whyItWorks: 'Targets higher-earning creators paying for custom domains who still leave the default Thinkific footer & theme active.',
  },
  {
    id: 'd3',
    title: 'Lucrative B2B & Service Niches',
    category: 'Niche Targeting',
    query: 'site:thinkific.com ("real estate" OR "roofing" OR "dental" OR "med spa") ("$997" OR "$1,500" OR "$2,000")',
    whyItWorks: 'Medical, trades, and real estate educators have high student LTV and immediate budget for a $750–$1,500 redesign.',
  },
  {
    id: 'd4',
    title: 'Professional Certification Programs',
    category: 'Certifications',
    query: 'site:thinkific.com "certification" ("$1,000" OR "$1,500" OR "$2,000" OR "$3,000")',
    whyItWorks: 'Certification buyers demand institutional trust—outdated themes directly suppress enrollment rates.',
  },
];

export const DAILY_ROUTINE_TASKS = [
  {
    id: 'r1',
    window: 'Morning / Afternoon (PKT) · Prep',
    title: 'Lead Mining (30 mins)',
    detail: 'Find 10 new Thinkific leads ($750+ courses) and verify founder email & LinkedIn/IG.',
  },
  {
    id: 'r2',
    window: 'Morning / Afternoon (PKT) · Prep',
    title: 'Build 5 Hero Redesign Mockups (60 mins)',
    detail: 'Use the Pitch Studio Hero Preview + Figma base frame to craft 5 custom Hero redesigns.',
  },
  {
    id: 'r3',
    window: 'Morning / Afternoon (PKT) · Prep',
    title: 'Record 5 Personalized 90-Sec Looms (30 mins)',
    detail: 'Use the built-in 90s teleprompter timer showing their live page vs. your redesigned Hero.',
  },
  {
    id: 'r4',
    window: 'Evening (6:00 PM – 9:30 PM PKT) · Send & Close',
    title: 'Send 5 New Pitches + LinkedIn/IG DMs (20 mins)',
    detail: 'Hits UK afternoon and US East Coast morning (8:00 AM – 11:30 AM EST) peak open times.',
  },
  {
    id: 'r5',
    window: 'Evening (6:00 PM – 9:30 PM PKT) · Send & Close',
    title: 'Clear Today’s Day 3 / Day 7 / Day 14 Follow-Ups (20 mins)',
    detail: 'Filter Leads Pipeline by Follow-Up Due Today and send bump messages.',
  },
  {
    id: 'r6',
    window: 'Evening (6:00 PM – 9:30 PM PKT) · Send & Close',
    title: 'Inbox Replies & 15-Min Discovery Calls (30 mins)',
    detail: 'Offer specific US/UK slots and pitch the Starter Flagship Page ($750–$1,000, 50% deposit).',
  },
];

export const SALES_PAGE_BLUEPRINT_MD = `# High-Ticket Thinkific Sales Page Copy Blueprint

## 1. Above-the-Fold Hero (First 5 Seconds)
- **Kicker:** [Niche / Accreditation] · [Target Audience]
- **Headline:** [Specific Outcome] Without [Primary Pain/Obstacle]
- **Subheadline:** Step-by-step [Program Format] taught by [Founder/Instructor Name] with [Proof/Credential].
- **Primary CTA:** Enroll in [Course Name] — $[Price]
- **Trust Strip:** [Student Count / Credential] · [Access Type] · [Guarantee or Certificate]

## 2. The Problem & Cost of Inaction
- Call out the 3 bottlenecks keeping [Target Audience] stuck.
- Contrast generic free content with a structured, proven clinical/business system.

## 3. Program Value Stack & Curriculum Cards
- Break modules into **Outcome Cards** (not dry lesson lists).
- Show exact deliverables: templates, protocols, scripts, mentorship calls, and certification.

## 4. Instructor Authority & Main-Brand Alignment
- Match typography, color palette, and photography directly to their main website.
- Include concise bio + verifiable credentials/logos.

## 5. Attributable Proof & Student Outcomes
- Video or quote testimonials with full name, role, and before/after outcome.

## 6. Risk Reversal, Pricing & Direct Checkout
- Single clear pricing block (Pay in full + optional payment plan).
- Direct Thinkific Checkout link tested end-to-end.
- 5–6 objection-busting FAQs right below the button.
`;

export const THINKIFIC_AUDIT_CHECKLIST = [
  {
    id: 'af-value',
    pillar: 'aboveFold' as const,
    pillarLabel: '1. Above-the-Fold & Trust',
    title: 'Value & Outcome in 3 Seconds',
    criteria: 'Does the hero clearly state who the course is for, the credential/CE/outcome, and price immediately?',
  },
  {
    id: 'af-proof',
    pillar: 'aboveFold' as const,
    pillarLabel: '1. Above-the-Fold & Trust',
    title: 'Accreditation & Proof Strip',
    criteria: 'Are approval codes, expiration dates, and authority credentials visible directly below the hero?',
  },
  {
    id: 'af-logo',
    pillar: 'aboveFold' as const,
    pillarLabel: '1. Above-the-Fold & Trust',
    title: 'Logo & Header/Drawer Contrast',
    criteria: 'Check desktop headers and mobile drawers for color collisions, blurry scaling, or oversized transparent padding.',
  },
  {
    id: 'mob-widgets',
    pillar: 'mobileUx' as const,
    pillarLabel: '2. Mobile UX & Overlay Hygiene (375px)',
    title: 'Zero Widget Collisions',
    criteria: 'Verify Thinkific apps, live chat bubbles, or referral badges do not overlap CTAs, footers, or forms at 375px.',
  },
  {
    id: 'mob-sticky',
    pillar: 'mobileUx' as const,
    pillarLabel: '2. Mobile UX & Overlay Hygiene (375px)',
    title: 'Sticky Surface Budget (≤ 15% Height)',
    criteria: 'Ensure combined fixed headers and sticky enroll bars never exceed 15% of mobile viewport height.',
  },
  {
    id: 'mob-targets',
    pillar: 'mobileUx' as const,
    pillarLabel: '2. Mobile UX & Overlay Hygiene (375px)',
    title: '44px Tap Targets & Quick Actions',
    criteria: 'Verify mobile drawer buttons are ≥ 44px tall and surface Brochure, Discounts, and Syllabus immediately.',
  },
  {
    id: 'pkg-tiers',
    pillar: 'packaging' as const,
    pillarLabel: '3. Thinkific Packaging & Checkout Friction',
    title: 'Side-by-Side Tier Comparison',
    criteria: 'Compare Basic/Silver/Gold/Platinum versions on one page rather than bouncing buyers across collection pages.',
  },
  {
    id: 'pkg-coupons',
    pillar: 'packaging' as const,
    pillarLabel: '3. Thinkific Packaging & Checkout Friction',
    title: 'Coupon & Group Buying Flow',
    criteria: 'Clarify Thinkific discount code entry steps and offer a Group Savings Estimator for institutional buyers.',
  },
  {
    id: 'pkg-policy',
    pillar: 'packaging' as const,
    pillarLabel: '3. Thinkific Packaging & Checkout Friction',
    title: 'Pre-Checkout Policy Transparency',
    criteria: 'Surface refund, rescheduling, access-window, and exam/post-test rules before checkout to prevent chargebacks.',
  },
  {
    id: 'cur-syllabus',
    pillar: 'curriculum' as const,
    pillarLabel: '4. Curriculum & Lead Capture',
    title: 'Scannable Syllabus & Sample Previews',
    criteria: 'List module hours, credits, formats, and at least 1–2 previewable sample modules.',
  },
  {
    id: 'cur-capture',
    pillar: 'curriculum' as const,
    pillarLabel: '4. Curriculum & Lead Capture',
    title: 'Non-Buyer & Employer Lead Capture',
    criteria: 'Include Future Course Updates email capture plus Employer Reimbursement / Group Quote request paths.',
  },
];

export const THINKIFIC_BENCHMARK_METRICS = {
  technical: [
    'Mobile & Desktop Lighthouse Performance (≥ 90) & Accessibility (≥ 95)',
    'Cumulative Layout Shift (CLS < 0.1) & WCAG AA Text Contrast (≥ 4.5:1)',
    'Zero broken external assets, clipped headlines, or overlapping 375px mobile overlays',
  ],
  funnel: [
    'Hero CTA & Sticky Enroll Bar Click-Through Rate (CTR) to Thinkific checkout',
    'Checkout Initiation → Completion Rate (drop-off inside Thinkific checkout)',
    'Secondary Lead Conversion Rate (updates signup, employer brochures, group quotes)',
    'Pre-Sale Support Reduction (fewer repetitive emails on coupons, policies, or accreditation)',
  ],
};

export const ASCEND_CASE_STUDY = {
  title: 'Ascend Anesthesia · $3,899.99 Platinum Package Redesign',
  subtitle: 'Reference Case Study for High-Ticket Medical & CE Thinkific Academies (05_Portfolio-And-Case-Studies)',
  items: [
    {
      area: 'Mobile Header, Logo & Drawer Contrast',
      issue: 'Red brand logo colliding on a red mobile menu drawer, padded square logo margins shrinking the wordmark, and buried high-priority links.',
      fix: 'Swapped drawer to clean Paper (#FBFAF7), cropped logo container, and added Quick Actions grid (Employer Brochure, Discount Codes, 5-Day Syllabus, Email Ascend).',
    },
    {
      area: 'Overlapping Widgets & Contact Legibility',
      issue: 'Floating chat/target badges overlapping the E-mail Ascend CTA over a busy beach background photo with low text contrast.',
      fix: 'Replaced photo-overlay links with a structured 2-column Contact section, validated inquiry form, support cards, and compact scroll-triggered Sticky Enroll Bar.',
    },
    {
      area: 'High-Ticket Conversion Clarity ($3,899.99)',
      issue: 'Critical trust details (AANA Code 1046673, 25.00 MAC Ed CE / 10.50 Pharm breakdown, Butterfly iQ+ workflow, Triple Crown PAC) scattered across text blocks.',
      fix: 'Added Accreditation Trust Strip directly under hero, 4-column proof strip, 4-part deliverable breakdown, Employer CME Pre-Approval tab, and pre-checkout policy acknowledgment.',
    },
    {
      area: 'Interactive Buying & Curriculum Tools',
      issue: 'Static Thinkific lesson lists, no group pricing transparency, and unformatted FAQ answers.',
      fix: 'Built filterable 5-Day Curriculum with sample previews, Group & Referral Savings Calculator pre-filling quotes, searchable categorized FAQ, and Future Seminar email capture.',
    },
  ],
};

export const THINKIFIC_AUDIT_CHECKLIST_MD = `# Repeatable Thinkific Course Audit Checklist (Part 2)

## 1. Above-the-Fold & Trust Audit
- **Value & Outcome:** Does the hero state who the course is for, credential/CE/outcome, and price within 3 seconds?
- **Accreditation & Proof:** Are approval codes, expiration dates, and authority credentials visible directly below the hero?
- **Logo & Contrast:** Check brand logos in desktop headers and mobile drawers for color collisions, blurry scaling, or oversized transparent padding.

## 2. Mobile UX & Overlay Hygiene (Test at 375px width)
- **Widget Collisions:** Check whether Thinkific apps, live chat bubbles, or referral widgets overlap buttons, footers, or forms.
- **Sticky Surface Budget:** Ensure combined fixed headers + sticky CTA bars never exceed 15% of mobile viewport height.
- **Tap Targets & Navigation:** Verify drawer buttons and tabs are at least 44px tall and surface top conversion actions immediately.

## 3. Thinkific Packaging & Checkout Friction
- **Tier Comparison:** Compare Basic/Silver/Gold/Platinum versions side-by-side on one page instead of forcing collection hops.
- **Coupon & Group Buying Flow:** Clarify Thinkific's discount code entry step and add a Group Savings Estimator for B2B buyers.
- **Policy Transparency:** Surface refund, rescheduling, access-window, and exam/post-test rules before checkout.

## 4. Curriculum & Lead Capture Completeness
- **Syllabus Scannability:** List module hours, credits, formats, and 1–2 previewable sample modules.
- **Non-Buyer Capture:** Add low-friction Future Course Updates email capture and Employer Reimbursement / Group Quote paths.

## 5. Metrics to Measure (Before vs. After Upgrade)
- **Technical & UX:** Lighthouse Performance & Accessibility, CLS, WCAG AA contrast, zero 375px overlay collisions.
- **Conversion & Funnel:** Hero/Sticky CTR to Thinkific checkout, Checkout Completion Rate, Secondary Lead Conversion Rate, Pre-Sale Support Reduction.
`;

