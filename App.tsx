import React, { useState, useEffect, useCallback } from 'react';
import Onboarding from './components/Onboarding';
import Dashboard from './components/Dashboard';
import { AppState, BudgetItem, Income, Expense } from './types';
import { ManageSettingsModal } from './components/ManageSettingsModal';
import {
  SAMPLE_INCOMES,
  SAMPLE_BUDGET_ITEMS,
  SAMPLE_SAVINGS,
  SAMPLE_EXPENSES,
  SAMPLE_CATEGORIES,
  SAMPLE_PAYMENT_METHODS,
} from './sampleData';

const STORAGE_KEY = 'finance_buddy_app_data_v2';

interface StoredData {
  incomes: Income[];
  budgetItems: BudgetItem[];
  savingsGoals: BudgetItem[];
  expenses: Expense[];
  categories: string[];
  paymentMethods: string[];
}

function loadInitialData(): StoredData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed.incomes && parsed.budgetItems) {
        return parsed;
      }
    }
  } catch (e) {
    console.error('Failed to load saved finance data', e);
  }

  // Default to pre-populated realistic sample data so the user can immediately "see the app" in action
  return {
    incomes: SAMPLE_INCOMES,
    budgetItems: SAMPLE_BUDGET_ITEMS,
    savingsGoals: SAMPLE_SAVINGS,
    expenses: SAMPLE_EXPENSES,
    categories: SAMPLE_CATEGORIES,
    paymentMethods: SAMPLE_PAYMENT_METHODS,
  };
}

