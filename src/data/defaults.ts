import type {
  ChecklistItem,
  GlossaryTerm,
  HarborState,
  NycLivingStyle,
  NycPlan,
  TransactionCategory,
} from '../types/finance.ts';

export const CATEGORY_META: Record<
  TransactionCategory,
  { label: string; group: 'income' | 'needs' | 'wants' | 'future' }
> = {
  salary: { label: 'Paycheck', group: 'income' },
  side_income: { label: 'Side Income', group: 'income' },
  housing: { label: 'Rent & Housing', group: 'needs' },
  food: { label: 'Groceries & Food', group: 'needs' },
  transit: { label: 'Transit', group: 'needs' },
  utilities: { label: 'Utilities & Phone', group: 'needs' },
  debt: { label: 'Debt Payment', group: 'needs' },
  fun: { label: 'Dining & Fun', group: 'wants' },
  subscriptions: { label: 'Subscriptions', group: 'wants' },
  savings: { label: 'Savings / Investing', group: 'future' },
  other: { label: 'Other', group: 'wants' },
};

export const NYC_STYLE_PRESETS: Record<
  NycLivingStyle,
  {
    label: string;
    subtitle: string;
    examples: string;
    plan: Pick<
      NycPlan,
      | 'monthlyRent'
      | 'utilitiesAndWifi'
      | 'groceriesAndHousehold'
      | 'transitMonthly'
      | 'healthAndMisc'
      | 'movingCosts'
      | 'furnitureSetup'
      | 'brokerFeeBuffer'
    >;
  }
> = {
  roommates: {
    label: 'Roommates',
    subtitle: 'Lowest cost & fastest savings cushion',
    examples: 'Shared 2–3 BR in your favorite neighborhood',
    plan: {
      monthlyRent: 1600,
      utilitiesAndWifi: 110,
      groceriesAndHousehold: 420,
      transitMonthly: 150,
      healthAndMisc: 240,
      movingCosts: 1100,
      furnitureSetup: 950,
      brokerFeeBuffer: 0,
    },
  },
  studio: {
    label: 'Solo Studio',
    subtitle: 'Your own space with balanced monthly bills',
    examples: 'Outer neighborhoods or smaller metro hubs',
    plan: {
      monthlyRent: 2350,
      utilitiesAndWifi: 165,
      groceriesAndHousehold: 450,
      transitMonthly: 150,
      healthAndMisc: 260,
      movingCosts: 1500,
      furnitureSetup: 1800,
      brokerFeeBuffer: 0,
    },
  },
  one_bed: {
    label: 'Solo 1-Bed',
    subtitle: 'More room — double-check income rules',
    examples: 'Central neighborhoods or work-from-home space',
    plan: {
      monthlyRent: 3350,
      utilitiesAndWifi: 195,
      groceriesAndHousehold: 480,
      transitMonthly: 150,
      healthAndMisc: 300,
      movingCosts: 1900,
      furnitureSetup: 2400,
      brokerFeeBuffer: 0,
    },
  },
};

