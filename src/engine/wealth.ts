import type { AssetAccount, DebtAccount, GrowthSettings } from '../types/finance.ts';

export interface NetWorthSummary {
  totalAssets: number;
  totalCash: number;
  totalEmergency: number;
  totalNycFund: number;
  totalInvested: number;
  totalDebts: number;
  highInterestDebt: number;
  netWorth: number;
}

export interface FreedomMetrics {
  monthlySleepIncome: number;
  monthlyDebtDrain: number;
  netPassiveMonthly: number;
  monthsOfFreedom: number;
  freedomPct: number;
}

export function calculateFreedomMetrics(
  assets: AssetAccount[],
  debts: DebtAccount[],
  coreMonthlyLiving: number,
): FreedomMetrics {
  let annualSleep = 0;
  let liquidCash = 0;
  for (const a of assets) {
    const bal = Math.max(0, a.balance);
    const apy = Math.max(0, a.expectedApyPct) / 100;
    annualSleep += bal * apy;
    if (a.bucket === 'checking' || a.bucket === 'emergency' || a.bucket === 'hysa_nyc') {
      liquidCash += bal;
    }
  }

  let annualDebtDrain = 0;
  for (const d of debts) {
    const bal = Math.max(0, d.balance);
    const apr = Math.max(0, d.aprPct) / 100;
    annualDebtDrain += bal * apr;
  }

  const monthlySleepIncome = annualSleep / 12;
  const monthlyDebtDrain = annualDebtDrain / 12;
  const netPassiveMonthly = monthlySleepIncome - monthlyDebtDrain;
  const monthlyBase = Math.max(1, coreMonthlyLiving);
  const monthsOfFreedom = liquidCash / monthlyBase;
  const freedomPct = Math.min(100, (monthlySleepIncome / monthlyBase) * 100);

  return {
    monthlySleepIncome,
    monthlyDebtDrain,
    netPassiveMonthly,
    monthsOfFreedom,
    freedomPct,
  };
}

export interface GrowthPoint {
  year: number;
  contributed: number;
  balance: number;
  earned: number;
}

export interface GrowthProjection {
  points: GrowthPoint[];
  finalBalance: number;
  totalContributed: number;
  totalEarned: number;
  effectiveAnnualRatePct: number;
  monthlyIncomeAt4PctRule: number;
}

export function calculateNetWorth(
  assets: AssetAccount[],
  debts: DebtAccount[],
): NetWorthSummary {
  let totalAssets = 0;
  let totalCash = 0;
  let totalEmergency = 0;
  let totalNycFund = 0;
  let totalInvested = 0;

  for (const a of assets) {
    const bal = Math.max(0, a.balance);
    totalAssets += bal;
    if (a.bucket === 'checking') totalCash += bal;
    if (a.bucket === 'emergency') {
      totalCash += bal;
      totalEmergency += bal;
    }
    if (a.bucket === 'hysa_nyc') {
      totalCash += bal;
      totalNycFund += bal;
    }
    if (a.bucket === 'retirement' || a.bucket === 'brokerage') {
      totalInvested += bal;
    }
  }

  let totalDebts = 0;
  let highInterestDebt = 0;
  for (const d of debts) {
    const bal = Math.max(0, d.balance);
    totalDebts += bal;
    if (d.aprPct >= 8) {
      highInterestDebt += bal;
    }
  }

  return {
    totalAssets,
    totalCash,
    totalEmergency,
    totalNycFund,
    totalInvested,
    totalDebts,
    highInterestDebt,
    netWorth: totalAssets - totalDebts,
  };
}

export function projectCompoundGrowth(settings: GrowthSettings): GrowthProjection {
  const start = Math.max(0, settings.startingAmount);
  const monthly = Math.max(0, settings.monthlyContribution);
  const years = Math.max(1, Math.min(45, Math.round(settings.years)));

  const nominal = settings.annualReturnPct / 100;
  const inflation = settings.inflationPct / 100;
  const effectiveAnnual = settings.adjustForInflation
    ? (1 + nominal) / (1 + inflation) - 1
    : nominal;
  const monthlyRate = effectiveAnnual / 12;

  const points: GrowthPoint[] = [
    {
      year: 0,
      contributed: start,
      balance: start,
      earned: 0,
    },
  ];

  let balance = start;
  let contributed = start;

  for (let y = 1; y <= years; y++) {
    for (let m = 0; m < 12; m++) {
      balance = balance * (1 + monthlyRate) + monthly;
      contributed += monthly;
    }
    points.push({
      year: y,
      contributed,
      balance,
      earned: balance - contributed,
    });
  }

  const finalPoint = points[points.length - 1];
  const monthlyIncomeAt4PctRule = (finalPoint.balance * 0.04) / 12;

  return {
    points,
    finalBalance: finalPoint.balance,
    totalContributed: finalPoint.contributed,
    totalEarned: finalPoint.earned,
    effectiveAnnualRatePct: effectiveAnnual * 100,
    monthlyIncomeAt4PctRule,
  };
}
