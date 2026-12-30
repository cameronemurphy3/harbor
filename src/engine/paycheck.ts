import type { PayFrequency } from '../types/finance.ts';

export const PAY_PERIODS_PER_YEAR: Record<PayFrequency, number> = {
  weekly: 52,
  biweekly: 26,
  semimonthly: 24,
  monthly: 12,
};

export interface PaycheckSplit {
  paycheckAmount: number;
  payFrequency: PayFrequency;
  billsAndNeeds: number;
  moveGoalHysa: number;
  debtBoost: number;
  investing: number;
  guiltFreeFun: number;
}

export function calculatePaycheckSplit(params: {
  monthlyTakeHome: number;
  payFrequency: PayFrequency;
  monthlyNeeds: number;
  requiredMonthlyMoveSave: number;
  hasHighInterestDebt: boolean;
  hasMoveGoal: boolean;
}): PaycheckSplit {
  const periodsPerMonth = PAY_PERIODS_PER_YEAR[params.payFrequency] / 12;
  const paycheckAmount = params.monthlyTakeHome / periodsPerMonth;

  const billsAndNeeds = Math.min(paycheckAmount, params.monthlyNeeds / periodsPerMonth);
  let remaining = Math.max(0, paycheckAmount - billsAndNeeds);

  const debtBoost =
    params.hasHighInterestDebt && remaining > 0 ? Math.min(remaining * 0.4, 250) : 0;
  remaining -= debtBoost;

  const targetMovePerCheck = params.hasMoveGoal
    ? Math.max(0, params.requiredMonthlyMoveSave / periodsPerMonth)
    : 0;
  const moveGoalHysa = params.hasMoveGoal
    ? Math.min(remaining * 0.7, targetMovePerCheck)
    : 0;
  remaining -= moveGoalHysa;

  const investing = remaining * 0.35;
  remaining -= investing;

  const guiltFreeFun = Math.max(0, remaining);

  return {
    paycheckAmount,
    payFrequency: params.payFrequency,
    billsAndNeeds,
    moveGoalHysa,
    debtBoost,
    investing,
    guiltFreeFun,
  };
}
