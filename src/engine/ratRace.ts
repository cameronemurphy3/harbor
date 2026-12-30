export type RatRaceCardKind = 'asset' | 'trap' | 'boost' | 'curveball';

export interface RatRaceCard {
  id: string;
  kind: RatRaceCardKind;
  title: string;
  lessonTag: string;
  description: string;
  cashDelta: number; // negative = costs cash upfront, positive = adds cash
  monthlySleepDelta: number; // + = adds passive income/mo
  monthlyBillsDelta: number; // + = adds monthly drain, - = reduces monthly bills
  debtDelta: number; // + = adds debt
  acceptLabel: string;
  passLabel: string;
  takeaway: string;
}

export interface RatRaceGameState {
  month: number;
  cash: number;
  salaryMonthly: number;
  billsMonthly: number;
  sleepIncomeMonthly: number;
  debtBalance: number;
  status: 'playing' | 'won' | 'lost';
  cardIndex: number;
  lastOutcome: string;
}

export const RAT_RACE_DECK: RatRaceCard[] = [
  {
    id: 'rr_hysa',
    kind: 'asset',
    title: 'Move Idle Cash to a 4% HYSA',
    lessonTag: 'Rich Dad · Put cash to work',
    description: 'Your checking cash earns 0.01%. Moving $1,500 into a safe HYSA earns interest while you sleep.',
    cashDelta: -50, // tiny setup/buffer
    monthlySleepDelta: 25,
    monthlyBillsDelta: 0,
    debtDelta: 0,
    acceptLabel: 'Move cash (+25/mo)',
    passLabel: 'Leave it idle',
    takeaway: 'Idle cash loses to inflation. Safe HYSAs start your Sleep Income flywheel with zero market risk.',
  },
  {
    id: 'rr_car',
    kind: 'trap',
    title: 'Flashy Car Upgrade',
    lessonTag: 'Rich Dad · Liability Trap',
    description: 'A sleek upgrade only needs $600 down—but adds a $420/mo payment that takes money out of your pocket.',
    cashDelta: -600,
    monthlySleepDelta: 0,
    monthlyBillsDelta: 420,
    debtDelta: 12000,
    acceptLabel: 'Buy it (-$420/mo)',
    passLabel: 'Pass & keep cash',
    takeaway: 'Looking rich today slows down becoming wealthy tomorrow. Liabilities drain monthly freedom.',
  },
  {
    id: 'rr_etf',
    kind: 'asset',
    title: 'Broad Index Fund Slice',
    lessonTag: 'Naval · Own equity, not just hours',
    description: 'Invest $1,800 into a low-cost total-market ETF that compounds and pays steady dividends.',
    cashDelta: -1800,
    monthlySleepDelta: 65,
    monthlyBillsDelta: 0,
    debtDelta: 0,
    acceptLabel: 'Invest $1,800 (+65/mo)',
    passLabel: 'Skip this deal',
    takeaway: 'Ownership lets thousands of companies work for you while you sleep.',
  },
  {
    id: 'rr_subs',
    kind: 'boost',
    title: 'Audit & Trim Unused Bills',
    lessonTag: 'Ramit · Conscious Spending',
    description: 'Cut forgotten subscriptions and negotiate your internet bill—permanently lowering monthly expenses.',
    cashDelta: 0,
    monthlySleepDelta: 0,
    monthlyBillsDelta: -140,
    debtDelta: 0,
    acceptLabel: 'Trim bills (-$140/mo)',
    passLabel: 'Keep everything',
    takeaway: 'Lowering fixed bills brings the finish line closer—you need less Sleep Income to be free.',
  },
  {
    id: 'rr_skill',
    kind: 'boost',
    title: 'Weekend Digital Skill Project',
    lessonTag: 'Naval · Specific Knowledge',
    description: 'Spend $300 and a few weekends building a small digital product or freelance retainer.',
    cashDelta: -300,
    monthlySleepDelta: 180,
    monthlyBillsDelta: 0,
    debtDelta: 0,
    acceptLabel: 'Build it (+$180/mo)',
    passLabel: 'Stay in comfort zone',
    takeaway: 'Skills + leverage (code, media, capital) create income that is not tied 1-for-1 to your clock.',
  },
  {
    id: 'rr_repair',
    kind: 'curveball',
    title: 'Surprise Medical / Travel Bill',
    lessonTag: 'Housel · Room for Error',
    description: 'Life happens: an unexpected $750 bill hits this month. Your cash cushion absorbs it.',
    cashDelta: -750,
    monthlySleepDelta: 0,
    monthlyBillsDelta: 0,
    debtDelta: 0,
    acceptLabel: 'Pay from cushion',
    passLabel: 'Put on 22% card',
    takeaway: 'A cash buffer keeps normal life surprises from turning into high-interest debt.',
  },
  {
    id: 'rr_dividend',
    kind: 'asset',
    title: 'Automated Index + Roth Contribution',
    lessonTag: 'Simple Path · Automate Wealth',
    description: 'Put $2,200 to work in a tax-advantaged index portfolio. Compounding accelerates.',
    cashDelta: -2200,
    monthlySleepDelta: 115,
    monthlyBillsDelta: 0,
    debtDelta: 0,
    acceptLabel: 'Invest $2,200 (+115/mo)',
    passLabel: 'Hold cash',
    takeaway: 'Automating boring index investing beats trying to time the market.',
  },
  {
    id: 'rr_lifestyle',
    kind: 'trap',
    title: 'Luxury Apartment FOMO',
    lessonTag: 'Psychology of Money · Enough',
    description: 'A trendy building wants $1,000 upfront and adds $550/mo to your rent.',
    cashDelta: -1000,
    monthlySleepDelta: 0,
    monthlyBillsDelta: 550,
    debtDelta: 0,
    acceptLabel: 'Upgrade (-$550/mo)',
    passLabel: 'Stay lean & free',
    takeaway: 'Keeping fixed costs modest is the fastest shortcut to buying back your time.',
  },
  {
    id: 'rr_asset_big',
    kind: 'asset',
    title: 'High-Cashflow Ownership Deal',
    lessonTag: 'Rich Dad · Escape Velocity',
    description: 'Reinvest $2,500 into a diversified income asset + small equity stake.',
    cashDelta: -2500,
    monthlySleepDelta: 240,
    monthlyBillsDelta: 0,
    debtDelta: 0,
    acceptLabel: 'Buy asset (+240/mo)',
    passLabel: 'Pass',
    takeaway: 'Once Sleep Income passes your monthly bills, work becomes optional—you escaped the Rat Race.',
  },
];

