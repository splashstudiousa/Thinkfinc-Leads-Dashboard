import { THINKIFIC_AUDIT_CHECKLIST, THINKIFIC_BENCHMARK_METRICS } from '../data/starterData';
import { Lead, PitchKitState } from '../types';

export function getFirstName(founderName: string): string {
  const cleaned = (founderName || '').trim();
  if (
    !cleaned ||
    cleaned.toLowerCase().includes('verify') ||
    cleaned.toLowerCase().includes('director') ||
    cleaned.toLowerCase().includes('check')
  ) {
    return 'there';
  }
  if (cleaned.includes('&')) {
    return cleaned;
  }
  return cleaned.split(/\s+/)[0];
}

export function buildAuditMarkdown(lead: Lead, kit: PitchKitState): string {
  const price = `$${lead.coursePrice.toLocaleString()}`;
  const checklist = kit.auditItems
    .map(
      (item, idx) =>
        `### ${idx + 1}. ${item.label} (${item.severity} Impact)\n${item.detail}`
    )
    .join('\n\n');

  const statusMap = kit.checklistStatus ?? {};
  const flaggedIssues = THINKIFIC_AUDIT_CHECKLIST.filter((c) => statusMap[c.id] === 'issue');
  const passedChecks = THINKIFIC_AUDIT_CHECKLIST.filter((c) => statusMap[c.id] === 'pass');

  const pillarSection =
    flaggedIssues.length > 0 || passedChecks.length > 0
      ? `\n## 4-Pillar Thinkific UX & Funnel Audit\n${
          flaggedIssues.length > 0
            ? `### Needs Fix (${flaggedIssues.length})\n` +
              flaggedIssues.map((c) => `- **[${c.pillarLabel}] ${c.title}:** ${c.criteria}`).join('\n')
            : ''
        }${
          passedChecks.length > 0
            ? `\n\n### Verified Passing (${passedChecks.length})\n` +
              passedChecks.map((c) => `- **[${c.pillarLabel}] ${c.title}**`).join('\n')
            : ''
        }\n`
      : '';

  const kpiSection = `\n## Before vs. After Measurement KPIs\n- ${[
    ...THINKIFIC_BENCHMARK_METRICS.technical,
    ...THINKIFIC_BENCHMARK_METRICS.funnel,
  ].join('\n- ')}\n`;

  return `# Conversion Audit: ${lead.academyName}
- **Niche:** ${lead.niche || 'High-Ticket Education'}
- **Flagship Price:** ${price}
- **Founder / Contact:** ${lead.founderName || 'TBD'}
- **Main Site:** ${lead.mainSiteUrl || 'N/A'}
- **Thinkific Page:** ${lead.thinkificUrl || 'N/A'}

## Strategic Pitch Angle
${kit.pitchAngle}

## Key Conversion Leaks Identified
${checklist}
${pillarSection}
## Rewritten Above-the-Fold Hero Direction
- **Eyebrow:** ${kit.hero.eyebrow}
- **Headline:** ${kit.hero.headline}
- **Subheadline:** ${kit.hero.subheadline}
- **Primary CTA:** ${kit.hero.primaryCta}
- **Trust Proof Strip:** ${kit.hero.proofLine}

## ROI Math for Client
At a **${price}** course price, winning just **1 additional enrollment** per month from higher above-the-fold trust covers a **$750–$1,000 flagship redesign** immediately.
${kpiSection}`;
}

export function buildFigmaCopySpec(lead: Lead, kit: PitchKitState): string {
  return `# Figma 1-Screen Hero Redesign Spec — ${lead.academyName}

[TOP NAV BAR]
- Brand: ${lead.academyName}
- Links: Curriculum | Outcomes | Reviews
- Primary Nav CTA: ${kit.hero.primaryCta}

[LEFT COLUMN — VALUE & PROOF]
- Eyebrow: ${kit.hero.eyebrow}
- H1 Headline: ${kit.hero.headline}
- Subheadline: ${kit.hero.subheadline}
- Bullet 1: ${kit.hero.bulletOne}
- Bullet 2: ${kit.hero.bulletTwo}
- Bullet 3: ${kit.hero.bulletThree}
- Primary Button: ${kit.hero.primaryCta}
- Secondary Link: ${kit.hero.secondaryCta}
- Trust Footer: ${kit.hero.proofLine}

[RIGHT COLUMN — PROGRAM OFFER CARD]
- Course Title: ${kit.hero.courseLabel}
- Tuition: $${lead.coursePrice.toLocaleString()}
- Visual Frame: High-contrast instructor portrait or clean module preview frame (16:10) matching main site colors.${
    kit.hero.tierComparison ? `\n\n[TIER COMPARISON BLOCK]\n- ${kit.hero.tierComparison}` : ''
  }
