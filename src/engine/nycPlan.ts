import type { AssetAccount, NycPlan } from '../types/finance.ts';

export interface NycReadinessSummary {
  daysRemaining: number;
  monthsRemaining: number;
  upfrontTotal: number;
  firstMonthRent: number;
  securityDeposit: number;
  coreMonthlyTotal: number;
  cushionTotal: number;
  totalLaunchTarget: number;
  nycSavedSoFar: number;
  remainingGap: number;
  progressPct: number;
  requiredMonthlySave: number;
  currentMonthlySave: number;
  monthlyGap: number;
  projectedAtMoveDate: number;
  onTrack: boolean;
  requiredGrossFor40x: number;
  requiredGrossForGuarantor80x: number;
  passes40xRule: boolean;
}

export function getNycDedicatedSavings(assets: AssetAccount[]): number {
  return assets
    .filter((a) => a.bucket === 'hysa_nyc')
    .reduce((sum, a) => sum + Math.max(0, a.balance), 0);
}

export function getMonthsAndDaysUntil(
  targetIsoDate: string,
  now: Date = new Date(),
): { daysRemaining: number; monthsRemaining: number } {
  const target = new Date(`${targetIsoDate}T12:00:00`);
  if (Number.isNaN(target.getTime())) {
    return { daysRemaining: 245, monthsRemaining: 8 };
  }
  const diffMs = target.getTime() - now.getTime();
  const daysRemaining = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
  const monthsRemaining = Math.max(0.5, daysRemaining / 30.4375);
  return { daysRemaining, monthsRemaining };
}

export function calculateNycReadiness(
  plan: NycPlan,
  nycSavedSoFar: number,
  currentMonthlyNycSave: number,
  estimatedGrossAnnualIncome: number,
  now: Date = new Date(),
): NycReadinessSummary {
  const { daysRemaining, monthsRemaining } = getMonthsAndDaysUntil(plan.targetMoveDate, now);

  const firstMonthRent = Math.max(0, plan.monthlyRent);
  const depositMult = Math.max(0, plan.depositMonths ?? 1);
  const ruleMult = Math.max(1, plan.incomeRuleMultiple ?? 40);
  const securityDeposit = firstMonthRent * depositMult;

  const upfrontTotal = plan.hasMoveGoal
    ? firstMonthRent +
      securityDeposit +
      Math.max(0, plan.brokerFeeBuffer) +
      Math.max(0, plan.movingCosts) +
      Math.max(0, plan.furnitureSetup)
    : 0;

  const coreMonthlyTotal =
    firstMonthRent +
    Math.max(0, plan.utilitiesAndWifi) +
    Math.max(0, plan.groceriesAndHousehold) +
    Math.max(0, plan.transitMonthly) +
    Math.max(0, plan.healthAndMisc);

  const cushionTotal = coreMonthlyTotal * Math.max(0, plan.cushionMonths);
  const totalLaunchTarget = plan.hasMoveGoal ? upfrontTotal + cushionTotal : cushionTotal;

  const saved = Math.max(0, nycSavedSoFar);
  const remainingGap = Math.max(0, totalLaunchTarget - saved);
  const progressPct =
    totalLaunchTarget > 0 ? Math.min(100, (saved / totalLaunchTarget) * 100) : 100;

  const requiredMonthlySave = remainingGap > 0 ? remainingGap / monthsRemaining : 0;
  const currentMonthlySave = Math.max(0, currentMonthlyNycSave);
  const monthlyGap = Math.max(0, requiredMonthlySave - currentMonthlySave);
  const projectedAtMoveDate = saved + currentMonthlySave * monthsRemaining;
  const onTrack = projectedAtMoveDate >= totalLaunchTarget;

  const requiredGrossFor40x = firstMonthRent * ruleMult;
  const requiredGrossForGuarantor80x = firstMonthRent * (ruleMult * 2);
  const passes40xRule = !plan.hasMoveGoal || estimatedGrossAnnualIncome >= requiredGrossFor40x;

  return {
    daysRemaining,
    monthsRemaining,
    upfrontTotal,
    firstMonthRent,
    securityDeposit,
    coreMonthlyTotal,
    cushionTotal,
    totalLaunchTarget,
    nycSavedSoFar: saved,
    remainingGap,
    progressPct,
    requiredMonthlySave,
    currentMonthlySave,
    monthlyGap,
    projectedAtMoveDate,
    onTrack,
    requiredGrossFor40x,
    requiredGrossForGuarantor80x,
    passes40xRule,
  };
}
