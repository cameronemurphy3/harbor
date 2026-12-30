import { Check, Info, MapPin, Plus } from 'lucide-react';
import { useState } from 'react';
import { NYC_STYLE_PRESETS } from '../data/defaults.ts';
import { CURATED_PLACES, TAX_REGION_LABELS } from '../data/places.ts';
import { formatCurrency, formatPct } from '../engine/format.ts';
import type { NycReadinessSummary } from '../engine/nycPlan.ts';
import type {
  ChecklistItem,
  NycLivingStyle,
  NycPlan,
  PlacePreset,
  TaxRegionId,
} from '../types/finance.ts';

interface NycTabProps {
  plan: NycPlan;
  nyc: NycReadinessSummary;
  currencyCode: string;
  estimatedGrossAnnualIncome: number;
  checklist: ChecklistItem[];
  savedPlaces: PlacePreset[];
  onApplyPreset: (style: NycLivingStyle) => void;
  onApplyPlace: (place: PlacePreset) => void;
  onSaveCustomPlace: (place: Omit<PlacePreset, 'id'>) => void;
  onUpdatePlan: (patch: Partial<NycPlan>) => void;
  onToggleChecklist: (id: string) => void;
}

export function NycTab({
  plan,
  nyc,
  currencyCode,
  estimatedGrossAnnualIncome,
  checklist,
  savedPlaces,
  onApplyPreset,
  onApplyPlace,
  onSaveCustomPlace,
  onUpdatePlan,
  onToggleChecklist,
}: NycTabProps) {
  const fmt = (v: number) => formatCurrency(v, { currencyCode });
  const styles: NycLivingStyle[] = ['roommates', 'studio', 'one_bed'];
  const doneCount = checklist.filter((c) => c.done).length;

  const [placeQuery, setPlaceQuery] = useState('');
  const [showCustomPlace, setShowCustomPlace] = useState(false);
  const [customCity, setCustomCity] = useState('');
  const [customNeighborhood, setCustomNeighborhood] = useState('');
  const [customCountry, setCustomCountry] = useState('');
  const [customRent, setCustomRent] = useState('1400');

  const allPlaces = [...savedPlaces, ...CURATED_PLACES];
  const filteredPlaces = allPlaces.filter((p) => {
    const q = placeQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      p.city.toLowerCase().includes(q) ||
      p.neighborhood.toLowerCase().includes(q) ||
      p.country.toLowerCase().includes(q)
    );
  });

  const handleAddCustomPlace = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customCity.trim()) return;
    const rent = Math.max(0, Number(customRent) || 1200);
    const created: Omit<PlacePreset, 'id'> = {
      city: customCity.trim(),
      neighborhood: customNeighborhood.trim() || 'City Center',
      country: customCountry.trim() || 'Custom',
      taxRegionId: 'custom',
      currencyCode,
      monthlyRentRoommate: Math.round(rent * 0.7),
      monthlyRentSolo: rent,
      utilitiesAndWifi: 140,
      groceriesAndHousehold: 380,
      transitMonthly: 100,
      healthAndMisc: 200,
      depositMonths: 1,
      incomeRuleMultiple: 36,
      ruleNote: 'Custom place — adjust deposit months & income rule below to match local law.',
      vibe: 'Custom saved neighborhood',
    };
    onSaveCustomPlace(created);
    onApplyPlace({ ...created, id: 'temp' });
    setShowCustomPlace(false);
    setCustomCity('');
    setCustomNeighborhood('');
    setCustomCountry('');
  };

  return (
    <>
      <section className="card">
        <div className="section-title">
          <span>{plan.hasMoveGoal ? `${plan.cityName} Move Planner` : 'Living & Cushion Planner'}</span>
          <span className={`pill ${nyc.onTrack ? 'pill-success' : 'pill-warn'}`}>
            {nyc.onTrack ? 'On Track' : `${fmt(nyc.monthlyGap)}/mo gap`}
          </span>
        </div>

        <div className="segment-group" style={{ gridTemplateColumns: '1fr 1fr', marginBottom: 10 }}>
          <button
            type="button"
            className={`segment-btn ${plan.hasMoveGoal ? 'active' : ''}`}
            onClick={() => onUpdatePlan({ hasMoveGoal: true })}
          >
            Planning a Move
          </button>
          <button
            type="button"
            className={`segment-btn ${!plan.hasMoveGoal ? 'active' : ''}`}
            onClick={() => onUpdatePlan({ hasMoveGoal: false })}
          >
            Staying Put (Cushion)
          </button>
        </div>

        <div className="segment-group" role="group" aria-label="Living style presets">
          {styles.map((style) => (
            <button
              key={style}
              type="button"
              className={`segment-btn ${plan.livingStyle === style ? 'active' : ''}`}
              onClick={() => onApplyPreset(style)}
            >
              {NYC_STYLE_PRESETS[style].label}
            </button>
          ))}
        </div>

        <div className="progress-track light">
          <div className="progress-fill primary" style={{ width: `${nyc.progressPct}%` }} />
        </div>
        <div className="row-between" style={{ fontSize: 12.5 }}>
          <span>
            Saved: <strong>{fmt(nyc.nycSavedSoFar)}</strong> ({formatPct(nyc.progressPct)})
          </span>
          <span>
            Target: <strong>{fmt(nyc.totalLaunchTarget)}</strong>
          </span>
        </div>

        <div className="grid-2" style={{ marginTop: 12 }}>
          {plan.hasMoveGoal && (
            <div className="field">
              <label htmlFor="move-date-input">Target move date</label>
              <input
                id="move-date-input"
                type="date"
                value={plan.targetMoveDate}
                onChange={(e) => onUpdatePlan({ targetMoveDate: e.target.value })}
              />
            </div>
          )}
          <div className="field">
            <label htmlFor="cushion-input">Safety cushion ({plan.cushionMonths} mo)</label>
            <input
              id="cushion-input"
              type="range"
              min={2}
              max={6}
              step={1}
              value={plan.cushionMonths}
              onChange={(e) => onUpdatePlan({ cushionMonths: Number(e.target.value) })}
              style={{ marginTop: 10 }}
            />
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-title">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <MapPin size={15} color="var(--primary)" /> Neighborhood &amp; City Explorer
          </span>
          <button
            type="button"
            className="btn btn-soft btn-sm"
            onClick={() => setShowCustomPlace((v) => !v)}
          >
            <Plus size={13} /> Any city
          </button>
        </div>

        {showCustomPlace && (
          <form
            onSubmit={handleAddCustomPlace}
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              padding: 12,
              borderRadius: 12,
              background: 'var(--surface-muted)',
              marginBottom: 10,
            }}
          >
            <div className="grid-2">
              <div className="field">
                <label htmlFor="cp-city">City / Town</label>
                <input
                  id="cp-city"
                  type="text"
                  placeholder="e.g. Portland, Lisbon"
                  value={customCity}
                  onChange={(e) => setCustomCity(e.target.value)}
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="cp-country">Country</label>
                <input
                  id="cp-country"
                  type="text"
                  placeholder="e.g. USA, Portugal"
                  value={customCountry}
                  onChange={(e) => setCustomCountry(e.target.value)}
                />
              </div>
            </div>
            <div className="grid-2">
              <div className="field">
                <label htmlFor="cp-hood">Neighborhood</label>
                <input
                  id="cp-hood"
                  type="text"
                  placeholder="e.g. Downtown"
                  value={customNeighborhood}
                  onChange={(e) => setCustomNeighborhood(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="cp-rent">Typical solo rent</label>
                <input
                  id="cp-rent"
                  type="number"
                  min={0}
                  step={50}
                  value={customRent}
                  onChange={(e) => setCustomRent(e.target.value)}
                />
              </div>
            </div>
            <button type="submit" className="btn btn-primary btn-sm">
              Save &amp; apply this place
            </button>
          </form>
        )}

        <div className="field" style={{ marginBottom: 10 }}>
          <input
            type="text"
            placeholder="Search NYC neighborhoods, US cities, London, Berlin..."
            aria-label="Search cities and neighborhoods"
            value={placeQuery}
            onChange={(e) => setPlaceQuery(e.target.value)}
          />
        </div>

        <div className="list-stack" style={{ maxHeight: 240, overflowY: 'auto' }}>
          {filteredPlaces.map((place) => {
            const isActive =
              plan.cityName === place.city && plan.neighborhoodName === place.neighborhood;
            const displayRent =
              plan.livingStyle === 'roommates' ? place.monthlyRentRoommate : place.monthlyRentSolo;
            return (
              <div className="list-row" key={place.id}>
                <div style={{ minWidth: 0 }}>
                  <p className="list-title">
                    {place.neighborhood} · {place.city}
                  </p>
                  <p className="list-sub">
                    {place.country} · ~{formatCurrency(displayRent, { currencyCode: place.currencyCode })}/mo · {place.vibe}
                  </p>
                </div>
                <button
                  type="button"
                  className={`btn btn-sm ${isActive ? 'btn-primary' : 'btn-soft'}`}
                  onClick={() => onApplyPlace(place)}
                >
                  {isActive ? 'Active' : 'Use'}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {plan.hasMoveGoal && (
        <section className={`card ${nyc.passes40xRule ? 'card-tint' : 'card-warm'}`}>
          <div className="section-title">
            <span>{plan.incomeRuleMultiple}× Landlord Income Rule</span>
            <span className={`pill ${nyc.passes40xRule ? 'pill-success' : 'pill-warn'}`}>
              {nyc.passes40xRule ? 'Passes' : 'Below bar'}
            </span>
          </div>
          <p className="muted">
            For <strong>{fmt(plan.monthlyRent)}/mo</strong> rent in {plan.cityName}, landlords
            typically check for <strong>{fmt(nyc.requiredGrossFor40x)}/yr</strong> gross. Your
            current estimate is <strong>{fmt(estimatedGrossAnnualIncome)}/yr</strong>.
          </p>
          <div className="grid-2" style={{ marginTop: 10 }}>
            <div className="field">
              <label htmlFor="rule-mult">Income rule (× rent)</label>
              <input
                id="rule-mult"
                type="number"
                min={12}
                max={60}
                value={plan.incomeRuleMultiple}
                onChange={(e) =>
                  onUpdatePlan({ incomeRuleMultiple: Number(e.target.value) || 36 })
                }
              />
            </div>
            <div className="field">
              <label htmlFor="dep-months">Deposit (months)</label>
              <input
                id="dep-months"
                type="number"
                min={0}
                max={6}
                step={0.25}
                value={plan.depositMonths}
                onChange={(e) => onUpdatePlan({ depositMonths: Number(e.target.value) || 0 })}
              />
            </div>
          </div>
          <p className="muted" style={{ marginTop: 8, fontSize: 12 }}>
            <Info size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
            {plan.ruleNote}
          </p>
        </section>
      )}

      <section className="card">
        <div className="section-title">
          <span>{plan.hasMoveGoal ? 'Upfront & Monthly Costs' : 'Monthly Living Baseline'}</span>
          <span className="tx-amount">{fmt(nyc.coreMonthlyTotal)}/mo</span>
        </div>
        <div className="grid-2">
          <div className="field">
            <label htmlFor="nyc-rent">Monthly rent</label>
            <input
              id="nyc-rent"
              type="number"
              className="tabular"
              min={0}
              step={50}
              value={plan.monthlyRent}
              onChange={(e) => onUpdatePlan({ monthlyRent: Number(e.target.value) || 0 })}
            />
          </div>
          <div className="field">
            <label htmlFor="nyc-util">Utilities &amp; Wi-Fi</label>
            <input
              id="nyc-util"
              type="number"
              className="tabular"
              min={0}
              value={plan.utilitiesAndWifi}
              onChange={(e) => onUpdatePlan({ utilitiesAndWifi: Number(e.target.value) || 0 })}
            />
          </div>
          <div className="field">
            <label htmlFor="nyc-groc">Groceries</label>
            <input
              id="nyc-groc"
              type="number"
              className="tabular"
              min={0}
              value={plan.groceriesAndHousehold}
              onChange={(e) =>
                onUpdatePlan({ groceriesAndHousehold: Number(e.target.value) || 0 })
              }
            />
          </div>
          <div className="field">
            <label htmlFor="nyc-transit">Transit</label>
            <input
              id="nyc-transit"
              type="number"
              className="tabular"
              min={0}
              value={plan.transitMonthly}
              onChange={(e) => onUpdatePlan({ transitMonthly: Number(e.target.value) || 0 })}
            />
          </div>
          {plan.hasMoveGoal && (
            <>
              <div className="field">
                <label htmlFor="nyc-move">Moving / travel</label>
                <input
                  id="nyc-move"
                  type="number"
                  className="tabular"
                  min={0}
                  step={100}
                  value={plan.movingCosts}
                  onChange={(e) => onUpdatePlan({ movingCosts: Number(e.target.value) || 0 })}
                />
              </div>
              <div className="field">
                <label htmlFor="nyc-furniture">Furniture &amp; setup</label>
                <input
                  id="nyc-furniture"
                  type="number"
                  className="tabular"
                  min={0}
                  step={100}
                  value={plan.furnitureSetup}
                  onChange={(e) => onUpdatePlan({ furnitureSetup: Number(e.target.value) || 0 })}
                />
              </div>
              <div className="field">
                <label htmlFor="nyc-broker">Optional broker fee</label>
                <input
                  id="nyc-broker"
                  type="number"
                  className="tabular"
                  min={0}
                  step={100}
                  value={plan.brokerFeeBuffer}
                  onChange={(e) => onUpdatePlan({ brokerFeeBuffer: Number(e.target.value) || 0 })}
                />
              </div>
              <div className="field">
                <label htmlFor="target-tax-reg">Destination tax profile</label>
                <select
                  id="target-tax-reg"
                  value={plan.taxRegionId}
                  onChange={(e) =>
                    onUpdatePlan({ taxRegionId: e.target.value as TaxRegionId })
                  }
                >
                  {Object.entries(TAX_REGION_LABELS).map(([id, label]) => (
                    <option key={id} value={id}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}
        </div>
        {plan.hasMoveGoal && (
          <p className="muted" style={{ marginTop: 8, fontSize: 12 }}>
            Upfront total: <strong>{fmt(nyc.upfrontTotal)}</strong> (1st mo + {plan.depositMonths}×
            deposit + moving + setup) + {plan.cushionMonths}-mo cushion (
            <strong>{fmt(nyc.cushionTotal)}</strong>).
          </p>
        )}
      </section>

      <section className="card">
        <div className="section-title">
          <span>Readiness Checklist</span>
          <span className="pill pill-neutral">
            {doneCount}/{checklist.length}
          </span>
        </div>
        {checklist.map((item) => (
          <div
            key={item.id}
            className="check-row"
            role="checkbox"
            aria-checked={item.done}
            tabIndex={0}
            onClick={() => onToggleChecklist(item.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onToggleChecklist(item.id);
              }
            }}
          >
            <span className={`check-box ${item.done ? 'checked' : ''}`}>
              {item.done && <Check size={13} strokeWidth={3} />}
            </span>
            <div>
              <p
                className="list-title"
                style={{
                  textDecoration: item.done ? 'line-through' : 'none',
                  color: item.done ? 'var(--text-muted)' : 'var(--text)',
                }}
              >
                {item.label}
              </p>
              <p className="list-sub">{item.detail}</p>
            </div>
          </div>
        ))}
      </section>
    </>
  );
}
