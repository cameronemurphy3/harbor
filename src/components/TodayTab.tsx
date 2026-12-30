import { ArrowRight, CheckCircle2, Compass, Sparkles, TrendingUp } from 'lucide-react';
import type { CashFlowSummary } from '../engine/cashFlow.ts';
import type { SmartMove } from '../engine/coach.ts';
import { formatCurrency, formatPct, formatShortDate } from '../engine/format.ts';
import type { NycReadinessSummary } from '../engine/nycPlan.ts';
import type { FreedomMetrics, NetWorthSummary } from '../engine/wealth.ts';
import type { ChecklistItem, NycPlan, TabId } from '../types/finance.ts';

interface TodayTabProps {
  nyc: NycReadinessSummary;
  plan: NycPlan;
  cashFlow: CashFlowSummary;
  netWorth: NetWorthSummary;
  freedom: FreedomMetrics;
  smartMove: SmartMove;
  currencyCode: string;
  checklist: ChecklistItem[];
  onNavigate: (tab: TabId) => void;
  onOpenLog: () => void;
  onOpenWizard: () => void;
}

export function TodayTab({
  nyc,
  plan,
  cashFlow,
  netWorth,
  freedom,
  smartMove,
  currencyCode,
  checklist,
  onNavigate,
  onOpenLog,
  onOpenWizard,
}: TodayTabProps) {
  const doneCount = checklist.filter((c) => c.done).length;
  const totalChecks = checklist.length;
  const fmt = (v: number) => formatCurrency(v, { currencyCode });

  return (
    <>
      <section className="card-hero" aria-label="Move or Cushion Countdown">
        <div className="row-between">
          <p className="eyebrow">
            {plan.hasMoveGoal
              ? `${plan.cityName} · ${formatShortDate(plan.targetMoveDate)}`
              : 'Safety & Wealth Cushion'}
          </p>
          <span
            className="pill"
            style={{
              background: nyc.onTrack ? 'rgba(154, 209, 177, 0.25)' : 'rgba(246, 228, 205, 0.22)',
              color: '#f6f4ef',
            }}
          >
            {plan.hasMoveGoal ? `${nyc.daysRemaining} days left` : `${plan.cushionMonths}-mo target`}
          </span>
        </div>

        <p className="display-num">{fmt(nyc.nycSavedSoFar)}</p>
        <p style={{ margin: 0, fontSize: 13, color: 'rgba(246,244,239,0.82)' }}>
          saved of <strong>{fmt(nyc.totalLaunchTarget)}</strong>{' '}
          {plan.hasMoveGoal ? `${plan.cityName} launch target` : 'safety cushion'} (
          {formatPct(nyc.progressPct)})
        </p>

        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${nyc.progressPct}%` }} />
        </div>

        <div className="row-between" style={{ fontSize: 12, color: 'rgba(246,244,239,0.82)' }}>
          <span>
            Need <strong>{fmt(nyc.requiredMonthlySave)}/mo</strong>
          </span>
          <span>
            Saving <strong>{fmt(nyc.currentMonthlySave)}/mo</strong>
          </span>
        </div>
      </section>

      <section className="card card-tint">
        <div className="row-between" style={{ marginBottom: 6 }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 12,
              fontWeight: 700,
              color: 'var(--primary)',
            }}
          >
            <Sparkles size={14} /> Your Next 1 Smart Move
          </span>
          <button type="button" className="btn btn-soft btn-sm" onClick={onOpenWizard}>
            60s Setup
          </button>
        </div>
        <h2 style={{ fontSize: 16, margin: '0 0 6px', lineHeight: 1.3 }}>
          {smartMove.headline}
        </h2>
        <p className="muted" style={{ marginBottom: 12 }}>
          {smartMove.explanation}
        </p>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => onNavigate(smartMove.targetTab)}
        >
          {smartMove.ctaLabel} <ArrowRight size={14} />
        </button>
      </section>

      <div className="grid-2">
        <div className="card" style={{ padding: 14 }}>
          <p className="metric-label">Safe to spend</p>
          <p
            className="metric-val"
            style={{
              color: cashFlow.safeToSpendMonthly < 0 ? 'var(--danger)' : 'var(--text)',
            }}
          >
            {fmt(cashFlow.safeToSpendMonthly)}
          </p>
          <p className="metric-sub">
            ~{fmt(cashFlow.safeToSpendWeekly)}/wk left this month
          </p>
        </div>

        <div className="card" style={{ padding: 14 }}>
          <p className="metric-label">Months of Freedom</p>
          <p className="metric-val">{freedom.monthsOfFreedom.toFixed(1)} mo</p>
          <p className="metric-sub">
            Sleep income: <strong>{fmt(freedom.monthlySleepIncome)}/mo</strong>
          </p>
        </div>
      </div>

      <section className="card">
        <div className="section-title">
          <span>Quick Snapshot</span>
          <button type="button" className="btn btn-soft btn-sm" onClick={onOpenLog}>
            + Log money
          </button>
        </div>

        <div className="list-stack">
          <button
            type="button"
            className="list-row"
            onClick={() => onNavigate('nyc')}
            style={{ border: 'none', background: 'transparent', width: '100%', textAlign: 'left', cursor: 'pointer', padding: '10px 0', borderBottom: '1px solid var(--border)' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Compass size={18} color="var(--primary)" />
              <div>
                <p className="list-title">
                  {plan.hasMoveGoal ? `${plan.cityName} Move Checklist` : 'Readiness Checklist'}
                </p>
                <p className="list-sub">
                  {doneCount} of {totalChecks} steps · {plan.incomeRuleMultiple}× rule{' '}
                  {nyc.passes40xRule ? 'looks good' : 'needs plan'}
                </p>
              </div>
            </div>
            <span className={`pill ${nyc.onTrack ? 'pill-success' : 'pill-warn'}`}>
              {nyc.onTrack ? 'On pace' : `${fmt(nyc.monthlyGap)} short`}
            </span>
          </button>

          <button
            type="button"
            className="list-row"
            onClick={() => onNavigate('grow')}
            style={{ border: 'none', background: 'transparent', width: '100%', textAlign: 'left', cursor: 'pointer', padding: '10px 0', borderBottom: '1px solid var(--border)' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <TrendingUp size={18} color="var(--primary)" />
              <div>
                <p className="list-title">Long-Term Investments</p>
                <p className="list-sub">Retirement + index funds growing quietly</p>
              </div>
            </div>
            <span className="tx-amount">{fmt(netWorth.totalInvested)}</span>
          </button>

          <button
            type="button"
            className="list-row"
            onClick={() => onNavigate('money')}
            style={{ border: 'none', background: 'transparent', width: '100%', textAlign: 'left', cursor: 'pointer', padding: '10px 0 2px' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <CheckCircle2 size={18} color="var(--primary)" />
              <div>
                <p className="list-title">Kept of monthly pay</p>
                <p className="list-sub">Goal: keep 20%+ moving toward your future</p>
              </div>
            </div>
            <span className="pill pill-success">{formatPct(cashFlow.savingsRatePct)}</span>
          </button>
        </div>
      </section>
    </>
  );
}
