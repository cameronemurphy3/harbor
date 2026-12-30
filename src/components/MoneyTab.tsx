import { Trash2, Upload } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { CATEGORY_META } from '../data/defaults.ts';
import { CURRENCY_OPTIONS, TAX_REGION_LABELS } from '../data/places.ts';
import type { CashFlowSummary } from '../engine/cashFlow.ts';
import { parseBankCsv } from '../engine/csvImport.ts';
import { formatCurrency, formatPct } from '../engine/format.ts';
import { calculatePaycheckSplit } from '../engine/paycheck.ts';
import { estimateTaxes } from '../engine/taxes.ts';
import type {
  CustomTaxRates,
  PayFrequency,
  TaxRegionId,
  Transaction,
} from '../types/finance.ts';

interface MoneyTabProps {
  currencyCode: string;
  payFrequency: PayFrequency;
  currentTaxRegionId: TaxRegionId;
  targetTaxRegionId: TaxRegionId;
  targetCityName: string;
  hasMoveGoal: boolean;
  customTaxRates: CustomTaxRates;
  preTaxRetirementPct: number;
  monthlyTakeHomeIncome: number;
  estimatedGrossAnnualIncome: number;
  requiredMonthlyMoveSave: number;
  hasHighInterestDebt: boolean;
  transactions: Transaction[];
  cashFlow: CashFlowSummary;
  onUpdateIncome: (takeHome: number, grossAnnual: number) => void;
  onUpdateProfile: (patch: {
    currencyCode?: string;
    payFrequency?: PayFrequency;
    currentTaxRegionId?: TaxRegionId;
    preTaxRetirementPct?: number;
  }) => void;
  onUpdateCustomTaxRates: (patch: Partial<CustomTaxRates>) => void;
  onAddBulkTransactions: (list: Array<Omit<Transaction, 'id'>>) => void;
  onDeleteTransaction: (id: string) => void;
  onOpenLog: () => void;
}

