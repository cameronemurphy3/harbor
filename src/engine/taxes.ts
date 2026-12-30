import type { CustomTaxRates, TaxRegionId } from '../types/finance.ts';

export interface TaxBreakdown {
  regionId: TaxRegionId;
  grossAnnual: number;
  preTaxRetirement: number;
  federalOrNational: number;
  stateOrRegion: number;
  localCity: number;
  payrollSocial: number;
  totalTax: number;
  netAnnual: number;
  netMonthly: number;
  effectiveTaxPct: number;
  note: string;
}

type Bracket = readonly [number, number]; // [upperBound, rate]

function calcProgressive(taxable: number, brackets: readonly Bracket[]): number {
  let remaining = Math.max(0, taxable);
  let prev = 0;
  let tax = 0;
  for (const [upper, rate] of brackets) {
    if (remaining <= 0) break;
    const slice = Math.min(remaining, upper - prev);
    tax += slice * rate;
    remaining -= slice;
    prev = upper;
  }
  return tax;
}

// 2026 Single filer simplified US federal brackets (standard deduction $16,100)
const US_FED_2026_SINGLE: readonly Bracket[] = [
  [12400, 0.1],
  [50400, 0.12],
  [105700, 0.22],
  [201775, 0.24],
  [256225, 0.32],
  [640600, 0.35],
  [Number.POSITIVE_INFINITY, 0.37],
];

// 2026 NY State single filer brackets (standard deduction $8,000)
const NY_STATE_2026_SINGLE: readonly Bracket[] = [
  [8500, 0.039],
  [11700, 0.044],
  [13900, 0.0515],
  [80650, 0.054],
  [215400, 0.059],
  [1077550, 0.0685],
  [Number.POSITIVE_INFINITY, 0.0965],
];

// 2026 NYC local tax single filer brackets
const NYC_LOCAL_2026_SINGLE: readonly Bracket[] = [
  [12000, 0.03078],
  [25000, 0.03762],
  [50000, 0.03819],
  [Number.POSITIVE_INFINITY, 0.03876],
];

const SIMPLE_PROFILES: Partial<
  Record<
    TaxRegionId,
    {
      isUs: boolean;
      statePct?: number;
      localPct?: number;
      nationalPct?: number;
      payrollPct?: number;
      note: string;
    }
  >
> = {
  us_ca_sf: { isUs: true, statePct: 0.065, note: 'Approx. US Federal + CA effective state tax + FICA.' },
  us_il_chi: { isUs: true, statePct: 0.0495, note: 'Approx. US Federal + IL flat 4.95% state tax + FICA.' },
  us_ma_bos: { isUs: true, statePct: 0.05, note: 'Approx. US Federal + MA flat 5% state tax + FICA.' },
  us_wa_sea: { isUs: true, statePct: 0, note: 'US Federal + FICA only (0% WA state income tax).' },
  us_tx_aus: { isUs: true, statePct: 0, note: 'US Federal + FICA only (0% TX state income tax).' },
  us_fl_mia: { isUs: true, statePct: 0, note: 'US Federal + FICA only (0% FL state income tax).' },
  us_co_den: { isUs: true, statePct: 0.044, note: 'Approx. US Federal + CO flat 4.4% state tax + FICA.' },
  us_dc: { isUs: true, statePct: 0.062, note: 'Approx. US Federal + D.C. effective local tax + FICA.' },
  uk_london: { isUs: false, nationalPct: 0.19, statePct: 0, localPct: 0, payrollPct: 0.07, note: 'Planning approx.: UK income tax + National Insurance (single earner).' },
  ca_toronto: { isUs: false, nationalPct: 0.15, statePct: 0.075, localPct: 0, payrollPct: 0.065, note: 'Planning approx.: Canada federal + Ontario + CPP/EI.' },
  de_berlin: { isUs: false, nationalPct: 0.21, statePct: 0, localPct: 0, payrollPct: 0.2, note: 'Planning approx.: German income tax + employee social contributions.' },
  jp_tokyo: { isUs: false, nationalPct: 0.09, statePct: 0, localPct: 0.1, payrollPct: 0.145, note: 'Planning approx.: Japan national + 10% resident tax + social insurance.' },
  au_sydney: { isUs: false, nationalPct: 0.21, statePct: 0, localPct: 0, payrollPct: 0.02, note: 'Planning approx.: Australia income tax + 2% Medicare levy.' },
};

