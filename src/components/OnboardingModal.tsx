import { Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import { CURRENCY_OPTIONS, TAX_REGION_LABELS } from '../data/places.ts';
import { estimateTaxes } from '../engine/taxes.ts';
import type { HarborState, PayFrequency, TaxRegionId } from '../types/finance.ts';

interface OnboardingModalProps {
  initial: HarborState;
  onClose: () => void;
  onComplete: (payload: {
    currencyCode: string;
    payFrequency: PayFrequency;
    currentTaxRegionId: TaxRegionId;
    estimatedGrossAnnualIncome: number;
    monthlyTakeHomeIncome: number;
    cashAvailable: number;
    moveFundSaved: number;
    highAprDebt: number;
    hasMoveGoal: boolean;
    cityName: string;
    countryName: string;
    targetMoveDate: string;
    monthlyRent: number;
  }) => void;
}

export function OnboardingModal({ initial, onClose, onComplete }: OnboardingModalProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [currencyCode, setCurrencyCode] = useState(initial.currencyCode);
  const [payFrequency, setPayFrequency] = useState<PayFrequency>(initial.payFrequency);
  const [taxRegionId, setTaxRegionId] = useState<TaxRegionId>(initial.currentTaxRegionId);
  const [grossAnnual, setGrossAnnual] = useState(initial.estimatedGrossAnnualIncome);
  const [takeHome, setTakeHome] = useState(initial.monthlyTakeHomeIncome);

  const checkingInit = initial.assets.find((a) => a.bucket === 'checking')?.balance ?? 0;
  const moveInit = initial.assets.find((a) => a.bucket === 'hysa_nyc')?.balance ?? 0;
  const debtInit = initial.debts[0]?.balance ?? 0;

  const [cashAvailable, setCashAvailable] = useState(checkingInit);
  const [moveFundSaved, setMoveFundSaved] = useState(moveInit);
  const [highAprDebt, setHighAprDebt] = useState(debtInit);

  const [hasMoveGoal, setHasMoveGoal] = useState(initial.nycPlan.hasMoveGoal);
  const [cityName, setCityName] = useState(initial.nycPlan.cityName);
  const [countryName, setCountryName] = useState(initial.nycPlan.countryName);
  const [targetMoveDate, setTargetMoveDate] = useState(initial.nycPlan.targetMoveDate);
  const [monthlyRent, setMonthlyRent] = useState(initial.nycPlan.monthlyRent);

  const handleAutoEstimateTakeHome = (nextGross: number, nextRegion: TaxRegionId) => {
    const est = estimateTaxes(nextGross, nextRegion, initial.preTaxRetirementPct, initial.customTaxRates);
    setTakeHome(Math.round(est.netMonthly));
  };

  const handleFinish = () => {
    onComplete({
      currencyCode,
      payFrequency,
      currentTaxRegionId: taxRegionId,
      estimatedGrossAnnualIncome: grossAnnual,
      monthlyTakeHomeIncome: takeHome,
      cashAvailable,
      moveFundSaved,
      highAprDebt,
      hasMoveGoal,
      cityName,
      countryName,
      targetMoveDate,
      monthlyRent,
    });
    onClose();
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="60-second setup wizard" onClick={onClose}>
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="row-between">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 700, color: 'var(--primary)' }}>
            <Sparkles size={14} /> 60-Second Setup · Step {step} of 3
          </span>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close setup">
            <X size={16} />
          </button>
        </div>

        {step === 1 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
            <h2 style={{ margin: 0, fontSize: 18, fontFamily: 'var(--font-display)' }}>
              Your money &amp; paycheck
            </h2>
            <p className="muted" style={{ fontSize: 12.5 }}>
              Ballpark numbers are totally fine — you can change anything anytime as life shifts.
            </p>

            <div className="grid-2">
              <div className="field">
                <label htmlFor="wiz-curr">Currency</label>
                <select id="wiz-curr" value={currencyCode} onChange={(e) => setCurrencyCode(e.target.value)}>
                  {CURRENCY_OPTIONS.map((c) => (
                    <option key={c.code} value={c.code}>{c.label}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="wiz-freq">Pay schedule</label>
                <select id="wiz-freq" value={payFrequency} onChange={(e) => setPayFrequency(e.target.value as PayFrequency)}>
                  <option value="biweekly">Every 2 weeks</option>
                  <option value="semimonthly">Twice a month</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                </select>
              </div>
            </div>

            <div className="field">
              <label htmlFor="wiz-region">Where you pay taxes now</label>
              <select
                id="wiz-region"
                value={taxRegionId}
                onChange={(e) => {
                  const next = e.target.value as TaxRegionId;
                  setTaxRegionId(next);
                  handleAutoEstimateTakeHome(grossAnnual, next);
                }}
              >
                {Object.entries(TAX_REGION_LABELS).map(([id, label]) => (
                  <option key={id} value={id}>{label}</option>
                ))}
              </select>
            </div>

            <div className="grid-2">
              <div className="field">
                <label htmlFor="wiz-gross">Annual before tax</label>
                <input
                  id="wiz-gross"
                  type="number"
                  min={0}
                  step={1000}
                  className="tabular"
                  value={grossAnnual}
                  onChange={(e) => {
                    const val = Number(e.target.value) || 0;
                    setGrossAnnual(val);
                    handleAutoEstimateTakeHome(val, taxRegionId);
                  }}
                />
              </div>
              <div className="field">
                <label htmlFor="wiz-net">Monthly take-home</label>
                <input
                  id="wiz-net"
                  type="number"
                  min={0}
                  step={50}
                  className="tabular"
                  value={takeHome}
                  onChange={(e) => setTakeHome(Number(e.target.value) || 0)}
                />
              </div>
            </div>

            <button type="button" className="btn btn-primary btn-full" onClick={() => setStep(2)}>
              Next: Savings &amp; Debt
            </button>
          </div>
        )}

        {step === 2 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
            <h2 style={{ margin: 0, fontSize: 18, fontFamily: 'var(--font-display)' }}>
              Where you stand today
            </h2>
            <p className="muted" style={{ fontSize: 12.5 }}>
              Zero judgment — knowing your starting point lets Harbor pick your best next move.
            </p>

            <div className="field">
              <label htmlFor="wiz-cash">Everyday cash / checking</label>
              <input
                id="wiz-cash"
                type="number"
                min={0}
                step={100}
                className="tabular"
                value={cashAvailable}
                onChange={(e) => setCashAvailable(Number(e.target.value) || 0)}
              />
            </div>

            <div className="field">
              <label htmlFor="wiz-move-fund">Saved for moving / big goal</label>
              <input
                id="wiz-move-fund"
                type="number"
                min={0}
                step={100}
                className="tabular"
                value={moveFundSaved}
                onChange={(e) => setMoveFundSaved(Number(e.target.value) || 0)}
              />
            </div>

            <div className="field">
              <label htmlFor="wiz-debt">High-interest debt (credit cards)</label>
              <input
                id="wiz-debt"
                type="number"
                min={0}
                step={50}
                className="tabular"
                value={highAprDebt}
                onChange={(e) => setHighAprDebt(Number(e.target.value) || 0)}
              />
            </div>

            <div className="grid-2">
              <button type="button" className="btn btn-soft" onClick={() => setStep(1)}>
                Back
              </button>
              <button type="button" className="btn btn-primary" onClick={() => setStep(3)}>
                Next: Move Goal
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
            <h2 style={{ margin: 0, fontSize: 18, fontFamily: 'var(--font-display)' }}>
              Your next chapter
            </h2>
            <p className="muted" style={{ fontSize: 12.5 }}>
              Planning a move (NYC or anywhere else), or focused on growing wealth where you are?
            </p>

            <div className="segment-group" style={{ gridTemplateColumns: '1fr 1fr' }}>
              <button
                type="button"
                className={`segment-btn ${hasMoveGoal ? 'active' : ''}`}
                onClick={() => setHasMoveGoal(true)}
              >
                Planning a move
              </button>
              <button
                type="button"
                className={`segment-btn ${!hasMoveGoal ? 'active' : ''}`}
                onClick={() => setHasMoveGoal(false)}
              >
                Staying put
              </button>
            </div>

            {hasMoveGoal && (
              <>
                <div className="grid-2">
                  <div className="field">
                    <label htmlFor="wiz-city">Target city / town</label>
                    <input
                      id="wiz-city"
                      type="text"
                      value={cityName}
                      onChange={(e) => setCityName(e.target.value)}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="wiz-country">Country</label>
                    <input
                      id="wiz-country"
                      type="text"
                      value={countryName}
                      onChange={(e) => setCountryName(e.target.value)}
                    />
                  </div>
                </div>
                <div className="grid-2">
                  <div className="field">
                    <label htmlFor="wiz-date">Target move date</label>
                    <input
                      id="wiz-date"
                      type="date"
                      value={targetMoveDate}
                      onChange={(e) => setTargetMoveDate(e.target.value)}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="wiz-rent">Target monthly rent</label>
                    <input
                      id="wiz-rent"
                      type="number"
                      min={0}
                      step={50}
                      className="tabular"
                      value={monthlyRent}
                      onChange={(e) => setMonthlyRent(Number(e.target.value) || 0)}
                    />
                  </div>
                </div>
              </>
            )}

            <div className="grid-2">
              <button type="button" className="btn btn-soft" onClick={() => setStep(2)}>
                Back
              </button>
              <button type="button" className="btn btn-primary" onClick={handleFinish}>
                Save my plan
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
