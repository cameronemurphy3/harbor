import {
  Building2,
  Download,
  Home,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { GrowTab } from './components/GrowTab.tsx';
import { MoneyTab } from './components/MoneyTab.tsx';
import { NycTab } from './components/NycTab.tsx';
import { OnboardingModal } from './components/OnboardingModal.tsx';
import { QuickLogModal } from './components/QuickLogModal.tsx';
import { TodayTab } from './components/TodayTab.tsx';
import { calculateCashFlow } from './engine/cashFlow.ts';
import { evaluateMoneyLadder, getNextSmartMove } from './engine/coach.ts';
import { calculateNycReadiness, getNycDedicatedSavings } from './engine/nycPlan.ts';
import {
  calculateFreedomMetrics,
  calculateNetWorth,
  projectCompoundGrowth,
} from './engine/wealth.ts';
import { useHarborState } from './state/useHarborState.ts';
import type { TabId } from './types/finance.ts';

export function App() {
  const [activeTab, setActiveTab] = useState<TabId>('today');
  const [showLogModal, setShowLogModal] = useState(false);
  const [showWizard, setShowWizard] = useState(false);

  const {
    state,
    updateIncome,
    updateProfile,
    updateCustomTaxRates,
    applyOnboarding,
    addTransaction,
    addTransactionsBulk,
    deleteTransaction,
    updateAssetBalance,
    updateDebt,
    toggleEmployerMatch,
    updateNycPlan,
    applyNycPreset,
    applyPlacePreset,
    saveCustomPlace,
    toggleChecklistItem,
    updateGrowth,
    resetDemoData,
    exportBackupJson,
  } = useHarborState();

  const cashFlow = useMemo(
    () => calculateCashFlow(state.monthlyTakeHomeIncome, state.transactions),
    [state.monthlyTakeHomeIncome, state.transactions],
  );

  const netWorth = useMemo(
    () => calculateNetWorth(state.assets, state.debts),
    [state.assets, state.debts],
  );

  const nycSavings = useMemo(() => getNycDedicatedSavings(state.assets), [state.assets]);

  const nyc = useMemo(
    () =>
      calculateNycReadiness(
        state.nycPlan,
        nycSavings,
        cashFlow.nycTransfers,
        state.estimatedGrossAnnualIncome,
      ),
    [state.nycPlan, nycSavings, cashFlow.nycTransfers, state.estimatedGrossAnnualIncome],
  );

  const freedom = useMemo(
    () => calculateFreedomMetrics(state.assets, state.debts, nyc.coreMonthlyTotal),
    [state.assets, state.debts, nyc.coreMonthlyTotal],
  );

  const ladder = useMemo(
    () => evaluateMoneyLadder(netWorth, nyc, state.employerMatchCaptured),
    [netWorth, nyc, state.employerMatchCaptured],
  );

  const smartMove = useMemo(
    () => getNextSmartMove(netWorth, nyc, cashFlow),
    [netWorth, nyc, cashFlow],
  );

  const growthProjection = useMemo(
    () => projectCompoundGrowth(state.growth),
    [state.growth],
  );

  const handleReset = () => {
    if (window.confirm('Reset Harbor back to starter sample numbers?')) {
      resetDemoData();
    }
  };

  return (
    <div className="app-frame">
      <header className="top-header">
        <div className="brand-group">
          <div className="brand-mark" aria-hidden="true">
            H
          </div>
          <div>
            <h1 className="brand-title">Harbor</h1>
            <p className="brand-sub">
              Money · {state.nycPlan.hasMoveGoal ? state.nycPlan.cityName : 'Cushion'} · Growth
            </p>
          </div>
        </div>
        <div className="header-actions">
          <button
            type="button"
            className="icon-btn"
            title="60-second setup wizard"
            aria-label="60-second setup wizard"
            onClick={() => setShowWizard(true)}
          >
            <SlidersHorizontal size={15} />
          </button>
          <button
            type="button"
            className="icon-btn"
            title="Export JSON backup"
            aria-label="Export JSON backup"
            onClick={exportBackupJson}
          >
            <Download size={15} />
          </button>
          <button
            type="button"
            className="icon-btn"
            title="Reset sample data"
            aria-label="Reset sample data"
            onClick={handleReset}
          >
            <RotateCcw size={15} />
          </button>
        </div>
      </header>

      {!state.hasCustomData && (
        <div className="sample-banner" role="note">
          <span>Sample numbers — run 60s Setup or edit anything anytime.</span>
          <button
            type="button"
            className="btn btn-soft btn-sm"
            onClick={() => setShowWizard(true)}
          >
            Personalize
          </button>
        </div>
      )}

      <main className="content-scroll">
        {activeTab === 'today' && (
          <TodayTab
            nyc={nyc}
            plan={state.nycPlan}
            cashFlow={cashFlow}
            netWorth={netWorth}
            freedom={freedom}
            smartMove={smartMove}
            currencyCode={state.currencyCode}
            checklist={state.checklist}
            onNavigate={setActiveTab}
            onOpenLog={() => setShowLogModal(true)}
            onOpenWizard={() => setShowWizard(true)}
          />
        )}

        {activeTab === 'money' && (
          <MoneyTab
            currencyCode={state.currencyCode}
            payFrequency={state.payFrequency}
            currentTaxRegionId={state.currentTaxRegionId}
            targetTaxRegionId={state.nycPlan.taxRegionId}
            targetCityName={state.nycPlan.cityName}
            hasMoveGoal={state.nycPlan.hasMoveGoal}
            customTaxRates={state.customTaxRates}
            preTaxRetirementPct={state.preTaxRetirementPct}
            monthlyTakeHomeIncome={state.monthlyTakeHomeIncome}
            estimatedGrossAnnualIncome={state.estimatedGrossAnnualIncome}
            requiredMonthlyMoveSave={nyc.requiredMonthlySave}
            hasHighInterestDebt={netWorth.highInterestDebt > 0}
            transactions={state.transactions}
            cashFlow={cashFlow}
            onUpdateIncome={updateIncome}
            onUpdateProfile={updateProfile}
            onUpdateCustomTaxRates={updateCustomTaxRates}
            onAddBulkTransactions={addTransactionsBulk}
            onDeleteTransaction={deleteTransaction}
            onOpenLog={() => setShowLogModal(true)}
          />
        )}

        {activeTab === 'nyc' && (
          <NycTab
            plan={state.nycPlan}
            nyc={nyc}
            currencyCode={state.currencyCode}
            estimatedGrossAnnualIncome={state.estimatedGrossAnnualIncome}
            checklist={state.checklist}
            savedPlaces={state.savedPlaces}
            onApplyPreset={applyNycPreset}
            onApplyPlace={applyPlacePreset}
            onSaveCustomPlace={saveCustomPlace}
            onUpdatePlan={updateNycPlan}
            onToggleChecklist={toggleChecklistItem}
          />
        )}

        {activeTab === 'grow' && (
          <GrowTab
            currencyCode={state.currencyCode}
            monthlyTakeHomeIncome={state.monthlyTakeHomeIncome}
            coreMonthlyLiving={nyc.coreMonthlyTotal}
            assets={state.assets}
            debts={state.debts}
            netWorth={netWorth}
            freedom={freedom}
            ladder={ladder}
            employerMatchCaptured={state.employerMatchCaptured}
            growth={state.growth}
            projection={growthProjection}
            onUpdateAsset={updateAssetBalance}
            onUpdateDebt={updateDebt}
            onToggleEmployerMatch={toggleEmployerMatch}
            onUpdateGrowth={updateGrowth}
          />
        )}

        <p className="disclaimer">
          Saved privately on your device. Estimates are for educational planning — not licensed
          financial or tax advice.
        </p>
      </main>

      <nav className="bottom-nav" aria-label="Main navigation">
        <button
          type="button"
          className={`nav-btn ${activeTab === 'today' ? 'active' : ''}`}
          onClick={() => setActiveTab('today')}
        >
          <Home size={19} />
          <span>Today</span>
        </button>

        <button
          type="button"
          className={`nav-btn ${activeTab === 'money' ? 'active' : ''}`}
          onClick={() => setActiveTab('money')}
        >
          <Wallet size={19} />
          <span>Money</span>
        </button>

        <button
          type="button"
          className="fab-log"
          aria-label="Log income, expense, or savings"
          onClick={() => setShowLogModal(true)}
        >
          <Plus size={22} />
        </button>

        <button
          type="button"
          className={`nav-btn ${activeTab === 'nyc' ? 'active' : ''}`}
          onClick={() => setActiveTab('nyc')}
        >
          <Building2 size={19} />
          <span>{state.nycPlan.hasMoveGoal ? 'Move' : 'Plan'}</span>
        </button>

        <button
          type="button"
          className={`nav-btn ${activeTab === 'grow' ? 'active' : ''}`}
          onClick={() => setActiveTab('grow')}
        >
          <TrendingUp size={19} />
          <span>Grow</span>
        </button>
      </nav>

      {showLogModal && (
        <QuickLogModal
          currencyCode={state.currencyCode}
          monthlyTakeHomeIncome={state.monthlyTakeHomeIncome}
          onClose={() => setShowLogModal(false)}
          onSave={addTransaction}
        />
      )}

      {showWizard && (
        <OnboardingModal
          initial={state}
          onClose={() => setShowWizard(false)}
          onComplete={applyOnboarding}
        />
      )}
    </div>
  );
}

export default App;
