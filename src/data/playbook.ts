export interface PlaybookLesson {
  id: string;
  source: string;
  title: string;
  rule: string;
  plainEnglish: string;
  actionTip: string;
}

export const PLAYBOOK_LESSONS: PlaybookLesson[] = [
  {
    id: 'assets-vs-liabilities',
    source: 'Rich Dad Poor Dad',
    title: 'Assets Put Money In. Liabilities Take It Out.',
    rule: 'Buy things that pay you—not things that bill you.',
    plainEnglish:
      'A car payment, credit card balance, or unused subscription drains cash every month. A HYSA, index fund, or skill-based side asset puts cash in your pocket while you sleep.',
    actionTip: 'Check your Grow tab: aim to shift one cash-drainer into an asset this month.',
  },
  {
    id: 'pay-yourself-first',
    source: 'Rich Dad + I Will Teach You to Be Rich',
    title: 'Pay Yourself First (Automate Payday)',
    rule: 'Save & invest the moment money lands—spend what is left.',
    plainEnglish:
      'If you wait until the end of the month to save "whatever is left," life eats it. Automating your Move HYSA and investing transfer on payday makes wealth automatic.',
    actionTip: 'Use the Paycheck Splitter in the Money tab on your very next payday.',
  },
  {
    id: 'wealth-vs-status',
    source: 'The Almanack of Naval Ravikant',
    title: 'Seek Wealth, Not Status',
    rule: 'Wealth is assets that earn while you sleep.',
    plainEnglish:
      'Renting your hours for a paycheck is how you start, not how you finish. Owning equity (like broad index ETFs) means thousands of businesses work for you 24/7.',
    actionTip: 'Watch your Sleep Income grow—even $20/mo proves your money is working.',
  },
  {
    id: 'freedom-not-stuff',
    source: 'The Psychology of Money',
    title: 'Money Buys Time & Options',
    rule: 'Every dollar saved buys a piece of your future freedom.',
    plainEnglish:
      'The highest dividend money pays is waking up knowing you can say "no" to a bad job or move to a new city without panic. That is what Months of Freedom measures.',
    actionTip: 'Build 3–6 months of core bills in cash before taking big investment risks.',
  },
  {
    id: 'simple-path',
    source: 'The Simple Path to Wealth',
    title: 'Time in the Market Beats Timing',
    rule: 'Spend less than you earn, invest the rest in low-cost index funds.',
    plainEnglish:
      'You do not need to pick winning stocks or watch charts. Buying a slice of the whole market consistently and holding for 10–30 years lets compounding do the heavy lifting.',
    actionTip: 'Slide the Years bar in Grow to see how patience multiplies small monthly deposits.',
  },
  {
    id: 'tax-game',
    source: 'How the Economy Works',
    title: 'Earned Income Is Taxed First',
    rule: 'Know the difference between pre-tax, tax-free, and after-tax.',
    plainEnglish:
      'Paychecks get taxed before you see them (Federal + State + City + FICA). Using a 401(k) lowers taxes today; a Roth IRA lets future growth come out 100% tax-free.',
    actionTip: 'Test your 401(k) % in the Money Tax Estimator to see how it lowers your tax bill.',
  },
];
