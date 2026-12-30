import { useCallback, useEffect, useState } from 'react';
import { createDefaultState, NYC_STYLE_PRESETS } from '../data/defaults.ts';
import type {
  AssetAccount,
  CustomTaxRates,
  DebtAccount,
  GrowthSettings,
  HarborState,
  NycLivingStyle,
  NycPlan,
  PayFrequency,
  PlacePreset,
  TaxRegionId,
  Transaction,
} from '../types/finance.ts';

const STORAGE_KEY = 'harbor_finance_state_v2';
const LEGACY_KEY = 'harbor_finance_state_v1';

function loadInitialState(): HarborState {
  const fallback = createDefaultState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY) || window.localStorage.getItem(LEGACY_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<HarborState>;
    if (!parsed.nycPlan || !Array.isArray(parsed.assets)) return fallback;
    return {
      ...fallback,
      ...parsed,
      schemaVersion: 2,
      customTaxRates: { ...fallback.customTaxRates, ...(parsed.customTaxRates ?? {}) },
      nycPlan: { ...fallback.nycPlan, ...parsed.nycPlan },
      growth: { ...fallback.growth, ...(parsed.growth ?? {}) },
      savedPlaces: Array.isArray(parsed.savedPlaces) ? parsed.savedPlaces : [],
    };
  } catch {
    return fallback;
  }
}

