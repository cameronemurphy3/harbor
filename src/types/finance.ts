export type TabId = 'today' | 'money' | 'nyc' | 'grow';

export type TransactionKind =
  | 'income'
  | 'expense'
  | 'transfer_nyc'
  | 'transfer_invest';

export type TransactionCategory =
  | 'salary'
  | 'side_income'
  | 'housing'
  | 'food'
  | 'transit'
  | 'utilities'
  | 'debt'
  | 'fun'
  | 'subscriptions'
  | 'savings'
  | 'other';

export interface Transaction {
  id: string;
  date: string; // YYYY-MM-DD
  kind: TransactionKind;
  category: TransactionCategory;
  note: string;
  amount: number;
}

export type AssetBucket =
  | 'checking'
  | 'hysa_nyc'
  | 'emergency'
  | 'retirement'
  | 'brokerage'
  | 'other';

export interface AssetAccount {
  id: string;
  name: string;
  bucket: AssetBucket;
  balance: number;
  expectedApyPct: number;
}

export interface DebtAccount {
  id: string;
  name: string;
  balance: number;
  aprPct: number;
  minPayment: number;
}

export type NycLivingStyle = 'roommates' | 'studio' | 'one_bed';

export type PayFrequency = 'weekly' | 'biweekly' | 'semimonthly' | 'monthly';

export type TaxRegionId =
  | 'us_nyc'
  | 'us_ca_sf'
  | 'us_il_chi'
  | 'us_ma_bos'
  | 'us_wa_sea'
  | 'us_tx_aus'
  | 'us_fl_mia'
  | 'us_co_den'
  | 'us_dc'
  | 'uk_london'
  | 'ca_toronto'
  | 'de_berlin'
  | 'jp_tokyo'
  | 'au_sydney'
  | 'custom';

export interface CustomTaxRates {
  label: string;
  federalOrNationalPct: number;
  stateOrRegionPct: number;
  localCityPct: number;
  payrollSocialPct: number;
}

export interface PlacePreset {
  id: string;
  city: string;
  neighborhood: string;
  country: string;
  taxRegionId: TaxRegionId;
  currencyCode: string;
  monthlyRentRoommate: number;
  monthlyRentSolo: number;
  utilitiesAndWifi: number;
  groceriesAndHousehold: number;
  transitMonthly: number;
  healthAndMisc: number;
  depositMonths: number;
  incomeRuleMultiple: number; // e.g., 40 for NYC 40x, 36 for 3x/mo rule
  ruleNote: string;
  vibe: string;
}

export interface NycPlan {
  hasMoveGoal: boolean;
  cityName: string;
  neighborhoodName: string;
  countryName: string;
  taxRegionId: TaxRegionId;
  depositMonths: number;
  incomeRuleMultiple: number;
  ruleNote: string;
  targetMoveDate: string; // YYYY-MM-DD
  livingStyle: NycLivingStyle;
  monthlyRent: number;
  utilitiesAndWifi: number;
  groceriesAndHousehold: number;
  transitMonthly: number;
  healthAndMisc: number;
  movingCosts: number;
  furnitureSetup: number;
  brokerFeeBuffer: number;
  cushionMonths: number;
}

export type ChecklistPhase = '9-6m' | '6-3m' | '3-1m' | 'move-month';

export interface ChecklistItem {
  id: string;
  phase: ChecklistPhase;
  label: string;
  detail: string;
  done: boolean;
}

export interface GrowthSettings {
  startingAmount: number;
  monthlyContribution: number;
  years: number;
  annualReturnPct: number;
  adjustForInflation: boolean;
  inflationPct: number;
}

export interface HarborState {
  schemaVersion: number;
  displayName: string;
  currencyCode: string;
  hasCustomData: boolean;
  onboardingComplete: boolean;
  payFrequency: PayFrequency;
  currentTaxRegionId: TaxRegionId;
  customTaxRates: CustomTaxRates;
  monthlyTakeHomeIncome: number;
  estimatedGrossAnnualIncome: number;
  preTaxRetirementPct: number;
  employerMatchCaptured: boolean;
  transactions: Transaction[];
  assets: AssetAccount[];
  debts: DebtAccount[];
  nycPlan: NycPlan;
  checklist: ChecklistItem[];
  growth: GrowthSettings;
  savedPlaces: PlacePreset[];
}

export interface GlossaryTerm {
  id: string;
  term: string;
  shortTag: string;
  plainSummary: string;
  realExample: string;
}
