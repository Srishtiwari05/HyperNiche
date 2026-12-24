export type PlanCode = 'STARTER' | 'GROWTH' | 'SCALE' | 'ENTERPRISE';
export type BillingCycle = 'MONTHLY' | 'QUARTERLY';

export interface GrowthPlan {
  code: PlanCode;
  name: string;
  tagline: string;
  monthlyPriceInr: number;
  quarterlyPriceInr: number;
  popular?: boolean;
  deliverables: string[];
}

export const CORE_SERVICES = [
  {
    title: 'Digital Marketing Strategy',
    description: 'Brand positioning, channel architecture, and quarterly growth roadmaps.',
  },
  {
    title: 'Influencer Campaign Management',
    description: 'End-to-end creator briefing, negotiation, tracking, and payout coordination.',
  },
  {
    title: 'Creator Discovery & Outreach',
    description: 'Hand-picked vetting across niches, cities, and audience demographics.',
  },
  {
    title: 'Social Media Management',
    description: 'Editorial calendars, profile optimization, and consistent publishing cadence.',
  },
  {
    title: 'Content Planning & Production',
    description: 'Scripts, shot lists, editing workflows, and launch-ready creative assets.',
  },
  {
    title: 'Paid Advertising Management',
    description: 'Meta & Google performance campaigns tuned for ROAS and qualified leads.',
  },
  {
    title: 'Audience & Community Growth',
    description: 'Active engagement, comment/DM workflows, and community retention loops.',
  },
  {
    title: 'Analytics & Monthly Reports',
    description: 'Clear executive reporting on reach, engagement, conversions, and ROI.',
  },
];

export const DEFAULT_GROWTH_PLANS: GrowthPlan[] = [
  {
    code: 'STARTER',
    name: 'Starter Growth',
    tagline: 'Foundational creator campaigns and content strategy for emerging brands.',
    monthlyPriceInr: 24999,
    quarterlyPriceInr: 67499,
    deliverables: [
      'Brand positioning & monthly strategy call',
      '5 curated creator collaborations / month',
      '8 social media content assets & calendar',
      'Monthly performance & growth report',
      'Email & dashboard support',
    ],
  },
  {
    code: 'GROWTH',
    name: 'Growth Engine',
    tagline: 'End-to-end influencer, social, and paid growth managed by our agency team.',
    monthlyPriceInr: 49999,
    quarterlyPriceInr: 134999,
    popular: true,
    deliverables: [
      'Dedicated account manager',
      '12 creator collaborations / month (end-to-end outreach)',
      '16 social content assets + publishing',
      'Meta & Google paid ads management',
      'Community management & bi-weekly analytics',
    ],
  },
  {
    code: 'SCALE',
    name: 'Scale Authority',
    tagline: 'Full-stack growth pod for high-velocity D2C and consumer brands.',
    monthlyPriceInr: 94999,
    quarterlyPriceInr: 256499,
    deliverables: [
      'Senior strategist + creative & media pod',
      '25+ creator collaborations & seeding / month',
      '30+ short-form & static assets + production coordination',
      'Multi-channel paid ads & funnel optimization',
      'Weekly growth reviews & executive reporting',
    ],
  },
  {
    code: 'ENTERPRISE',
    name: 'Enterprise Custom',
    tagline: 'Tailored agency retainers for multi-market launches and large brand portfolios.',
    monthlyPriceInr: 0,
    quarterlyPriceInr: 0,
    deliverables: [
      'Custom SLA & multi-brand workspace',
      'Unlimited creator roster & talent management',
      'Dedicated on-ground production shoots',
      'Custom BI dashboards & attribution',
      'Priority Slack & executive partner access',
    ],
  },
];

export const PLAN_COMPARISON_ROWS: Array<{
  feature: string;
  STARTER: string;
  GROWTH: string;
  SCALE: string;
  ENTERPRISE: string;
}> = [
  { feature: 'Dedicated Account Manager', STARTER: 'Shared', GROWTH: 'Dedicated', SCALE: 'Senior Pod', ENTERPRISE: 'Executive Partner' },
  { feature: 'Creator Collabs / Month', STARTER: 'Up to 5', GROWTH: 'Up to 12', SCALE: '25+', ENTERPRISE: 'Unlimited' },
  { feature: 'Content Assets / Month', STARTER: '8 assets', GROWTH: '16 assets', SCALE: '30+ assets', ENTERPRISE: 'Custom' },
  { feature: 'Social Media Publishing', STARTER: 'Calendar', GROWTH: 'Managed', SCALE: 'Managed + Shoots', ENTERPRISE: 'Full Studio' },
  { feature: 'Paid Ads Management', STARTER: '—', GROWTH: 'Meta & Google', SCALE: 'Multi-channel', ENTERPRISE: 'Global Media' },
  { feature: 'Community Management', STARTER: '—', GROWTH: 'Included', SCALE: '7-day coverage', ENTERPRISE: 'Custom SLA' },
  { feature: 'Growth Reporting', STARTER: 'Monthly', GROWTH: 'Bi-weekly', SCALE: 'Weekly', ENTERPRISE: 'Live BI + Custom' },
];