export const DEFAULT_CHECKLIST: ChecklistItem[] = [
  {
    id: 'c1',
    phase: '9-6m',
    label: 'Park your move fund in a separate safe savings account (HYSA)',
    detail: 'Keep money needed within ~12 months out of the stock market.',
    done: true,
  },
  {
    id: 'c2',
    phase: '9-6m',
    label: 'Check credit / rental references & trim unused subscriptions',
    detail: 'Strong credit (680–700+ in US) makes lease approvals much smoother.',
    done: false,
  },
  {
    id: 'c3',
    phase: '6-3m',
    label: 'Run a 30-day "New Rent Test" on your current budget',
    detail: 'Save the gap between today’s rent and your target city’s rent to test-drive it.',
    done: false,
  },
  {
    id: 'c4',
    phase: '6-3m',
    label: 'Verify local income rules & build your renter document packet',
    detail: 'ID, pay stubs, bank statements, tax return, and employment/offer letter.',
    done: false,
  },
  {
    id: 'c5',
    phase: '3-1m',
    label: 'Confirm local deposit & broker-fee rules in writing',
    detail: 'In NYC, the FARE Act bars landlord-hired brokers from billing tenants. Always verify local law.',
    done: false,
  },
  {
    id: 'c6',
    phase: 'move-month',
    label: 'Set up utilities, Wi-Fi, renter’s insurance & local tax withholding',
    detail: 'Update payroll immediately so you never get hit with a surprise city/state tax bill.',
    done: false,
  },
];

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    id: 'hysa',
    term: 'High-Yield Savings Account (HYSA)',
    shortTag: 'Cash & Safety',
    plainSummary:
      'A normal, insured savings account that simply pays much higher interest than big traditional banks. Your balance never drops with the stock market.',
    realExample:
      '$10,000 sitting at 0.01% earns $1/year. In a 4.0% HYSA, that same $10,000 earns about $400/year with zero risk.',
  },
  {
    id: 'compound',
    term: 'Compound Growth',
    shortTag: 'Wealth Engine',
    plainSummary:
      'Growth on top of previous growth. Your money earns returns, then those earnings earn returns too — turning steady deposits into a snowball.',
    realExample:
      '$300/month invested at 7% after inflation for 25 years means you put in $90,000 — and end up with roughly $243,000.',
  },
  {
    id: 'index-fund',
    term: 'Index Fund / ETF',
    shortTag: 'Investing Basics',
    plainSummary:
      'One low-cost investment that buys a tiny slice of hundreds or thousands of companies at once (like the S&P 500 or a global stock index). No guessing single winners.',
    realExample:
      'Instead of betting $500 on one company, one broad index ETF spreads your $500 across the whole economy.',
  },
  {
    id: 'roth-ira',
    term: 'Roth IRA / Tax-Advantaged Accounts',
    shortTag: 'Tax-Free Growth',
    plainSummary:
      'In the US, a Roth IRA grows tax-free and comes out tax-free in retirement ($7,500/yr limit under 50 in 2026 & 2027). Many countries have similar wrappers (UK ISA, Canada TFSA).',
    realExample:
      'If $7,500 grows to $75,000 over decades inside a tax-free wrapper, you keep every single dollar of the gain.',
  },
  {
    id: '401k-match',
    term: 'Workplace Pension / 401(k) Match',
    shortTag: 'Free Money',
    plainSummary:
      'If your employer matches part of your retirement savings, grab the full match — it is an instant 100% return. US 401(k) employee limits are $24,500 (2026) and $25,500 (2027).',
    realExample:
      'On a $65,000 salary with a 4% match, saving $2,600/year unlocks an extra $2,600/year from your employer.',
  },
  {
    id: 'inflation',
    term: 'Inflation & "Today’s Dollars"',
    shortTag: 'Reality Check',
    plainSummary:
      'Prices creep up over time (roughly 2.5%–3%/year). Showing future money in "today’s dollars" strips out inflation so you see true buying power right now.',
    realExample:
      '$200,000 in 25 years feels like roughly $108,000 in today’s money at 2.5% inflation — still huge, just honest.',
  },
  {
    id: 'rent-rule',
    term: 'Landlord Income Rules (e.g. NYC 40×)',
    shortTag: 'Moving',
    plainSummary:
      'NYC landlords typically ask for annual gross income ≥ 40× monthly rent. Many other cities use 3× monthly rent (36×). Roommates or guarantors help if you are below.',
    realExample:
      'A $1,600/mo apartment in NYC usually needs $64,000/yr before tax (or a guarantor earning 80×).',
  },
  {
    id: 'fare-act',
    term: 'NYC FARE Act & Local Move Fees',
    shortTag: 'Moving',
    plainSummary:
      'In effect since June 11, 2025, NYC’s FARE Act bars landlord-hired brokers from charging broker fees to tenants. Outside NYC, deposit caps vary wildly (e.g. 5 weeks in UK, up to 3 months in Germany).',
    realExample:
      'Always switch the Move tab to your target city or custom rules so your upfront cash estimate has zero surprises.',
  },
  {
    id: 'apy-apr',
    term: 'APY vs. APR',
    shortTag: 'Interest 101',
    plainSummary:
      'APY is what you earn on savings (higher is better). APR is what you pay on debt like credit cards (lower is better).',
    realExample:
      'Carrying $1,000 on a 22% APR credit card costs ~$220/yr — more than 5× what $1,000 earns in a 4% HYSA.',
  },
];

