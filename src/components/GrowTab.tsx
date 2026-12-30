import { Check, ChevronDown, ChevronUp, Gamepad2, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { GLOSSARY_TERMS, RETURN_PRESETS } from '../data/defaults.ts';
import { PLAYBOOK_LESSONS } from '../data/playbook.ts';
import type { LadderRung } from '../engine/coach.ts';
import { formatCurrency, formatPct } from '../engine/format.ts';
import {
  createRatRaceGame,
  playRatRaceTurn,
  RAT_RACE_DECK,
  type RatRaceGameState,
} from '../engine/ratRace.ts';
import type {
  FreedomMetrics,
  GrowthProjection,
  NetWorthSummary,
} from '../engine/wealth.ts';
import type { AssetAccount, DebtAccount, GrowthSettings } from '../types/finance.ts';
import { CompoundChart } from './CompoundChart.tsx';

interface GrowTabProps {
  currencyCode: string;
  monthlyTakeHomeIncome: number;
  coreMonthlyLiving: number;
  assets: AssetAccount[];
  debts: DebtAccount[];
  netWorth: NetWorthSummary;
  freedom: FreedomMetrics;
  ladder: LadderRung[];
  employerMatchCaptured: boolean;
  growth: GrowthSettings;
  projection: GrowthProjection;
  onUpdateAsset: (id: string, balance: number) => void;
  onUpdateDebt: (id: string, patch: Partial<DebtAccount>) => void;
  onToggleEmployerMatch: () => void;
  onUpdateGrowth: (patch: Partial<GrowthSettings>) => void;
}

export function GrowTab({
  currencyCode,
  monthlyTakeHomeIncome,
  coreMonthlyLiving,
  assets,
  debts,
  netWorth,
  freedom,
  ladder,
  employerMatchCaptured,
  growth,
  projection,
  onUpdateAsset,
  onUpdateDebt,
  onToggleEmployerMatch,
  onUpdateGrowth,
}: GrowTabProps) {
  const [openTermId, setOpenTermId] = useState<string | null>('compound');
  const [learnMode, setLearnMode] = useState<'playbook' | 'game' | 'glossary'>('playbook');
  const [game, setGame] = useState<RatRaceGameState>(() =>
    createRatRaceGame(monthlyTakeHomeIncome, coreMonthlyLiving, netWorth.totalCash),
  );

  const fmt = (v: number) => formatCurrency(v, { currencyCode });
  const currentCard = RAT_RACE_DECK[game.cardIndex % RAT_RACE_DECK.length];
  const gameFreedomPct = Math.min(
    100,
    Math.round((game.sleepIncomeMonthly / Math.max(1, game.billsMonthly)) * 100),
  );

  return (
    <>
      <section className="card card-tint">
        <div className="section-title">
          <span>Your Freedom &amp; Cashflow Lens</span>
          <span className="pill pill-success">
            {freedom.monthsOfFreedom.toFixed(1)} mo cushion
          </span>
        </div>
        <div className="grid-2" style={{ gap: 8 }}>
          <div className="metric-box" style={{ background: 'var(--surface)' }}>
            <p className="metric-label">Puts Money In (Sleep)</p>
            <p className="metric-val" style={{ fontSize: 17, color: 'var(--success)' }}>
              +{fmt(freedom.monthlySleepIncome)}/mo
            </p>
            <p className="metric-sub">
              Covers {freedom.freedomPct.toFixed(1)}% of bills
            </p>
          </div>
          <div className="metric-box" style={{ background: 'var(--surface)' }}>
            <p className="metric-label">Takes Money Out (Debt)</p>
            <p className="metric-val" style={{ fontSize: 17, color: 'var(--danger)' }}>
              −{fmt(freedom.monthlyDebtDrain)}/mo
            </p>
            <p className="metric-sub">
              Net: {freedom.netPassiveMonthly >= 0 ? '+' : ''}
              {fmt(freedom.netPassiveMonthly)}/mo
            </p>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-title">
          <span>Compound Growth Visualizer</span>
          <span className="pill pill-success">
            {formatPct(projection.effectiveAnnualRatePct, 1)}/yr
          </span>
        </div>

        <div className="segment-group" role="group" aria-label="Return strategy presets">
          {RETURN_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className={`segment-btn ${growth.annualReturnPct === preset.rate ? 'active' : ''}`}
              onClick={() => onUpdateGrowth({ annualReturnPct: preset.rate })}
            >
              {preset.id === 'cash' ? 'HYSA 4%' : preset.id === 'balanced' ? 'Mix 6%' : 'Index 8%'}
            </button>
          ))}
        </div>

        <div style={{ marginTop: 14 }}>
          <CompoundChart points={projection.points} />
        </div>

        <div className="grid-2" style={{ marginTop: 12 }}>
          <div className="metric-box">
            <p className="metric-label">
              In {growth.years} yrs {growth.adjustForInflation ? '(today’s $)' : '(future $)'}
            </p>
            <p className="metric-val" style={{ color: 'var(--primary)' }}>
              {fmt(projection.finalBalance)}
            </p>
            <p className="metric-sub">
              You put in {fmt(projection.totalContributed)}
            </p>
          </div>
          <div className="metric-box">
            <p className="metric-label">Earned by itself</p>
            <p className="metric-val" style={{ color: 'var(--accent)' }}>
              {fmt(projection.totalEarned)}
            </p>
            <p className="metric-sub">
              ≈ {fmt(projection.monthlyIncomeAt4PctRule)}/mo at 4% rule
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 14 }}>
          <div>
            <div className="row-between" style={{ fontSize: 12.5 }}>
              <label htmlFor="g-start">Starting invested</label>
              <strong className="tabular">{fmt(growth.startingAmount)}</strong>
            </div>
            <input
              id="g-start"
              type="range"
              min={0}
              max={50000}
              step={500}
              value={growth.startingAmount}
              onChange={(e) => onUpdateGrowth({ startingAmount: Number(e.target.value) })}
            />
          </div>

          <div>
            <div className="row-between" style={{ fontSize: 12.5 }}>
              <label htmlFor="g-monthly">Monthly contribution</label>
              <strong className="tabular">{fmt(growth.monthlyContribution)}/mo</strong>
            </div>
            <input
              id="g-monthly"
              type="range"
              min={0}
              max={2500}
              step={50}
              value={growth.monthlyContribution}
              onChange={(e) => onUpdateGrowth({ monthlyContribution: Number(e.target.value) })}
            />
          </div>

          <div>
            <div className="row-between" style={{ fontSize: 12.5 }}>
              <label htmlFor="g-years">Time horizon</label>
              <strong className="tabular">{growth.years} years</strong>
            </div>
            <input
              id="g-years"
              type="range"
              min={3}
              max={40}
              step={1}
              value={growth.years}
              onChange={(e) => onUpdateGrowth({ years: Number(e.target.value) })}
            />
          </div>

          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              fontSize: 12.5,
              color: 'var(--text-secondary)',
              cursor: 'pointer',
            }}
          >
            <input
              type="checkbox"
              checked={growth.adjustForInflation}
              onChange={(e) => onUpdateGrowth({ adjustForInflation: e.target.checked })}
            />
            Show in <strong>today’s dollars</strong> (adjust for ~2.5% yearly inflation)
          </label>
        </div>
      </section>

      <section className="card">
        <div className="section-title">
          <span>The Simple 6-Step Money Ladder</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {ladder.map((rung) => (
            <div key={rung.step} className={`ladder-row ${rung.status}`}>
              <span className="ladder-badge">
                {rung.status === 'done' ? <Check size={14} strokeWidth={3} /> : rung.step}
              </span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="row-between">
                  <p className="list-title">{rung.title}</p>
                  <span style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--primary)' }}>
                    {rung.targetText}
                  </span>
                </div>
                <p className="list-sub" style={{ marginTop: 3 }}>
                  {rung.plainWhy}
                </p>
                {rung.step === 2 && (
                  <button
                    type="button"
                    className="btn btn-soft btn-sm"
                    style={{ marginTop: 6 }}
                    onClick={onToggleEmployerMatch}
                  >
                    {employerMatchCaptured
                      ? 'Mark match not yet captured'
                      : 'I capture my match / no match offered'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <div className="section-title">
          <span>Net Worth (Tap to Edit)</span>
          <span className="tx-amount">{fmt(netWorth.netWorth)}</span>
        </div>

        <p className="eyebrow">Assets (Puts money in / grows)</p>
        <div className="list-stack" style={{ marginBottom: 12 }}>
          {assets.map((asset) => {
            const monthlyEarn = (asset.balance * (asset.expectedApyPct / 100)) / 12;
            return (
              <div className="list-row" key={asset.id}>
                <div>
                  <p className="list-title">{asset.name}</p>
                  <p className="list-sub">
                    {asset.expectedApyPct}% est · +{fmt(monthlyEarn)}/mo sleep income
                  </p>
                </div>
                <input
                  type="number"
                  min={0}
                  step={100}
                  aria-label={`${asset.name} balance`}
                  className="inline-input"
                  value={asset.balance}
                  onChange={(e) => onUpdateAsset(asset.id, Number(e.target.value) || 0)}
                />
              </div>
            );
          })}
        </div>

        <p className="eyebrow">Liabilities (Takes money out)</p>
        <div className="list-stack">
          {debts.map((debt) => {
            const monthlyCost = (debt.balance * (debt.aprPct / 100)) / 12;
            return (
              <div className="list-row" key={debt.id}>
                <div>
                  <p className="list-title">{debt.name}</p>
                  <p className="list-sub">
                    {debt.aprPct}% APR · −{fmt(monthlyCost)}/mo interest drain
                  </p>
                </div>
                <input
                  type="number"
                  min={0}
                  step={50}
                  aria-label={`${debt.name} balance`}
                  className="inline-input"
                  value={debt.balance}
                  onChange={(e) => onUpdateDebt(debt.id, { balance: Number(e.target.value) || 0 })}
                />
              </div>
            );
          })}
        </div>
      </section>

      <section className="card">
        <div className="section-title">
          <span>Learn the Economy</span>
        </div>

        <div className="segment-group" style={{ marginBottom: 12 }}>
          <button
            type="button"
            className={`segment-btn ${learnMode === 'playbook' ? 'active' : ''}`}
            onClick={() => setLearnMode('playbook')}
          >
            Playbook
          </button>
          <button
            type="button"
            className={`segment-btn ${learnMode === 'game' ? 'active' : ''}`}
            onClick={() => setLearnMode('game')}
          >
            Rat Race Game
          </button>
          <button
            type="button"
            className={`segment-btn ${learnMode === 'glossary' ? 'active' : ''}`}
            onClick={() => setLearnMode('glossary')}
          >
            Plain English
          </button>
        </div>

        {learnMode === 'playbook' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {PLAYBOOK_LESSONS.map((lesson) => (
              <div
                key={lesson.id}
                style={{
                  padding: 12,
                  borderRadius: 12,
                  border: '1px solid var(--border)',
                  background: 'var(--bg-canvas)',
                }}
              >
                <p className="eyebrow" style={{ marginBottom: 2 }}>
                  {lesson.source}
                </p>
                <p className="list-title" style={{ marginBottom: 4 }}>
                  {lesson.title}
                </p>
                <p className="muted" style={{ fontSize: 12.5, marginBottom: 6 }}>
                  {lesson.plainEnglish}
                </p>
                <p style={{ margin: 0, fontSize: 12, fontWeight: 600, color: 'var(--primary)' }}>
                  Try this: {lesson.actionTip}
                </p>
              </div>
            ))}
          </div>
        )}

        {learnMode === 'game' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="row-between">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 700 }}>
                <Gamepad2 size={16} color="var(--primary)" /> Month {game.month}
              </span>
              <button
                type="button"
                className="btn btn-soft btn-sm"
                onClick={() =>
                  setGame(createRatRaceGame(monthlyTakeHomeIncome, coreMonthlyLiving, netWorth.totalCash))
                }
              >
                <RotateCcw size={13} /> New Run
              </button>
            </div>

            <div className="grid-2" style={{ gap: 8 }}>
              <div className="metric-box" style={{ padding: 10 }}>
                <p className="metric-label">Cash on hand</p>
                <p className="metric-val" style={{ fontSize: 16 }}>
                  {fmt(game.cash)}
                </p>
              </div>
              <div className="metric-box" style={{ padding: 10 }}>
                <p className="metric-label">Sleep Income / Bills</p>
                <p className="metric-val" style={{ fontSize: 16, color: 'var(--primary)' }}>
                  {fmt(game.sleepIncomeMonthly)} / {fmt(game.billsMonthly)}
                </p>
              </div>
            </div>

            <div>
              <div className="progress-track light" style={{ margin: '4px 0' }}>
                <div className="progress-fill primary" style={{ width: `${gameFreedomPct}%` }} />
              </div>
              <p className="list-sub">
                Escape goal: {gameFreedomPct}% of monthly bills covered by Sleep Income
              </p>
            </div>

            <p
              className="muted"
              style={{
                padding: '8px 10px',
                borderRadius: 9,
                background:
                  game.status === 'won'
                    ? 'var(--success-bg)'
                    : game.status === 'lost'
                      ? 'var(--danger-bg)'
                      : 'var(--surface-muted)',
                fontSize: 12.5,
              }}
            >
              {game.lastOutcome}
            </p>

            {game.status === 'playing' && (
              <div
                style={{
                  padding: 13,
                  borderRadius: 12,
                  border: '1px solid var(--border-strong)',
                  background: 'var(--surface)',
                }}
              >
                <p className="eyebrow">{currentCard.lessonTag}</p>
                <p style={{ fontSize: 15, fontWeight: 700, margin: '2px 0 6px' }}>
                  {currentCard.title}
                </p>
                <p className="muted" style={{ fontSize: 12.5, marginBottom: 10 }}>
                  {currentCard.description}
                </p>
                <div className="grid-2" style={{ gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => setGame((g) => playRatRaceTurn(g, 'accept'))}
                  >
                    {currentCard.acceptLabel}
                  </button>
                  <button
                    type="button"
                    className="btn btn-soft btn-sm"
                    onClick={() => setGame((g) => playRatRaceTurn(g, 'pass'))}
                  >
                    {currentCard.passLabel}
                  </button>
                </div>
                {game.debtBalance > 0 && (
                  <button
                    type="button"
                    className="btn btn-soft btn-sm btn-full"
                    style={{ marginTop: 8 }}
                    onClick={() => setGame((g) => playRatRaceTurn(g, 'pay_debt'))}
                  >
                    Pay off debt (${Math.min(game.debtBalance, 500)} of ${game.debtBalance})
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {learnMode === 'glossary' && (
          <div>
            {GLOSSARY_TERMS.map((item) => {
              const isOpen = openTermId === item.id;
              return (
                <div key={item.id} className="accordion-item">
                  <button
                    type="button"
                    className="accordion-trigger"
                    aria-expanded={isOpen}
                    onClick={() => setOpenTermId(isOpen ? null : item.id)}
                  >
                    <div>
                      <p className="list-title">{item.term}</p>
                      <p className="list-sub">{item.shortTag}</p>
                    </div>
                    {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </button>
                  {isOpen && (
                    <div className="accordion-body">
                      <p style={{ margin: 0 }}>{item.plainSummary}</p>
                      <div className="example-box">
                        <strong>Example:</strong> {item.realExample}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}
