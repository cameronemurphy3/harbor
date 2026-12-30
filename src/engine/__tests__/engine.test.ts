import assert from 'node:assert/strict';
import test from 'node:test';
import { createDefaultState } from '../../data/defaults.ts';
import { calculateCashFlow } from '../cashFlow.ts';
import { evaluateMoneyLadder, getNextSmartMove } from '../coach.ts';
import { parseBankCsv } from '../csvImport.ts';
import { calculateNycReadiness } from '../nycPlan.ts';
import { calculatePaycheckSplit } from '../paycheck.ts';
import { createRatRaceGame, playRatRaceTurn } from '../ratRace.ts';
import { estimateTaxes } from '../taxes.ts';
import {
  calculateFreedomMetrics,
  calculateNetWorth,
  projectCompoundGrowth,
} from '../wealth.ts';

test('calculateCashFlow computes totals, safe-to-spend, and splits', () => {
  const state = createDefaultState();
  const cf = calculateCashFlow(state.monthlyTakeHomeIncome, state.transactions);

  assert.equal(cf.totalIncome, 4600);
  assert.equal(cf.totalExpenses, 2588);
  assert.equal(cf.nycTransfers, 720);
  assert.equal(cf.investTransfers, 250);
  assert.equal(cf.totalFuture, 970);
  assert.equal(cf.safeToSpendMonthly, 1042);
  assert.ok(cf.safeToSpendWeekly > 240 && cf.safeToSpendWeekly < 242);
  assert.ok(cf.splitPct.needs > 45 && cf.splitPct.needs < 50);
});

test('calculateNycReadiness handles NYC defaults and custom global deposit rules', () => {
  const state = createDefaultState();
  const now = new Date('2026-12-29T12:00:00');
  const nyc = calculateNycReadiness(
    state.nycPlan,
    6200,
    720,
    state.estimatedGrossAnnualIncome,
    now,
  );

  assert.equal(nyc.upfrontTotal, 5250);
  assert.equal(nyc.coreMonthlyTotal, 2520);
  assert.equal(nyc.totalLaunchTarget, 12810);
  assert.equal(nyc.requiredGrossFor40x, 64000);
  assert.equal(nyc.passes40xRule, true);

  // Berlin-style 3x deposit and 36x income rule
  const berlin = calculateNycReadiness(
    {
      ...state.nycPlan,
      cityName: 'Berlin',
      monthlyRent: 1000,
      depositMonths: 3,
      incomeRuleMultiple: 36,
      movingCosts: 500,
      furnitureSetup: 500,
      brokerFeeBuffer: 0,
    },
    1000,
    400,
    40000,
    now,
  );
  assert.equal(berlin.securityDeposit, 3000);
  assert.equal(berlin.upfrontTotal, 5000); // 1000 + 3000 + 500 + 500
  assert.equal(berlin.requiredGrossFor40x, 36000);
  assert.equal(berlin.passes40xRule, true);
});

test('calculateNetWorth and projectCompoundGrowth compute accurately', () => {
  const state = createDefaultState();
  const nw = calculateNetWorth(state.assets, state.debts);

  assert.equal(nw.totalAssets, 19300);
  assert.equal(nw.totalDebts, 8250);
  assert.equal(nw.netWorth, 11050);

  const realGrowth = projectCompoundGrowth({
    startingAmount: 10000,
    monthlyContribution: 500,
    years: 10,
    annualReturnPct: 8,
    adjustForInflation: true,
    inflationPct: 2.5,
  });
  const nominalGrowth = projectCompoundGrowth({
    startingAmount: 10000,
    monthlyContribution: 500,
    years: 10,
    annualReturnPct: 8,
    adjustForInflation: false,
    inflationPct: 2.5,
  });

  assert.equal(realGrowth.points.length, 11);
  assert.equal(realGrowth.totalContributed, 70000);
  assert.ok(nominalGrowth.finalBalance > realGrowth.finalBalance);
});