export function useHarborState() {
  const [state, setState] = useState<HarborState>(loadInitialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota restrictions.
    }
  }, [state]);

  const updateIncome = useCallback(
    (monthlyTakeHomeIncome: number, estimatedGrossAnnualIncome: number) => {
      setState((prev) => ({
        ...prev,
        hasCustomData: true,
        monthlyTakeHomeIncome: Math.max(0, monthlyTakeHomeIncome),
        estimatedGrossAnnualIncome: Math.max(0, estimatedGrossAnnualIncome),
      }));
    },
    [],
  );

  const updateProfile = useCallback(
    (patch: Partial<Pick<HarborState, 'displayName' | 'currencyCode' | 'payFrequency' | 'currentTaxRegionId' | 'preTaxRetirementPct' | 'onboardingComplete'>>) => {
      setState((prev) => ({
        ...prev,
        hasCustomData: true,
        ...patch,
      }));
    },
    [],
  );

  const updateCustomTaxRates = useCallback((patch: Partial<CustomTaxRates>) => {
    setState((prev) => ({
      ...prev,
      hasCustomData: true,
      customTaxRates: { ...prev.customTaxRates, ...patch },
    }));
  }, []);

  const applyOnboarding = useCallback(
    (payload: {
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
    }) => {
      setState((prev) => {
        const nextAssets = prev.assets.map((a) => {
          if (a.bucket === 'checking') return { ...a, balance: Math.max(0, payload.cashAvailable) };
          if (a.bucket === 'hysa_nyc') return { ...a, balance: Math.max(0, payload.moveFundSaved) };
          return a;
        });
        const nextDebts = prev.debts.map((d, idx) =>
          idx === 0 ? { ...d, balance: Math.max(0, payload.highAprDebt) } : d,
        );
        return {
          ...prev,
          hasCustomData: true,
          onboardingComplete: true,
          currencyCode: payload.currencyCode,
          payFrequency: payload.payFrequency,
          currentTaxRegionId: payload.currentTaxRegionId,
          estimatedGrossAnnualIncome: Math.max(0, payload.estimatedGrossAnnualIncome),
          monthlyTakeHomeIncome: Math.max(0, payload.monthlyTakeHomeIncome),
          assets: nextAssets,
          debts: nextDebts,
          nycPlan: {
            ...prev.nycPlan,
            hasMoveGoal: payload.hasMoveGoal,
            cityName: payload.cityName.trim() || prev.nycPlan.cityName,
            countryName: payload.countryName.trim() || prev.nycPlan.countryName,
            targetMoveDate: payload.targetMoveDate || prev.nycPlan.targetMoveDate,
            monthlyRent: Math.max(0, payload.monthlyRent),
          },
        };
      });
    },
    [],
  );

  const addTransaction = useCallback((tx: Omit<Transaction, 'id'>) => {
    const newTx: Transaction = {
      ...tx,
      id: `tx_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    };
    setState((prev) => ({
      ...prev,
      hasCustomData: true,
      transactions: [newTx, ...prev.transactions],
      assets:
        tx.kind === 'transfer_nyc'
          ? prev.assets.map((a, idx, arr) => {
              const firstNycIdx = arr.findIndex((item) => item.bucket === 'hysa_nyc');
              return idx === firstNycIdx
                ? { ...a, balance: Math.max(0, a.balance + tx.amount) }
                : a;
            })
          : prev.assets,
    }));
  }, []);

  const addTransactionsBulk = useCallback((list: Array<Omit<Transaction, 'id'>>) => {
    if (list.length === 0) return;
    const withIds: Transaction[] = list.map((tx, idx) => ({
      ...tx,
      id: `csv_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 5)}`,
    }));
    setState((prev) => ({
      ...prev,
      hasCustomData: true,
      transactions: [...withIds, ...prev.transactions],
    }));
  }, []);

  const deleteTransaction = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((t) => t.id !== id),
    }));
  }, []);

  const updateAssetBalance = useCallback((id: string, balance: number) => {
    setState((prev) => ({
      ...prev,
      hasCustomData: true,
      assets: prev.assets.map((a) =>
        a.id === id ? { ...a, balance: Math.max(0, balance) } : a,
      ),
    }));
  }, []);

  const addAsset = useCallback((asset: Omit<AssetAccount, 'id'>) => {
    setState((prev) => ({
      ...prev,
      hasCustomData: true,
      assets: [...prev.assets, { ...asset, id: `asset_${Date.now()}` }],
    }));
  }, []);

  const updateDebt = useCallback((id: string, patch: Partial<DebtAccount>) => {
    setState((prev) => ({
      ...prev,
      hasCustomData: true,
      debts: prev.debts.map((d) =>
        d.id === id
          ? {
              ...d,
              ...patch,
              balance: patch.balance !== undefined ? Math.max(0, patch.balance) : d.balance,
              aprPct: patch.aprPct !== undefined ? Math.max(0, patch.aprPct) : d.aprPct,
            }
          : d,
      ),
    }));
  }, []);

  const toggleEmployerMatch = useCallback(() => {
    setState((prev) => ({
      ...prev,
      hasCustomData: true,
      employerMatchCaptured: !prev.employerMatchCaptured,
    }));
  }, []);

  const updateNycPlan = useCallback((patch: Partial<NycPlan>) => {
    setState((prev) => ({
      ...prev,
      hasCustomData: true,
      nycPlan: { ...prev.nycPlan, ...patch },
    }));
  }, []);

  const applyNycPreset = useCallback((style: NycLivingStyle) => {
    const preset = NYC_STYLE_PRESETS[style];
    setState((prev) => ({
      ...prev,
      hasCustomData: true,
      nycPlan: { ...prev.nycPlan, livingStyle: style, ...preset.plan },
    }));
  }, []);

  const applyPlacePreset = useCallback((place: PlacePreset) => {
    setState((prev) => {
      const rent =
        prev.nycPlan.livingStyle === 'roommates'
          ? place.monthlyRentRoommate
          : prev.nycPlan.livingStyle === 'studio'
            ? place.monthlyRentSolo
            : Math.round(place.monthlyRentSolo * 1.25);
      return {
        ...prev,
        hasCustomData: true,
        currencyCode: place.currencyCode || prev.currencyCode,
        nycPlan: {
          ...prev.nycPlan,
          hasMoveGoal: true,
          cityName: place.city,
          neighborhoodName: place.neighborhood,
          countryName: place.country,
          taxRegionId: place.taxRegionId,
          monthlyRent: rent,
          utilitiesAndWifi: place.utilitiesAndWifi,
          groceriesAndHousehold: place.groceriesAndHousehold,
          transitMonthly: place.transitMonthly,
          healthAndMisc: place.healthAndMisc,
          depositMonths: place.depositMonths,
          incomeRuleMultiple: place.incomeRuleMultiple,
          ruleNote: place.ruleNote,
          brokerFeeBuffer: 0,
        },
      };
    });
  }, []);

  const saveCustomPlace = useCallback((place: Omit<PlacePreset, 'id'>) => {
    const newPlace: PlacePreset = { ...place, id: `custom_${Date.now()}` };
    setState((prev) => ({
      ...prev,
      hasCustomData: true,
      savedPlaces: [newPlace, ...prev.savedPlaces],
    }));
  }, []);

  const toggleChecklistItem = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      checklist: prev.checklist.map((item) =>
        item.id === id ? { ...item, done: !item.done } : item,
      ),
    }));
  }, []);

  const updateGrowth = useCallback((patch: Partial<GrowthSettings>) => {
    setState((prev) => ({
      ...prev,
      growth: { ...prev.growth, ...patch },
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    setState(createDefaultState());
  }, []);

  const exportBackupJson = useCallback(() => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `harbor-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }, [state]);

  return {
    state,
    updateIncome,
    updateProfile,
    updateCustomTaxRates,
    applyOnboarding,
    addTransaction,
    addTransactionsBulk,
    deleteTransaction,
    updateAssetBalance,
    addAsset,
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
  };
}