export const RETURN_PRESETS = [
  { id: 'cash', label: 'Safe Cash / HYSA', rate: 4.0, note: 'Low risk, ideal for <2 years' },
  { id: 'balanced', label: 'Balanced Mix', rate: 6.0, note: 'Mix of bonds & stocks' },
  { id: 'stocks', label: 'Broad Index Funds', rate: 8.0, note: 'Historical long-term stock pace' },
] as const;

export function createDefaultState(): HarborState {
  return {
    schemaVersion: 2,
    displayName: 'You',
    currencyCode: 'USD',
    hasCustomData: false,
    onboardingComplete: false,
    payFrequency: 'biweekly',
    currentTaxRegionId: 'us_tx_aus',
    customTaxRates: {
      label: 'My City / Country',
      federalOrNationalPct: 14,
      stateOrRegionPct: 4,
      localCityPct: 0,
      payrollSocialPct: 7.65,
    },
    monthlyTakeHomeIncome: 4600,
    estimatedGrossAnnualIncome: 72000,
    preTaxRetirementPct: 4,
    employerMatchCaptured: false,
    transactions: [
      { id: 't1', date: '2026-12-01', kind: 'expense', category: 'housing', note: 'Current rent', amount: 1350 },
      { id: 't2', date: '2026-12-03', kind: 'expense', category: 'utilities', note: 'Electric, Wi-Fi & phone', amount: 185 },
      { id: 't3', date: '2026-12-05', kind: 'expense', category: 'food', note: 'Groceries', amount: 340 },
      { id: 't4', date: '2026-12-06', kind: 'expense', category: 'transit', note: 'Commute & gas', amount: 165 },
      { id: 't5', date: '2026-12-08', kind: 'expense', category: 'debt', note: 'Debt minimums', amount: 180 },
      { id: 't6', date: '2026-12-10', kind: 'expense', category: 'subscriptions', note: 'Streaming & gym', amount: 78 },
      { id: 't7', date: '2026-12-14', kind: 'expense', category: 'fun', note: 'Dinners & weekend out', amount: 290 },
      { id: 't8', date: '2026-12-15', kind: 'transfer_nyc', category: 'savings', note: 'Auto-save to Move HYSA', amount: 720 },
      { id: 't9', date: '2026-12-16', kind: 'transfer_invest', category: 'savings', note: 'Roth IRA / index ETF', amount: 250 },
    ],
    assets: [
      { id: 'a1', name: 'Everyday Checking', bucket: 'checking', balance: 2400, expectedApyPct: 0.1 },
      { id: 'a2', name: 'Move Fund (HYSA)', bucket: 'hysa_nyc', balance: 6200, expectedApyPct: 4.0 },
      { id: 'a3', name: 'Emergency Reserve (HYSA)', bucket: 'emergency', balance: 3000, expectedApyPct: 4.0 },
      { id: 'a4', name: 'Retirement (401k / Pension)', bucket: 'retirement', balance: 5800, expectedApyPct: 8.0 },
      { id: 'a5', name: 'Index Funds (Brokerage)', bucket: 'brokerage', balance: 1900, expectedApyPct: 8.0 },
    ],
    debts: [
      { id: 'd1', name: 'Credit Card Balance', balance: 850, aprPct: 21.9, minPayment: 60 },
      { id: 'd2', name: 'Student Loan', balance: 7400, aprPct: 4.8, minPayment: 120 },
    ],
    nycPlan: {
      hasMoveGoal: true,
      cityName: 'New York City',
      neighborhoodName: 'Astoria, Queens',
      countryName: 'USA',
      taxRegionId: 'us_nyc',
      depositMonths: 1,
      incomeRuleMultiple: 40,
      ruleNote: 'NYC FARE Act bars landlord-hired broker fees; security deposit capped at 1 month.',
      targetMoveDate: '2027-09-01',
      livingStyle: 'roommates',
      ...NYC_STYLE_PRESETS.roommates.plan,
      cushionMonths: 3,
    },
    checklist: DEFAULT_CHECKLIST.map((item) => ({ ...item })),
    growth: {
      startingAmount: 7700,
      monthlyContribution: 400,
      years: 15,
      annualReturnPct: 8.0,
      adjustForInflation: true,
      inflationPct: 2.5,
    },
    savedPlaces: [],
  };
}