test('evaluateMoneyLadder and getNextSmartMove work with default state', () => {
  const state = createDefaultState();
  const now = new Date('2026-12-29T12:00:00');
  const nw = calculateNetWorth(state.assets, state.debts);
  const nyc = calculateNycReadiness(
    state.nycPlan,
    nw.totalNycFund,
    720,
    state.estimatedGrossAnnualIncome,
    now,
  );
  const cf = calculateCashFlow(state.monthlyTakeHomeIncome, state.transactions);

  const ladder = evaluateMoneyLadder(nw, nyc, state.employerMatchCaptured);
  assert.equal(ladder[0].status, 'done');
  assert.equal(ladder[1].status, 'current');

  const move = getNextSmartMove(nw, nyc, cf);
  assert.equal(move.targetTab, 'grow');
});

test('estimateTaxes accurately models NYC triple-tax vs no-state-tax vs custom country', () => {
  const nyc = estimateTaxes(80000, 'us_nyc', 0);
  const austin = estimateTaxes(80000, 'us_tx_aus', 0);
  assert.ok(nyc.stateOrRegion > 0);
  assert.ok(nyc.localCity > 0);
  assert.equal(austin.stateOrRegion, 0);
  assert.equal(austin.localCity, 0);
  assert.ok(austin.netMonthly > nyc.netMonthly);

  const custom = estimateTaxes(60000, 'custom', 0, {
    label: 'Lisbon',
    federalOrNationalPct: 20,
    stateOrRegionPct: 0,
    localCityPct: 2,
    payrollSocialPct: 11,
  });
  assert.equal(Math.round(custom.effectiveTaxPct), 33);
  assert.equal(Math.round(custom.netAnnual), 40200);
});

test('calculatePaycheckSplit divides paycheck cleanly', () => {
  const split = calculatePaycheckSplit({
    monthlyTakeHome: 4600,
    payFrequency: 'biweekly',
    monthlyNeeds: 2220,
    requiredMonthlyMoveSave: 800,
    hasHighInterestDebt: true,
    hasMoveGoal: true,
  });
  const total =
    split.billsAndNeeds +
    split.debtBoost +
    split.moveGoalHysa +
    split.investing +
    split.guiltFreeFun;
  assert.ok(Math.abs(total - split.paycheckAmount) < 0.01);
  assert.ok(split.debtBoost > 0);
  assert.ok(split.moveGoalHysa > 0);
});

test('parseBankCsv auto-detects headers, categorizes, and skips duplicates', () => {
  const csv = [
    'Date,Description,Amount',
    '2026-12-18,"TRADER JOE\'S #123",-84.50',
    '2026-12-19,MTA*OMNY SUBWAY,-3.00',
    '2026-12-20,DIRECT DEPOSIT PAYROLL,2100.00',
    '2026-12-19,MTA*OMNY SUBWAY,-3.00',
    'bad,row,NaN',
  ].join('\n');

  const result = parseBankCsv(csv, []);
  assert.equal(result.imported.length, 3);
  assert.equal(result.skippedDuplicates, 1);
  assert.equal(result.skippedInvalid, 1);
  assert.equal(result.imported[0].category, 'food');
  assert.equal(result.imported[1].category, 'transit');
  assert.equal(result.imported[2].kind, 'income');
});

test('calculateFreedomMetrics computes sleep income, debt drain, and months of freedom', () => {
  const state = createDefaultState();
  const fm = calculateFreedomMetrics(state.assets, state.debts, 2520);
  assert.ok(fm.monthlySleepIncome > 70 && fm.monthlySleepIncome < 90);
  assert.ok(fm.monthlyDebtDrain > 40 && fm.monthlyDebtDrain < 50);
  assert.ok(fm.monthsOfFreedom > 4.5 && fm.monthsOfFreedom < 4.7);
});

test('ratRace simulator advances months, updates sleep income, and detects win', () => {
  let game = createRatRaceGame(4000, 2000, 3000);
  assert.equal(game.status, 'playing');
  const startMonth = game.month;
  game = playRatRaceTurn(game, 'accept'); // Card 0: HYSA +25/mo
  assert.equal(game.month, startMonth + 1);
  assert.ok(game.sleepIncomeMonthly > 40);

  // Force near win and accept final card
  game = { ...game, billsMonthly: 500, sleepIncomeMonthly: 480, cash: 5000, cardIndex: 0 };
  game = playRatRaceTurn(game, 'accept');
  assert.equal(game.status, 'won');
});