export function createRatRaceGame(
  salaryMonthly = 4200,
  billsMonthly = 2800,
  startingCash = 2400,
): RatRaceGameState {
  // Start scaled so a round is brisk & winnable in ~5-8 turns
  const scaledBills = Math.max(800, Math.round(billsMonthly * 0.25));
  const scaledSalary = Math.max(scaledBills + 450, Math.round(salaryMonthly * 0.35));
  return {
    month: 1,
    cash: Math.max(1200, Math.round(startingCash * 0.75)),
    salaryMonthly: scaledSalary,
    billsMonthly: scaledBills,
    sleepIncomeMonthly: 40,
    debtBalance: 800,
    status: 'playing',
    cardIndex: 0,
    lastOutcome: 'Goal: grow Sleep Income until it covers your Monthly Bills!',
  };
}

export function playRatRaceTurn(
  game: RatRaceGameState,
  action: 'accept' | 'pass' | 'pay_debt',
): RatRaceGameState {
  if (game.status !== 'playing') return game;

  const card = RAT_RACE_DECK[game.cardIndex % RAT_RACE_DECK.length];
  let nextCash = game.cash + (game.salaryMonthly + game.sleepIncomeMonthly - game.billsMonthly);
  let nextSleep = game.sleepIncomeMonthly;
  let nextBills = game.billsMonthly;
  let nextDebt = game.debtBalance;
  let outcome = '';

  if (action === 'pay_debt') {
    const pay = Math.min(nextDebt, Math.max(0, nextCash), 500);
    nextCash -= pay;
    nextDebt -= pay;
    nextBills = Math.max(200, nextBills - Math.round(pay * 0.04));
    outcome = `Paid $${pay} off debt—freed up $${Math.round(pay * 0.04)}/mo in bills.`;
  } else if (action === 'accept') {
    if (card.cashDelta < 0 && nextCash < Math.abs(card.cashDelta)) {
      return {
        ...game,
        lastOutcome: `Need $${Math.abs(card.cashDelta)} cash for "${card.title}". Pass or save a month!`,
      };
    }
    nextCash += card.cashDelta;
    nextSleep = Math.max(0, nextSleep + card.monthlySleepDelta);
    nextBills = Math.max(200, nextBills + card.monthlyBillsDelta);
    nextDebt = Math.max(0, nextDebt + card.debtDelta);
    outcome = card.takeaway;
  } else {
    // Pass
    if (card.kind === 'curveball') {
      nextDebt += Math.abs(card.cashDelta);
      nextBills += 25;
      outcome = 'Put the surprise bill on a credit card (+25/mo interest drain).';
    } else {
      outcome = `Passed on "${card.title}". Kept your cash flexible.`;
    }
  }

  let status: RatRaceGameState['status'] = 'playing';
  if (nextSleep >= nextBills) {
    status = 'won';
    outcome = `You escaped the Rat Race in ${game.month} months! Sleep Income ($${nextSleep}/mo) now covers your bills ($${nextBills}/mo).`;
  } else if (nextCash < 0) {
    status = 'lost';
    outcome = 'Ran out of cash! Keep a larger cushion and avoid lifestyle traps next run.';
  }

  return {
    month: game.month + 1,
    cash: Math.round(nextCash),
    salaryMonthly: game.salaryMonthly,
    billsMonthly: Math.round(nextBills),
    sleepIncomeMonthly: Math.round(nextSleep),
    debtBalance: Math.round(nextDebt),
    status,
    cardIndex: (game.cardIndex + 1) % RAT_RACE_DECK.length,
    lastOutcome: outcome,
  };
}
