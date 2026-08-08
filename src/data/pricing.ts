export interface PricingPlan {
  name: string;
  monthlyPrice: number;
  annualPrice: number | null;
  annualEquivalent: string;
  description: string;
  intendedCustomer: string;
  features: string[];
  ctaLabel: string;
  ctaRoute: string;
  highlighted: boolean;
  badge: string | null;
  priceSuffix: string | null;
  extraLocationPricing: string | null;
}

export interface AIReceptionistAddon {
  name: string;
  monthlyPrice: number;
  minutesIncluded: number;
  additionalMinuteRate: string;
  features: string[];
  ctaLabel: string;
  ctaRoute: string;
  badge: string | null;
  highlighted: boolean;
}

export interface OptionalAddon {
  name: string;
  price: string;
  note: string | null;
}

export const PRICING_PLANS: PricingPlan[] = [
  {
    name: 'GarageFlow Starter',
    monthlyPrice: 49,
    annualPrice: 490,
    annualEquivalent: '£40.83',
    description: 'For mobile mechanics, owner-operated garages and workshops moving away from paper.',
    intendedCustomer: 'mobile mechanics, owner-operated garages',
    features: [
      'One garage location',
      'Up to 2 staff accounts',
      'Up to 3 workshop bays',
      'Unlimited customers and vehicles',
      'Workshop diary',
      'Basic workshop board',
      'Digital job cards',
      'Customer and vehicle history',
      'Quotes and invoices',
      'Email quote approval',
      'Payment links',
      'Basic income reporting',
      'Data export',
      'Email and live-chat support',
    ],
    ctaLabel: 'Join Founding Programme',
    ctaRoute: '/founding-application',
    highlighted: false,
    badge: null,
    priceSuffix: null,
    extraLocationPricing: null,
  },
  {
    name: 'GarageFlow Workshop',
    monthlyPrice: 99,
    annualPrice: 990,
    annualEquivalent: '£82.50',
    description: 'For established independent garages with technicians and a busy workshop.',
    intendedCustomer: 'established independent garages',
    features: [
      'Everything in Starter',
      'Up to 8 staff accounts',
      'Unlimited workshop bays',
      'Technician mobile workspace',
      'Technician time tracking',
      'Photos, videos and voice notes',
      'Digital inspections and checklists',
      'Customer portal',
      'Online booking page',
      'Website booking widget',
      'Digital quote approval',
      'Deposits and part-payments',
      'MOT and service reminders',
      'Parts and stock management',
      'Low-stock alerts',
      'Purchase orders',
      'Staff performance reports',
      'Workshop profitability dashboard',
      'Priority UK support',
    ],
    ctaLabel: 'Join Founding Programme',
    ctaRoute: '/founding-application',
    highlighted: true,
    badge: 'Most Popular',
    priceSuffix: null,
    extraLocationPricing: null,
  },
  {
    name: 'GarageFlow Pro',
    monthlyPrice: 149,
    annualPrice: 1490,
    annualEquivalent: '£124.17',
    description: 'For larger independent garages needing automation and stronger management control.',
    intendedCustomer: 'larger independent garages',
    features: [
      'Everything in Workshop',
      'Unlimited staff accounts',
      'Advanced technician-efficiency reporting',
      'Automated customer updates',
      'Automated reminder campaigns',
      'Courtesy-car management',
      'Supplier integrations',
      'Accounting integrations',
      'Advanced financial reports',
      'Gross-profit and labour-margin reporting',
      'Custom inspection templates',
      'Custom document branding',
      'Manager approval controls',
      'API and webhook access',
      'Assisted data migration',
      'Telephone onboarding',
      'Priority support',
    ],
    ctaLabel: 'Join Founding Programme',
    ctaRoute: '/founding-application',
    highlighted: false,
    badge: 'Best for Growth',
    priceSuffix: null,
    extraLocationPricing: null,
  },
  {
    name: 'GarageFlow Network',
    monthlyPrice: 199,
    annualPrice: null,
    annualEquivalent: 'Custom',
    description: 'For garage groups operating more than one location.',
    intendedCustomer: 'garage groups',
    features: [
      'Everything in Pro',
      'First 2 locations included',
      'Unlimited staff',
      'Central management dashboard',
      'Cross-location customer history',
      'Shared vehicle records',
      'Group-level performance reporting',
      'Location comparisons',
      'Central staff controls',
      'Shared stock visibility',
      'Dedicated onboarding',
      'Named account manager',
      'Service-level agreement',
      'Additional locations from £59 per month',
    ],
    ctaLabel: 'Book a Demo',
    ctaRoute: '/demo',
    highlighted: false,
    badge: 'Multi-site',
    priceSuffix: 'From',
    extraLocationPricing: '£59',
  },
];

