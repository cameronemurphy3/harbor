import { CATEGORY_META } from '../data/defaults.ts';
import type { Transaction } from '../types/finance.ts';

export interface CashFlowSummary {
  baseIncome: number;
  extraIncome: number;
  totalIncome: number;
  totalExpenses: number;
  nycTransfers: number;
  investTransfers: number;
  totalFuture: number;
  needsSpent: number;
  wantsSpent: number;
  safeToSpendMonthly: number;
  safeToSpendWeekly: number;
  savingsRatePct: number;
  splitPct: {
    needs: number;
    wants: number;
    future: number;
  };
}

export function calculateCashFlow(
  monthlyTakeHomeIncome: number,
  transactions: Transaction[],
): CashFlowSummary {
  const baseIncome = Math.max(0, monthlyTakeHomeIncome);
  let extraIncome = 0;
  let totalExpenses = 0;
  let nycTransfers = 0;
  let investTransfers = 0;
  let needsSpent = 0;
  let wantsSpent = 0;

  for (const tx of transactions) {
    const amount = Math.max(0, tx.amount);
    if (tx.kind === 'income') {
      extraIncome += amount;
    } else if (tx.kind === 'transfer_nyc') {
      nycTransfers += amount;
    } else if (tx.kind === 'transfer_invest') {
      investTransfers += amount;
    } else {
      totalExpenses += amount;
      const group = CATEGORY_META[tx.category]?.group ?? 'wants';
      if (group === 'needs') {
        needsSpent += amount;
      } else {
        wantsSpent += amount;
      }
    }
  }

  const totalIncome = baseIncome + extraIncome;
  const totalFuture = nycTransfers + investTransfers;
  const safeToSpendMonthly = totalIncome - totalExpenses - totalFuture;
  const safeToSpendWeekly = safeToSpendMonthly / 4.33;
  const savingsRatePct =
    totalIncome > 0 ? ((totalFuture + Math.max(0, safeToSpendMonthly)) / totalIncome) * 100 : 0;

  const pct = (part: number) => (totalIncome > 0 ? (part / totalIncome) * 100 : 0);

  return {
    baseIncome,
    extraIncome,
    totalIncome,
    totalExpenses,
    nycTransfers,
    investTransfers,
    totalFuture,
    needsSpent,
    wantsSpent,
    safeToSpendMonthly,
    safeToSpendWeekly,
    savingsRatePct,
    splitPct: {
      needs: pct(needsSpent),
      wants: pct(wantsSpent),
      future: pct(totalFuture),
    },
  };
}