`;
}

export function buildLoomScript(lead: Lead, kit: PitchKitState): {
  hook: string;
  walkthrough: string;
  close: string;
} {
  if (lead.leadId === 'L-001') {
    return {
      hook: `Hi Krista — I was looking at The Center For Permanent and Corrective Cosmetics today, especially your $2,500 Online Lip Blush Training. Your main studio site at cfpacc.com looks super clean, so I could tell right away you just haven't had time between clients to polish the Thinkific checkout page.`,
      walkthrough: `Two quick things I spotted for buyers considering a $2,500–$4,500 PMU course: first, the frozen "0 Days; 00 Hours" countdown timer and small copy typos make the page feel older than your studio really is. Second, the hero doesn't show your licensing credentials or student outcomes right beside the Enroll button. So I mocked up a 1-screen redesign for you here: clean headline ("${kit.hero.headline}"), clear 3-bullet clinical deliverables, and a focused "${kit.hero.primaryCta}" card.`,
      close: `At a $2,500 course price, even one extra enrollment from higher above-the-fold trust pays for a full Thinkific page polish more than three times over. No pressure at all—if you'd like the editable Figma mockup or want to hop on a quick 10-minute call to walk through updating your Thinkific pages, just reply to Book@cfpacc.com. Hope this helps!`,
    };
  }

  const firstName = getFirstName(lead.founderName);
  const price = `$${lead.coursePrice.toLocaleString()}`;
  const mainFlaw = lead.mainDesignFlaw || 'a stock Thinkific template that undersells the program';

  return {
    hook: `Hey ${firstName}, I was looking at ${lead.academyName} today—especially your ${price} program—and noticed a quick trust leak on your Thinkific sales page around ${mainFlaw}. Instead of just emailing about it, I mocked up a quick 1-screen redesign for you.`,
    walkthrough: `Right now on your live page, buyers clicking through to enroll hit a generic Thinkific layout with dense text above the fold. In this redesign concept, we keep your brand authority front and center: a clean headline ("${kit.hero.headline}"), scannable outcome bullets, and immediate credential proof right beside a clear "${kit.hero.primaryCta}" button so visitors don't hesitate before clicking checkout.`,
    close: `At a ${price} course price, literally one extra student covers a full sales page revamp. No pressure at all—if you'd like the Figma mockup file or want to chat for 10 minutes about updating your Thinkific page before your next cohort, just reply to this email. Hope this helps!`,
  };
}

export interface OutreachTemplates {
  day1EmailSubject: string;
  day1EmailBody: string;
  socialDm: string;
  day3Bump: string;
  day7ValueBump: string;
  day14Close: string;
}

export function buildOutreachTemplates(
  lead: Lead,
  kit: PitchKitState,
  portfolioUrl?: string
): OutreachTemplates {
  const firstName = getFirstName(lead.founderName);
  const price = `$${lead.coursePrice.toLocaleString()}`;
  const loomRef = lead.loomLink ? lead.loomLink : '[Insert Loom Link]';
  const flaw = lead.mainDesignFlaw
    ? lead.mainDesignFlaw.split(',')[0].trim().toLowerCase()
    : 'the default Thinkific hero layout';
  const cleanPortfolio = (portfolioUrl || '').trim();
  const portfolioRef =
    cleanPortfolio && (cleanPortfolio.startsWith('http://') || cleanPortfolio.startsWith('https://'))
      ? ` For reference, here's a live high-ticket Thinkific redesign case study I built: ${cleanPortfolio} — happy`
      : ' Happy';

  return {
    day1EmailSubject: `Quick redesign idea for ${lead.academyName}'s ${price} course page`,
    day1EmailBody: `Hi ${firstName},

I was reviewing ${lead.academyName}'s ${price} program and noticed a small conversion leak on the Thinkific sales page (${flaw}) that can cause qualified buyers to hesitate right before checkout.

Because your main brand deserves the same level of trust on the enrollment page, I put together a quick 1-screen Hero redesign mockup and recorded a 90-second walkthrough showing the before/after:

${loomRef}

At a ${price} tuition, even one extra enrollment pays for the page upgrade. Happy to send over the Figma layout if you'd like to inspect it—worth a quick 10-minute chat this week?

Best,
[Your Name]`,
    socialDm: `Hey ${firstName} — huge respect for what you're building at ${lead.academyName}. I just sent a 90-second Loom + custom Hero redesign mockup for your ${price} Thinkific page to your email (${lead.email || 'inbox'}). Worth a quick look when you have 90 seconds!`,
    day3Bump: `Hi ${firstName}, just floating this to the top of your inbox so it doesn't get buried—curious what you thought of the 90-second Hero redesign mockup I sent for ${lead.academyName}?`,
    day7ValueBump: `Hi ${firstName} — quick note on ${lead.academyName}: at your ${price} course price, just 1 extra enrollment covers a complete sales page overhaul.${portfolioRef} to send over the editable Figma file for ${lead.academyName} whenever you're ready.`,
    day14Close: `Hi ${firstName}, I'll close the loop on my end so I'm not crowding your inbox. Feel free to reach back out anytime you plan to refresh ${lead.academyName}'s Thinkific sales page—wishing you a great quarter ahead!`,
  };
}