export const AI_RECEPTIONIST_ADDONS: AIReceptionistAddon[] = [
  {
    name: 'AI Receptionist',
    monthlyPrice: 59,
    minutesIncluded: 200,
    additionalMinuteRate: '35p',
    features: [
      'Customer and vehicle-detail capture',
      'Booking requests',
      'Call summaries',
      'Missed and out-of-hours call handling',
      'Configurable opening hours',
      'Human transfer when available',
      'Optional call recording',
      'Safety and emergency escalation rules',
    ],
    ctaLabel: 'Add to My Plan',
    ctaRoute: '/founding-application',
    badge: null,
    highlighted: false,
  },
  {
    name: 'AI Receptionist Plus',
    monthlyPrice: 129,
    minutesIncluded: 600,
    additionalMinuteRate: '29p',
    features: [
      'Everything in AI Receptionist',
      'Live call transfers',
      'Multiple call flows',
      'Outbound booking confirmations',
      'Advanced call analytics',
      'Priority configuration support',
    ],
    ctaLabel: 'Discuss AI Calling',
    ctaRoute: '/demo',
    badge: 'High Call Volume',
    highlighted: false,
  },
];

export const AI_CALLING_NOTE =
  'AI calling requires a compatible telephone setup. Call recording must be enabled and used in accordance with UK privacy and data-protection requirements. GarageFlow will confirm telephone compatibility during onboarding.';

export const OPTIONAL_ADDONS: OptionalAddon[] = [
  { name: 'Extra Starter staff account', price: '£8/month', note: null },
  { name: 'Additional garage location', price: '£59/month', note: null },
  { name: '250-message SMS bundle', price: '£20', note: null },
  { name: '1,000-message SMS bundle', price: '£65', note: null },
  { name: 'Assisted data migration', price: 'From £199 one-off', note: null },
  { name: 'Custom document and template setup', price: '£99 one-off', note: null },
  { name: 'On-site training', price: 'Quoted separately', note: null },
  { name: 'Stripe Terminal hardware', price: 'Sold separately', note: null },
];