export function MoneyTab({
  currencyCode,
  payFrequency,
  currentTaxRegionId,
  targetTaxRegionId,
  targetCityName,
  hasMoveGoal,
  customTaxRates,
  preTaxRetirementPct,
  monthlyTakeHomeIncome,
  estimatedGrossAnnualIncome,
  requiredMonthlyMoveSave,
  hasHighInterestDebt,
  transactions,
  cashFlow,
  onUpdateIncome,
  onUpdateProfile,
  onUpdateCustomTaxRates,
  onAddBulkTransactions,
  onDeleteTransaction,
  onOpenLog,
}: MoneyTabProps) {
  const fmt = (v: number) => formatCurrency(v, { currencyCode });
  const fileRef = useRef<HTMLInputElement>(null);
  const [csvFeedback, setCsvFeedback] = useState<string | null>(null);
  const [taxCompareMode, setTaxCompareMode] = useState<'current' | 'target'>(
    hasMoveGoal ? 'target' : 'current',
  );

  const activeRegion =
    taxCompareMode === 'target' && hasMoveGoal ? targetTaxRegionId : currentTaxRegionId;

  const currentTax = useMemo(
    () =>
      estimateTaxes(
        estimatedGrossAnnualIncome,
        currentTaxRegionId,
        preTaxRetirementPct,
        customTaxRates,
      ),
    [estimatedGrossAnnualIncome, currentTaxRegionId, preTaxRetirementPct, customTaxRates],
  );

  const activeTax = useMemo(
    () =>
      estimateTaxes(
        estimatedGrossAnnualIncome,
        activeRegion,
        preTaxRetirementPct,
        customTaxRates,
      ),
    [estimatedGrossAnnualIncome, activeRegion, preTaxRetirementPct, customTaxRates],
  );

  const paycheckSplit = useMemo(
    () =>
      calculatePaycheckSplit({
        monthlyTakeHome: monthlyTakeHomeIncome,
        payFrequency,
        monthlyNeeds: cashFlow.needsSpent,
        requiredMonthlyMoveSave,
        hasHighInterestDebt,
        hasMoveGoal,
      }),
    [
      monthlyTakeHomeIncome,
      payFrequency,
      cashFlow.needsSpent,
      requiredMonthlyMoveSave,
      hasHighInterestDebt,
      hasMoveGoal,
    ],
  );

  const handleCsvFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const res = parseBankCsv(text, transactions);
      if (res.imported.length > 0) {
        onAddBulkTransactions(res.imported);
      }
      setCsvFeedback(
        `Imported ${res.imported.length} entries (${res.skippedDuplicates} duplicates skipped).`,
      );
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <>
      <section className="card">
        <div className="section-title">
          <span>Your Pay &amp; Currency</span>
          <span className="pill pill-neutral">Editable</span>
        </div>
        <div className="grid-2" style={{ marginBottom: 10 }}>
          <div className="field">
            <label htmlFor="curr-select">Currency</label>
            <select
              id="curr-select"
              value={currencyCode}
              onChange={(e) => onUpdateProfile({ currencyCode: e.target.value })}
            >
              {CURRENCY_OPTIONS.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="freq-select">Pay schedule</label>
            <select
              id="freq-select"
              value={payFrequency}
              onChange={(e) => onUpdateProfile({ payFrequency: e.target.value as PayFrequency })}
            >
              <option value="biweekly">Every 2 weeks</option>
              <option value="semimonthly">Twice a month</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </select>
          </div>
        </div>
        <div className="grid-2">
          <div className="field">
            <label htmlFor="take-home-input">Monthly take-home</label>
            <input
              id="take-home-input"
              type="number"
              min={0}
              step={50}
              className="tabular"
              value={monthlyTakeHomeIncome}
              onChange={(e) =>
                onUpdateIncome(Number(e.target.value) || 0, estimatedGrossAnnualIncome)
              }
            />
          </div>
          <div className="field">
            <label htmlFor="gross-annual-input">Annual before tax</label>
            <input
              id="gross-annual-input"
              type="number"
              min={0}
              step={1000}
              className="tabular"
              value={estimatedGrossAnnualIncome}
              onChange={(e) =>
                onUpdateIncome(monthlyTakeHomeIncome, Number(e.target.value) || 0)
              }
            />
          </div>
        </div>
      </section>

      <section className="card card-tint">
        <div className="section-title">
          <span>Paycheck Splitter</span>
          <span className="pill pill-success">{fmt(paycheckSplit.paycheckAmount)} / check</span>
        </div>
        <p className="muted" style={{ marginBottom: 10, fontSize: 12.5 }}>
          Each payday, split your check in this order so bills, moving cash, and investing happen
          automatically:
        </p>
        <div className="grid-2" style={{ gap: 8 }}>
          <div className="metric-box" style={{ background: 'var(--surface)' }}>
            <p className="metric-label">1. Bills &amp; Essentials</p>
            <p className="metric-val" style={{ fontSize: 16 }}>
              {fmt(paycheckSplit.billsAndNeeds)}
            </p>
          </div>
          {hasMoveGoal && (
            <div className="metric-box" style={{ background: 'var(--surface)' }}>
              <p className="metric-label">2. {targetCityName} HYSA</p>
              <p className="metric-val" style={{ fontSize: 16, color: 'var(--primary)' }}>
                {fmt(paycheckSplit.moveGoalHysa)}
              </p>
            </div>
          )}
          {hasHighInterestDebt && (
            <div className="metric-box" style={{ background: 'var(--surface)' }}>
              <p className="metric-label">3. Extra Debt Paydown</p>
              <p className="metric-val" style={{ fontSize: 16, color: 'var(--accent)' }}>
                {fmt(paycheckSplit.debtBoost)}
              </p>
            </div>
          )}
          <div className="metric-box" style={{ background: 'var(--surface)' }}>
            <p className="metric-label">Long-Term Investing</p>
            <p className="metric-val" style={{ fontSize: 16 }}>
              {fmt(paycheckSplit.investing)}
            </p>
          </div>
          <div className="metric-box" style={{ background: 'var(--surface)' }}>
            <p className="metric-label">Guilt-Free Fun</p>
            <p className="metric-val" style={{ fontSize: 16 }}>
              {fmt(paycheckSplit.guiltFreeFun)}
            </p>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-title">
          <span>Global &amp; NYC Tax Estimator</span>
          <span className="pill pill-neutral">{formatPct(activeTax.effectiveTaxPct, 1)} tax</span>
        </div>

        {hasMoveGoal && (
          <div className="segment-group" style={{ gridTemplateColumns: '1fr 1fr', marginBottom: 10 }}>
            <button
              type="button"
              className={`segment-btn ${taxCompareMode === 'current' ? 'active' : ''}`}
              onClick={() => setTaxCompareMode('current')}
            >
              Where I live now
            </button>
            <button
              type="button"
              className={`segment-btn ${taxCompareMode === 'target' ? 'active' : ''}`}
              onClick={() => setTaxCompareMode('target')}
            >
              In {targetCityName}
            </button>
          </div>
        )}

        <div className="grid-2" style={{ marginBottom: 10 }}>
          <div className="field">
            <label htmlFor="tax-region">Tax location</label>
            <select
              id="tax-region"
              value={activeRegion}
              disabled={taxCompareMode === 'target' && hasMoveGoal}
              onChange={(e) =>
                onUpdateProfile({ currentTaxRegionId: e.target.value as TaxRegionId })
              }
            >
              {Object.entries(TAX_REGION_LABELS).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="pretax-pct">Pre-tax 401(k)/pension %</label>
            <input
              id="pretax-pct"
              type="number"
              min={0}
              max={50}
              step={1}
              className="tabular"
              value={preTaxRetirementPct}
              onChange={(e) =>
                onUpdateProfile({ preTaxRetirementPct: Number(e.target.value) || 0 })
              }
            />
          </div>
        </div>

        {activeRegion === 'custom' && (
          <div className="grid-2" style={{ marginBottom: 10 }}>
            <div className="field">
              <label htmlFor="ct-fed">National / Federal %</label>
              <input
                id="ct-fed"
                type="number"
                min={0}
                max={60}
                step={0.5}
                value={customTaxRates.federalOrNationalPct}
                onChange={(e) =>
                  onUpdateCustomTaxRates({ federalOrNationalPct: Number(e.target.value) || 0 })
                }
              />
            </div>
            <div className="field">
              <label htmlFor="ct-state">State / Province %</label>
              <input
                id="ct-state"
                type="number"
                min={0}
                max={30}
                step={0.5}
                value={customTaxRates.stateOrRegionPct}
                onChange={(e) =>
                  onUpdateCustomTaxRates({ stateOrRegionPct: Number(e.target.value) || 0 })
                }
              />
            </div>
            <div className="field">
              <label htmlFor="ct-local">City / Local %</label>
              <input
                id="ct-local"
                type="number"
                min={0}
                max={20}
                step={0.5}
                value={customTaxRates.localCityPct}
                onChange={(e) =>
                  onUpdateCustomTaxRates({ localCityPct: Number(e.target.value) || 0 })
                }
              />
            </div>
            <div className="field">
              <label htmlFor="ct-soc">Payroll / Social %</label>
              <input
                id="ct-soc"
                type="number"
                min={0}
                max={30}
                step={0.5}
                value={customTaxRates.payrollSocialPct}
                onChange={(e) =>
                  onUpdateCustomTaxRates({ payrollSocialPct: Number(e.target.value) || 0 })
                }
              />
            </div>
          </div>
        )}

        <div className="grid-2" style={{ gap: 8 }}>
          <div className="metric-box">
            <p className="metric-label">Est. take-home / mo</p>
            <p className="metric-val" style={{ color: 'var(--primary)' }}>
              {fmt(activeTax.netMonthly)}
            </p>
            <p className="metric-sub">{fmt(activeTax.netAnnual)}/yr after tax</p>
          </div>
          <div className="metric-box">
            <p className="metric-label">Tax breakdown / yr</p>
            <p className="metric-sub" style={{ marginTop: 2 }}>
              Fed/Nat: <strong>{fmt(activeTax.federalOrNational)}</strong>
            </p>
            <p className="metric-sub">
              State/City: <strong>{fmt(activeTax.stateOrRegion + activeTax.localCity)}</strong>
            </p>
            <p className="metric-sub">
              FICA/Social: <strong>{fmt(activeTax.payrollSocial)}</strong>
            </p>
          </div>
        </div>

        <p className="muted" style={{ marginTop: 8, fontSize: 12 }}>
          {activeTax.note}
          {taxCompareMode === 'target' && hasMoveGoal
            ? ` Moving changes estimated take-home by ${fmt(activeTax.netMonthly - currentTax.netMonthly)}/mo.`
            : ''}
        </p>

        <button
          type="button"
          className="btn btn-soft btn-sm"
          style={{ marginTop: 8 }}
          onClick={() =>
            onUpdateIncome(Math.round(activeTax.netMonthly), estimatedGrossAnnualIncome)
          }
        >
          Use {fmt(activeTax.netMonthly)}/mo as my budget pay
        </button>
      </section>

      <section className="card">
        <div className="section-title">
          <span>Where Your Money Goes</span>
          <span className="pill pill-success">{fmt(cashFlow.safeToSpendMonthly)} unallocated</span>
        </div>

        <div className="split-bar" aria-label="Needs, wants, and future split">
          <div className="split-needs" style={{ width: `${Math.min(100, cashFlow.splitPct.needs)}%` }} />
          <div className="split-wants" style={{ width: `${Math.min(100, cashFlow.splitPct.wants)}%` }} />
          <div className="split-future" style={{ width: `${Math.min(100, cashFlow.splitPct.future)}%` }} />
        </div>

        <div className="grid-2" style={{ gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
          <div className="metric-box" style={{ padding: 10 }}>
            <p className="metric-label">Needs (50%)</p>
            <p className="metric-val" style={{ fontSize: 16 }}>
              {formatPct(cashFlow.splitPct.needs)}
            </p>
            <p className="metric-sub">{fmt(cashFlow.needsSpent)}</p>
          </div>
          <div className="metric-box" style={{ padding: 10 }}>
            <p className="metric-label">Wants (30%)</p>
            <p className="metric-val" style={{ fontSize: 16 }}>
              {formatPct(cashFlow.splitPct.wants)}
            </p>
            <p className="metric-sub">{fmt(cashFlow.wantsSpent)}</p>
          </div>
          <div className="metric-box" style={{ padding: 10 }}>
            <p className="metric-label">Future (20%)</p>
            <p className="metric-val" style={{ fontSize: 16 }}>
              {formatPct(cashFlow.splitPct.future)}
            </p>
            <p className="metric-sub">{fmt(cashFlow.totalFuture)}</p>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-title">
          <span>This Month’s Activity</span>
          <div style={{ display: 'flex', gap: 6 }}>
            <input
              ref={fileRef}
              type="file"
              accept=".csv,text/csv"
              style={{ display: 'none' }}
              onChange={handleCsvFile}
            />
            <button
              type="button"
              className="btn btn-soft btn-sm"
              onClick={() => fileRef.current?.click()}
            >
              <Upload size={13} /> CSV
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={onOpenLog}>
              + Add
            </button>
          </div>
        </div>

        {csvFeedback && (
          <p className="muted" style={{ marginBottom: 8, fontSize: 12, color: 'var(--success)' }}>
            {csvFeedback}
          </p>
        )}

        {transactions.length === 0 ? (
          <p className="muted">No entries yet. Tap “+ Add” or import a bank CSV.</p>
        ) : (
          <div className="list-stack">
            {transactions.map((tx) => {
              const isIncome = tx.kind === 'income';
              const isSave = tx.kind === 'transfer_nyc' || tx.kind === 'transfer_invest';
              const prefix = isIncome ? '+' : isSave ? '→ ' : '−';
              const label =
                tx.kind === 'transfer_nyc'
                  ? 'Move HYSA Transfer'
                  : tx.kind === 'transfer_invest'
                    ? 'Investing Transfer'
                    : CATEGORY_META[tx.category]?.label ?? tx.category;

              return (
                <div className="list-row" key={tx.id}>
                  <div style={{ minWidth: 0 }}>
                    <p className="list-title">{tx.note || label}</p>
                    <p className="list-sub">
                      {label} · {tx.date}
                    </p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span className={`tx-amount ${isIncome ? 'tx-income' : isSave ? 'tx-save' : ''}`}>
                      {prefix}
                      {fmt(tx.amount)}
                    </span>
                    <button
                      type="button"
                      className="delete-btn"
                      aria-label={`Delete ${tx.note}`}
                      onClick={() => onDeleteTransaction(tx.id)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}
