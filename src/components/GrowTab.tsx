import { Check, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import { GLOSSARY_TERMS, RETURN_PRESETS } from '../data/defaults.ts';
import type { LadderRung } from '../engine/coach.ts';
import { formatCurrency, formatPct } from '../engine/format.ts';
import type { GrowthProjection, NetWorthSummary } from '../engine/wealth.ts';
import type { AssetAccount, DebtAccount, GrowthSettings } from '../types/finance.ts';
import { CompoundChart } from './CompoundChart.tsx';

interface GrowTabProps {
  currencyCode: string;
  assets: AssetAccount[];
  debts: DebtAccount[];
  netWorth: NetWorthSummary;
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
  assets,
  debts,
  netWorth,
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
  const fmt = (v: number) => formatCurrency(v, { currencyCode });

  return (
    <>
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
        <p className="muted" style={{ marginBottom: 10, fontSize: 12.5 }}>
          Follow this order so you build safety first, move to NYC calmly, and let long-term assets
          snowball.
        </p>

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
          <span>Your Net Worth (Tap to Edit)</span>
          <span className="tx-amount">{fmt(netWorth.netWorth)}</span>
        </div>

        <p className="eyebrow">Assets (What you own)</p>
        <div className="list-stack" style={{ marginBottom: 12 }}>
          {assets.map((asset) => (
            <div className="list-row" key={asset.id}>
              <div>
                <p className="list-title">{asset.name}</p>
                <p className="list-sub">
                  {asset.bucket === 'hysa_nyc'
                    ? 'Feeds your NYC Move goal'
                    : asset.bucket === 'retirement' || asset.bucket === 'brokerage'
                      ? 'Long-term growth'
                      : 'Cash & safety'}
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
          ))}
        </div>

        <p className="eyebrow">Debts (What you owe)</p>
        <div className="list-stack">
          {debts.map((debt) => (
            <div className="list-row" key={debt.id}>
              <div>
                <p className="list-title">{debt.name}</p>
                <p className="list-sub">
                  {debt.aprPct}% APR {debt.aprPct >= 8 ? '· High interest' : '· Low/moderate'}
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
          ))}
        </div>
      </section>

      <section className="card">
        <div className="section-title">
          <span>Money in Plain English</span>
        </div>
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
      </section>
    </>
  );
}