export const COMPARISON_ROWS = [
  {
    category: 'Workshop management',
    rows: [
      { label: 'Locations', starter: '1', workshop: '1', pro: '1', network: '2+ included' },
      { label: 'Staff accounts', starter: 'Up to 2', workshop: 'Up to 8', pro: 'Unlimited', network: 'Unlimited' },
      { label: 'Workshop bays', starter: 'Up to 3', workshop: 'Unlimited', pro: 'Unlimited', network: 'Unlimited' },
      { label: 'Customers and vehicles', starter: 'Unlimited', workshop: 'Unlimited', pro: 'Unlimited', network: 'Unlimited' },
      { label: 'Workshop diary', starter: 'Yes', workshop: 'Yes', pro: 'Yes', network: 'Yes' },
      { label: 'Digital job cards', starter: 'Yes', workshop: 'Yes', pro: 'Yes', network: 'Yes' },
      { label: 'Quotes and invoices', starter: 'Yes', workshop: 'Yes', pro: 'Yes', network: 'Yes' },
      { label: 'Digital quote approval', starter: 'Yes', workshop: 'Yes', pro: 'Yes', network: 'Yes' },
    ],
  },
  {
    category: 'Staff and technicians',
    rows: [
      { label: 'Technician mobile tools', starter: '—', workshop: 'Yes', pro: 'Yes', network: 'Yes' },
      { label: 'Technician time tracking', starter: '—', workshop: 'Yes', pro: 'Yes', network: 'Yes' },
      { label: 'Photos, videos and voice notes', starter: '—', workshop: 'Yes', pro: 'Yes', network: 'Yes' },
      { label: 'Digital inspections', starter: '—', workshop: 'Yes', pro: 'Yes', network: 'Yes' },
      { label: 'Custom inspection templates', starter: '—', workshop: '—', pro: 'Yes', network: 'Yes' },
      { label: 'Manager approval controls', starter: '—', workshop: '—', pro: 'Yes', network: 'Yes' },
    ],
  },
  {
    category: 'Customers and communication',
    rows: [
      { label: 'Customer portal', starter: '—', workshop: 'Yes', pro: 'Yes', network: 'Yes' },
      { label: 'Online booking', starter: '—', workshop: 'Yes', pro: 'Yes', network: 'Yes' },
      { label: 'Website booking widget', starter: '—', workshop: 'Yes', pro: 'Yes', network: 'Yes' },
      { label: 'MOT and service reminders', starter: '—', workshop: 'Yes', pro: 'Yes', network: 'Yes' },
      { label: 'Automated customer updates', starter: '—', workshop: '—', pro: 'Yes', network: 'Yes' },
      { label: 'Automated reminder campaigns', starter: '—', workshop: '—', pro: 'Yes', network: 'Yes' },
      { label: 'Courtesy-car management', starter: '—', workshop: '—', pro: 'Yes', network: 'Yes' },
    ],
  },
  {
    category: 'Parts and stock',
    rows: [
      { label: 'Parts and stock management', starter: '—', workshop: 'Yes', pro: 'Yes', network: 'Yes' },
      { label: 'Low-stock alerts', starter: '—', workshop: 'Yes', pro: 'Yes', network: 'Yes' },
      { label: 'Purchase orders', starter: '—', workshop: 'Yes', pro: 'Yes', network: 'Yes' },
      { label: 'Supplier integrations', starter: '—', workshop: '—', pro: 'Yes', network: 'Yes' },
      { label: 'Shared stock visibility', starter: '—', workshop: '—', pro: '—', network: 'Yes' },
    ],
  },
  {
    category: 'Payments and finance',
    rows: [
      { label: 'Payment links', starter: 'Yes', workshop: 'Yes', pro: 'Yes', network: 'Yes' },
      { label: 'Deposits and part-payments', starter: '—', workshop: 'Yes', pro: 'Yes', network: 'Yes' },
      { label: 'Basic income reporting', starter: 'Yes', workshop: 'Yes', pro: 'Yes', network: 'Yes' },
      { label: 'Accounting integrations', starter: '—', workshop: '—', pro: 'Yes', network: 'Yes' },
      { label: 'Advanced financial reports', starter: '—', workshop: '—', pro: 'Yes', network: 'Yes' },
      { label: 'Gross-profit and labour-margin', starter: '—', workshop: '—', pro: 'Yes', network: 'Yes' },
    ],
  },
  {
    category: 'Reporting and automation',
    rows: [
      { label: 'Staff performance reports', starter: '—', workshop: 'Yes', pro: 'Yes', network: 'Yes' },
      { label: 'Workshop profitability dashboard', starter: '—', workshop: 'Yes', pro: 'Yes', network: 'Yes' },
      { label: 'Advanced technician efficiency', starter: '—', workshop: '—', pro: 'Yes', network: 'Yes' },
      { label: 'API and webhook access', starter: '—', workshop: '—', pro: 'Yes', network: 'Yes' },
      { label: 'Custom document branding', starter: '—', workshop: '—', pro: 'Yes', network: 'Yes' },
    ],
  },
  {
    category: 'Multi-location management',
    rows: [
      { label: 'Central management dashboard', starter: '—', workshop: '—', pro: '—', network: 'Yes' },
      { label: 'Cross-location customer history', starter: '—', workshop: '—', pro: '—', network: 'Yes' },
      { label: 'Group-level reporting', starter: '—', workshop: '—', pro: '—', network: 'Yes' },
      { label: 'Location comparisons', starter: '—', workshop: '—', pro: '—', network: 'Yes' },
      { label: 'Central staff controls', starter: '—', workshop: '—', pro: '—', network: 'Yes' },
    ],
  },
  {
    category: 'Support and onboarding',
    rows: [
      { label: 'Email and live-chat support', starter: 'Yes', workshop: 'Yes', pro: 'Yes', network: 'Yes' },
      { label: 'Priority UK support', starter: '—', workshop: 'Yes', pro: 'Yes', network: 'Yes' },
      { label: 'Data migration', starter: '—', workshop: '—', pro: 'Assisted', network: 'Assisted' },
      { label: 'Telephone onboarding', starter: '—', workshop: '—', pro: 'Yes', network: 'Yes' },
      { label: 'Dedicated onboarding', starter: '—', workshop: '—', pro: '—', network: 'Yes' },
      { label: 'Named account manager', starter: '—', workshop: '—', pro: '—', network: 'Yes' },
      { label: 'Service-level agreement', starter: '—', workshop: '—', pro: '—', network: 'Yes' },
    ],
  },
];

