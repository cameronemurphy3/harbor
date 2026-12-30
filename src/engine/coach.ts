import type { CashFlowSummary } from './cashFlow.ts';
import { formatCurrency } from './format.ts';
import type { NycReadinessSummary } from './nycPlan.ts';
import type { NetWorthSummary } from './wealth.ts';

export interface LadderRung {
  step: number;
  title: string;
  plainWhy: string;
  status: 'done' | 'current' | 'upcoming';
  targetText: string;
}

export interface SmartMove {
  headline: string;
  explanation: string;
  ctaLabel: string;
  targetTab: 'money' | 'nyc' | 'grow';
}

export function evaluateMoneyLadder(
  netWorth: NetWorthSummary,
  nyc: NycReadinessSummary,
  employerMatchCaptured: boolean,
): LadderRung[] {
  const starterGoal = 1500;
  const emergencyGoal = Math.max(4500, nyc.coreMonthlyTotal * 3);

  const checks = [
    netWorth.totalCash >= starterGoal,
    employerMatchCaptured,
    netWorth.highInterestDebt <= 0,
    netWorth.totalEmergency >= emergencyGoal,
    nyc.remainingGap <= 0,
    netWorth.totalInvested >= 25000,
  ];

  const firstIncompleteIndex = checks.findIndex((done) => !done);

  const getStatus = (idx: number): 'done' | 'current' | 'upcoming' => {
    if (checks[idx]) return 'done';
    if (idx === firstIncompleteIndex) return 'current';
    return 'upcoming';
  };

  return [
    {
      step: 1,
      title: 'Starter cash buffer',
      plainWhy: 'Covers a surprise bill without touching a credit card.',
      status: getStatus(0),
      targetText: `${formatCurrency(Math.min(netWorth.totalCash, starterGoal))} / ${formatCurrency(starterGoal)}`,
    },
    {
      step: 2,
      title: 'Employer 401(k) match',
      plainWhy: 'If your job offers a match, grabbing it is instant free money.',
      status: getStatus(1),
      targetText: employerMatchCaptured ? 'Captured' : 'Check HR benefits',
    },
    {
      step: 3,
      title: 'Clear high-interest debt (8%+ APR)',
      plainWhy: 'Paying off a 20%+ card beats almost any stock market return.',
      status: getStatus(2),
      targetText:
        netWorth.highInterestDebt > 0
          ? `${formatCurrency(netWorth.highInterestDebt)} left`
          : 'Cleared!',
    },
    {
      step: 4,
      title: '3-month emergency fund (HYSA)',
      plainWhy: 'Your safety shield so a rough month never derails your life.',
      status: getStatus(3),
      targetText: `${formatCurrency(netWorth.totalEmergency)} / ${formatCurrency(emergencyGoal)}`,
    },
    {
      step: 5,
      title: 'NYC Fall 2027 launch fund',
      plainWhy: 'Money needed within a year stays safe in cash/HYSA — not stocks.',
      status: getStatus(4),
      targetText: `${formatCurrency(nyc.nycSavedSoFar)} / ${formatCurrency(nyc.totalLaunchTarget)}`,
    },
    {
      step: 6,
      title: 'Grow long-term index funds',
      plainWhy: 'Roth IRA ($7,500 limit in 2026 & 2027) + broad low-cost ETFs.',
      status: getStatus(5),
      targetText: `${formatCurrency(netWorth.totalInvested)} invested`,
    },
  ];
}

export function getNextSmartMove(
  netWorth: NetWorthSummary,
  nyc: NycReadinessSummary,
  cashFlow: CashFlowSummary,
): SmartMove {
  if (netWorth.highInterestDebt > 0 && netWorth.highInterestDebt <= 2500) {
    return {
      headline: `Knock out ${formatCurrency(netWorth.highInterestDebt)} in high-interest debt`,
      explanation:
        'High-APR credit cards silently drain cash every month. Clearing this small balance first frees up monthly room and saves guaranteed interest.',
      ctaLabel: 'Review debts in Grow',
      targetTab: 'grow',
    };
  }

  if (!nyc.onTrack && nyc.remainingGap > 0) {
    const gapRounded = Math.ceil(nyc.monthlyGap);
    const dailyEquivalent = Math.ceil(gapRounded / 30);
    return {
      headline: `Close a ${formatCurrency(gapRounded)}/mo gap to reach NYC comfortably`,
      explanation: `To hit ${formatCurrency(nyc.totalLaunchTarget)} by your target move date, you need about ${formatCurrency(nyc.requiredMonthlySave)}/mo. Finding ~${formatCurrency(dailyEquivalent)}/day — or testing a roommate budget — gets you back on pace.`,
      ctaLabel: 'Tune your NYC Plan',
      targetTab: 'nyc',
    };
  }

  if (cashFlow.safeToSpendMonthly < 0) {
    return {
      headline: `You’re over this month’s plan by ${formatCurrency(Math.abs(cashFlow.safeToSpendMonthly))}`,
      explanation:
        'Your logged bills and savings goals exceed your take-home pay right now. Trim one "wants" category or pause investing briefly while you protect cash.',
      ctaLabel: 'Check Money tab',
      targetTab: 'money',
    };
  }

  if (!nyc.passes40xRule) {
    return {
      headline: 'Plan ahead for NYC’s 40× rent rule',
      explanation: `At your target rent, landlords usually look for ${formatCurrency(nyc.requiredGrossFor40x)}/yr before tax. Consider a roommate, slightly lower rent, or lining up a guarantor early.`,
      ctaLabel: 'Adjust rent in NYC Plan',
      targetTab: 'nyc',
    };
  }

  return {
    headline: 'You’re on track for NYC — let extra dollars compound',
    explanation:
      'Your move pace looks solid! Keep NYC cash parked safely in a HYSA and explore how putting an extra $100–$200/month into broad index funds grows over 10–20 years.',
    ctaLabel: 'Play with growth chart',
    targetTab: 'grow',
  };
}