function App() {
  const [initialData] = useState<StoredData>(loadInitialData);
  const [appState, setAppState] = useState<AppState>(AppState.DASHBOARD);

  const [incomes, setIncomes] = useState<Income[]>(initialData.incomes);
  const [budgetItems, setBudgetItems] = useState<BudgetItem[]>(initialData.budgetItems);
  const [savingsGoals, setSavingsGoals] = useState<BudgetItem[]>(initialData.savingsGoals);
  const [expenses, setExpenses] = useState<Expense[]>(initialData.expenses || []);
  const [paymentMethods, setPaymentMethods] = useState<string[]>(initialData.paymentMethods);
  const [categories, setCategories] = useState<string[]>(initialData.categories);

  const [isManagingSettings, setIsManagingSettings] = useState(false);
  const [showDataMenu, setShowDataMenu] = useState(false);

  // Sync to local storage
  useEffect(() => {
    const dataToStore: StoredData = {
      incomes,
      budgetItems,
      savingsGoals,
      expenses,
      categories,
      paymentMethods,
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToStore));
    } catch (e) {
      console.error('Failed to persist finance data', e);
    }
  }, [incomes, budgetItems, savingsGoals, expenses, categories, paymentMethods]);

  const handleOnboardingComplete = useCallback(
    (onboardingData: { incomes: Income[]; budgetItems: BudgetItem[]; savingsGoals: BudgetItem[] }) => {
      setIncomes(onboardingData.incomes);
      setBudgetItems(onboardingData.budgetItems);
      setSavingsGoals(onboardingData.savingsGoals);
      setAppState(AppState.DASHBOARD);
    },
    []
  );

  const handleStartWizard = useCallback(() => {
    setAppState(AppState.ONBOARDING);
  }, []);

  const handleLoadSampleData = useCallback(() => {
    setIncomes(SAMPLE_INCOMES);
    setBudgetItems(SAMPLE_BUDGET_ITEMS);
    setSavingsGoals(SAMPLE_SAVINGS);
    setExpenses(SAMPLE_EXPENSES);
    setCategories(SAMPLE_CATEGORIES);
    setPaymentMethods(SAMPLE_PAYMENT_METHODS);
    setAppState(AppState.DASHBOARD);
    setShowDataMenu(false);
  }, []);

  const handleResetToBlank = useCallback(() => {
    setIncomes([{ id: crypto.randomUUID(), name: 'Primary Salary', amount: 0 }]);
    setBudgetItems([]);
    setSavingsGoals([]);
    setExpenses([]);
    setAppState(AppState.ONBOARDING);
    setShowDataMenu(false);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col">
      {/* Top Bar following Top Bar Contract (Zone 1: Brand, Zone 2: Nav, Zone 3: Actions) */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Zone 1: Single text element wordmark */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setAppState(AppState.DASHBOARD)}
              className="text-lg font-bold tracking-tight text-slate-900 hover:text-primary transition-colors flex items-center gap-2"
            >
              <span className="w-2.5 h-2.5 rounded-full bg-primary inline-block"></span>
              <span>Finance Buddy</span>
            </button>
            <span className="text-slate-300 hidden sm:inline">|</span>
            <span className="text-xs text-slate-500 hidden sm:inline">
              Budgeting & Affordability Simulator
            </span>
          </div>

          {/* Zone 2: Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 text-xs sm:text-sm font-medium text-slate-600">
            <button
              onClick={() => setAppState(AppState.DASHBOARD)}
              className={`hover:text-slate-900 transition-colors ${
                appState === AppState.DASHBOARD ? 'text-primary font-semibold' : ''
              }`}
            >
              Dashboard
            </button>
            <button
              onClick={handleStartWizard}
              className={`hover:text-slate-900 transition-colors ${
                appState === AppState.ONBOARDING ? 'text-primary font-semibold' : ''
              }`}
            >
              Budget Setup Wizard
            </button>
            <button
              onClick={() => setIsManagingSettings(true)}
              className="hover:text-slate-900 transition-colors"
            >
              Categories & Cards
            </button>
          </nav>

          {/* Zone 3: Actions */}
          <div className="flex items-center gap-2 relative">
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowDataMenu((prev) => !prev)}
                className="px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors border border-slate-200 flex items-center gap-1"
                aria-label="Budget options menu"
              >
                <span>Data</span>
                <span className="text-[10px]">▼</span>
              </button>

              {showDataMenu && (
                <div className="absolute right-0 mt-1 w-52 bg-white border border-slate-200 rounded-lg shadow-lg py-1 z-40 text-xs">
                  <a
                    href="/finance-buddy-source.zip"
                    download="finance-buddy-source.zip"
                    className="w-full block px-3 py-2 hover:bg-slate-50 text-slate-800 font-medium border-b border-slate-100"
                  >
                    📦 Download Source (.zip)
                  </a>
                  <button
                    onClick={handleLoadSampleData}
                    className="w-full text-left px-3 py-2 hover:bg-slate-50 text-slate-700"
                  >
                    ✨ Reload Sample Budget
                  </button>
                  <button
                    onClick={handleResetToBlank}
                    className="w-full text-left px-3 py-2 hover:bg-slate-50 text-red-600"
                  >
                    Start Empty Budget
                  </button>
                </div>
              )}
            </div>

            <button
              onClick={() => setIsManagingSettings(true)}
              className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg md:hidden border border-slate-200"
              aria-label="Settings"
            >
              ⚙
            </button>

            {appState === AppState.DASHBOARD ? (
              <button
                onClick={handleStartWizard}
                className="px-3.5 py-1.5 text-xs sm:text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap"
              >
                Edit Budget
              </button>
            ) : (
              <button
                onClick={() => setAppState(AppState.DASHBOARD)}
                className="px-3.5 py-1.5 text-xs sm:text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors whitespace-nowrap"
              >
                Back to Dashboard
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Viewport */}
      <main className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 flex-1 w-full">
        {appState === AppState.ONBOARDING && (
          <div className="space-y-4">
            <div className="flex justify-between items-center max-w-2xl mx-auto pb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Setup Wizard
              </span>
              <button
                onClick={() => setAppState(AppState.DASHBOARD)}
                className="text-xs text-primary hover:underline"
              >
                Exit to Dashboard
              </button>
            </div>
            <Onboarding
              onComplete={handleOnboardingComplete}
              paymentMethods={paymentMethods}
              setPaymentMethods={setPaymentMethods}
              categories={categories}
              setCategories={setCategories}
              isManagingPaymentMethods={false}
              setIsManagingPaymentMethods={setIsManagingSettings}
              initialIncomes={incomes}
              initialBudgetItems={budgetItems}
              initialSavingsGoals={savingsGoals}
              onLoadSampleData={handleLoadSampleData}
            />
          </div>
        )}

        {appState === AppState.DASHBOARD && (
          <Dashboard
            incomes={incomes}
            budgetItems={budgetItems}
            savingsGoals={savingsGoals}
            expenses={expenses}
            setBudgetItems={setBudgetItems}
            setExpenses={setExpenses}
            categories={categories}
            setCategories={setCategories}
            paymentMethods={paymentMethods}
            setPaymentMethods={setPaymentMethods}
            onEditBudget={handleStartWizard}
          />
        )}
      </main>

      {/* Settings Modal */}
      <ManageSettingsModal
        isOpen={isManagingSettings}
        onClose={() => setIsManagingSettings(false)}
        categories={categories}
        setCategories={setCategories}
        paymentMethods={paymentMethods}
        setPaymentMethods={setPaymentMethods}
      />
    </div>
  );
}

export default App;