export const PRICING_FAQS = [
  {
    q: 'Are prices inclusive of VAT?',
    a: 'No. All displayed subscription prices exclude VAT.',
  },
  {
    q: 'Is there a free trial?',
    a: 'The Founding Garage Programme includes a 60-day free pilot for accepted garages. No payment card is required to apply.',
  },
  {
    q: 'What happens after the founding pilot?',
    a: 'Accepted founding garages can continue on the GarageFlow Workshop plan for £69 per month, excluding VAT, for their first 12 paid months. Standard pricing applies after that period.',
  },
  {
    q: 'Can I change plans?',
    a: 'Yes. A garage can upgrade as its team or workflow grows. Downgrades take effect at the next applicable billing period and may require reducing usage to the limits of the selected plan.',
  },
  {
    q: 'Is the AI receptionist included?',
    a: 'No. AI telephone reception is a separate usage-based add-on because telephone and AI processing costs depend on call volume.',
  },
  {
    q: 'Are AI calls unlimited?',
    a: 'No. Each AI receptionist package includes a monthly minute allowance. Additional minutes are charged at the displayed rate.',
  },
  {
    q: 'Are Stripe charges included?',
    a: 'No. Stripe processing fees and any payment-terminal hardware are separate from the GarageFlow subscription.',
  },
  {
    q: 'Can you move data from our current system?',
    a: 'Basic customer and vehicle data import is included for accepted founding garages. Larger or more complex migrations are assessed before work begins and may have an additional charge.',
  },
  {
    q: 'Can I use GarageFlow at multiple garages?',
    a: 'Yes. GarageFlow Network includes the first two locations, with additional locations available from £59 per month.',
  },
  {
    q: 'Is there a long-term contract?',
    a: 'The standard intention is flexible billing without a long-term software lock-in. Any special implementation, hardware or partner agreement must be presented separately before purchase.',
  },
  {
    q: 'Does the AI receptionist diagnose vehicle faults?',
    a: 'No. It collects the customer\'s description and prepares a summary. Mechanical diagnosis and safety decisions remain with qualified garage staff.',
  },
];

export const HOMEPAGE_PLANS = [
  {
    name: 'Starter',
    price: '£49',
    period: '/month',
    features: [
      'Up to 2 staff',
      '3 workshop bays',
      'Workshop diary',
      'Digital job cards',
      'Quotes and invoices',
      'Customer and vehicle records',
    ],
    highlighted: false,
  },
  {
    name: 'Workshop',
    price: '£99',
    period: '/month',
    features: [
      'Up to 8 staff',
      'Unlimited workshop bays',
      'Technician mobile tools',
      'Customer portal',
      'Parts and stock',
      'MOT and service reminders',
    ],
    highlighted: true,
    badge: 'Most Popular',
  },
  {
    name: 'Pro',
    price: '£149',
    period: '/month',
    features: [
      'Unlimited staff',
      'Advanced reporting',
      'Automated customer updates',
      'Supplier and accounting integrations',
      'Custom templates',
      'Priority support',
    ],
    highlighted: false,
  },
];