export function estimateTaxes(
  grossAnnualIncome: number,
  regionId: TaxRegionId,
  preTaxRetirementPct = 0,
  customRates?: CustomTaxRates,
): TaxBreakdown {
  const gross = Math.max(0, grossAnnualIncome);
  const preTaxPct = Math.max(0, Math.min(50, preTaxRetirementPct)) / 100;
  const preTaxRetirement = gross * preTaxPct;
  const adjustedGross = Math.max(0, gross - preTaxRetirement);

  let federalOrNational = 0;
  let stateOrRegion = 0;
  let localCity = 0;
  let payrollSocial = 0;
  let note = '';

  if (regionId === 'us_nyc') {
    const fedTaxable = Math.max(0, adjustedGross - 16100);
    const nyTaxable = Math.max(0, adjustedGross - 8000);
    federalOrNational = calcProgressive(fedTaxable, US_FED_2026_SINGLE);
    stateOrRegion = calcProgressive(nyTaxable, NY_STATE_2026_SINGLE);
    localCity = calcProgressive(nyTaxable, NYC_LOCAL_2026_SINGLE);
    payrollSocial = Math.min(gross, 184500) * 0.062 + gross * 0.0145;
    note = '2026 single-filer estimate: US Federal + NY State + NYC local tax + FICA (triple tax).';
  } else if (regionId === 'custom') {
    const rates = customRates ?? {
      label: 'Custom',
      federalOrNationalPct: 14,
      stateOrRegionPct: 4,
      localCityPct: 0,
      payrollSocialPct: 7.65,
    };
    federalOrNational = adjustedGross * (Math.max(0, rates.federalOrNationalPct) / 100);
    stateOrRegion = adjustedGross * (Math.max(0, rates.stateOrRegionPct) / 100);
    localCity = adjustedGross * (Math.max(0, rates.localCityPct) / 100);
    payrollSocial = gross * (Math.max(0, rates.payrollSocialPct) / 100);
    note = `Custom rates for ${rates.label || 'your location'}. Adjust any % as laws or cities change.`;
  } else {
    const profile = SIMPLE_PROFILES[regionId] ?? SIMPLE_PROFILES.us_tx_aus!;
    if (profile.isUs) {
      const fedTaxable = Math.max(0, adjustedGross - 16100);
      const stateTaxable = Math.max(0, adjustedGross - 10000);
      federalOrNational = calcProgressive(fedTaxable, US_FED_2026_SINGLE);
      stateOrRegion = stateTaxable * (profile.statePct ?? 0);
      payrollSocial = Math.min(gross, 184500) * 0.062 + gross * 0.0145;
      note = profile.note;
    } else {
      federalOrNational = adjustedGross * (profile.nationalPct ?? 0.16);
      stateOrRegion = adjustedGross * (profile.statePct ?? 0);
      localCity = adjustedGross * (profile.localPct ?? 0);
      payrollSocial = gross * (profile.payrollPct ?? 0.08);
      note = profile.note;
    }
  }

  const totalTax = federalOrNational + stateOrRegion + localCity + payrollSocial;
  const netAnnual = Math.max(0, gross - preTaxRetirement - totalTax);
  const netMonthly = netAnnual / 12;
  const effectiveTaxPct = gross > 0 ? (totalTax / gross) * 100 : 0;

  return {
    regionId,
    grossAnnual: gross,
    preTaxRetirement,
    federalOrNational,
    stateOrRegion,
    localCity,
    payrollSocial,
    totalTax,
    netAnnual,
    netMonthly,
    effectiveTaxPct,
    note,
  };
}
