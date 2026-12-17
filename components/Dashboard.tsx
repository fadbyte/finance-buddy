import React, { useState, useMemo, useRef, useEffect } from 'react';
import { BudgetItem, Income, Expense } from '../types';
import { Card } from './ui/Card';
import { Input } from './ui/Input';
import { Button } from './ui/Button';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { TagIcon } from './icons/TagIcon';
import { CreditCardIcon } from './icons/CreditCardIcon';
import { PlusIcon } from './icons/PlusIcon';
import { TrashIcon } from './icons/TrashIcon';

const XIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
  </svg>
);

const SearchIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
  </svg>
);

const CheckCircleIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
  </svg>
);

const CurrencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const formatCurrency = (value: number) => CurrencyFormatter.format(value);

const COLORS = [
  '#2563eb', // Blue
  '#0d9488', // Teal
  '#f59e0b', // Amber
  '#8b5cf6', // Purple
  '#ec4899', // Pink
  '#06b6d4', // Cyan
  '#10b981', // Emerald
  '#f97316', // Orange
  '#64748b', // Slate
];

const AutocompleteEditor: React.FC<{
  value: string;
  setValue: (value: string) => void;
  suggestions: string[];
  setSuggestions: React.Dispatch<React.SetStateAction<string[]>>;
  onClose: () => void;
  placeholder: string;
}> = ({ value, setValue, suggestions, setSuggestions, onClose, placeholder }) => {
  const [inputValue, setInputValue] = useState(value);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const filteredSuggestions = suggestions.filter((s) =>
    s.toLowerCase().includes(inputValue.toLowerCase())
  );

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev + 1) % Math.max(1, filteredSuggestions.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev - 1 + filteredSuggestions.length) % Math.max(1, filteredSuggestions.length));
    } else if (e.key === 'Enter' || e.key === 'Tab') {
      e.preventDefault();
      let finalValue = inputValue.trim();
      if (highlightedIndex >= 0 && filteredSuggestions[highlightedIndex]) {
        finalValue = filteredSuggestions[highlightedIndex];
      }

      if (finalValue) {
        setValue(finalValue);
        if (!suggestions.find((s) => s.toLowerCase() === finalValue.toLowerCase())) {
          setSuggestions((prev) => [...prev, finalValue]);
        }
      }
      onClose();
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  const selectSuggestion = (suggestion: string) => {
    setValue(suggestion);
    if (!suggestions.find((s) => s.toLowerCase() === suggestion.toLowerCase())) {
      setSuggestions((prev) => [...prev, suggestion]);
    }
    onClose();
  };

  return (
    <div className="mt-2">
      <div className="relative w-full">
        <Input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value);
            setHighlightedIndex(-1);
          }}
          onKeyDown={handleKeyDown}
          onBlur={onClose}
          placeholder={placeholder}
          className="pr-8"
        />
        {inputValue && (
          <button
            type="button"
            onClick={() => {
              setInputValue('');
              inputRef.current?.focus();
            }}
            onMouseDown={(e) => e.preventDefault()}
            className="absolute inset-y-0 right-0 flex items-center pr-2 text-slate-400 hover:text-slate-600"
            aria-label="Clear input"
          >
            <XIcon className="w-4 h-4" />
          </button>
        )}
      </div>
      {filteredSuggestions.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {filteredSuggestions.map((suggestion, index) => (
            <button
              key={suggestion}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => selectSuggestion(suggestion)}
              className={`text-xs px-2.5 py-1 rounded transition-colors ${
                highlightedIndex === index ? 'bg-primary text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

interface DashboardProps {
  incomes: Income[];
  budgetItems: BudgetItem[];
  savingsGoals: BudgetItem[];
  expenses: Expense[];
  setBudgetItems: React.Dispatch<React.SetStateAction<BudgetItem[]>>;
  setExpenses: React.Dispatch<React.SetStateAction<Expense[]>>;
  categories: string[];
  setCategories: React.Dispatch<React.SetStateAction<string[]>>;
  paymentMethods: string[];
  setPaymentMethods: React.Dispatch<React.SetStateAction<string[]>>;
  onEditBudget: () => void;
}

type DashboardTab = 'overview' | 'simulator' | 'expenses' | 'budget_table';
type BreakdownType = 'Category' | 'Payment Method';

export const Dashboard: React.FC<DashboardProps> = ({
  incomes,
  budgetItems,
  savingsGoals,
  expenses,
  setBudgetItems,
  setExpenses,
  categories,
  setCategories,
  paymentMethods,
  setPaymentMethods,
  onEditBudget,
}) => {
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [breakdownBy, setBreakdownBy] = useState<BreakdownType>('Category');

  // Affordability simulator state
  const [simulatedItems, setSimulatedItems] = useState<BudgetItem[]>([]);
  const [editingSimulatedItemState, setEditingSimulatedItemState] = useState<{
    id: string;
    field: 'amount' | 'category' | 'paymentMethod';
  } | null>(null);

  // New expense form modal or inline
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [newExpenseDesc, setNewExpenseDesc] = useState('');
  const [newExpenseAmount, setNewExpenseAmount] = useState<number | ''>('');
  const [newExpenseCategory, setNewExpenseCategory] = useState(categories[0] || 'Food');
  const [newExpensePayment, setNewExpensePayment] = useState(paymentMethods[0] || 'Checking Auto-Debit');
  const [newExpenseDate, setNewExpenseDate] = useState(new Date().toISOString().split('T')[0]);
  const [expenseSearch, setExpenseSearch] = useState('');

  // Inline budget item add state
  const [newBudgetName, setNewBudgetName] = useState('');
  const [newBudgetAmount, setNewBudgetAmount] = useState<number | ''>('');
  const [newBudgetCategory, setNewBudgetCategory] = useState(categories[0] || 'Food');
  const [newBudgetPayment, setNewBudgetPayment] = useState(paymentMethods[0] || 'Checking Auto-Debit');

  // Calculations
  const { totalIncome, totalExpenses, totalSavings, budgetRemaining } = useMemo(() => {
    const totalIncome = incomes.reduce((sum, item) => sum + (item.amount || 0), 0);
    const totalExpenses = budgetItems.reduce((sum, item) => sum + (item.amount || 0), 0);
    const totalSavings = savingsGoals.reduce((sum, item) => sum + (item.amount || 0), 0);
    const budgetRemaining = totalIncome - totalExpenses - totalSavings;

    return { totalIncome, totalExpenses, totalSavings, budgetRemaining };
  }, [incomes, budgetItems, savingsGoals]);

  const allAllocations = useMemo(() => [...budgetItems, ...savingsGoals], [budgetItems, savingsGoals]);

  // Total actual logged spent
  const totalActualSpent = useMemo(() => {
    return expenses.reduce((sum, exp) => sum + (exp.amount || 0), 0);
  }, [expenses]);

  // Breakdown for Pie Chart
  const breakdownData = useMemo(() => {
    const totals = allAllocations.reduce((acc, item) => {
      const isSaving = item.category === 'Savings';
      let key: string;

      if (isSaving) {
        key = 'Savings';
      } else {
        const groupKey = breakdownBy === 'Category' ? 'category' : 'paymentMethod';
        const defaultName = breakdownBy === 'Category' ? 'Uncategorized' : 'Unspecified';
        key = item[groupKey] || defaultName;
      }

      acc[key] = (acc[key] || 0) + item.amount;
      return acc;
    }, {} as Record<string, number>);

    const data = Object.entries(totals)
      .filter(([, value]) => typeof value === 'number' && value > 0)
      .map(([name, value]) => ({ name, value }));

    if (budgetRemaining > 0) {
      data.push({ name: 'Remaining Discretionary', value: budgetRemaining });
    }
    return data;
  }, [allAllocations, budgetRemaining, breakdownBy]);

  // Spending vs Budget grouped by category
  const categorySpendingAnalysis = useMemo(() => {
    const budgetMap = new Map<string, number>();
    budgetItems.forEach((b) => {
      const cat = b.category || 'Uncategorized';
      budgetMap.set(cat, (budgetMap.get(cat) || 0) + (b.amount || 0));
    });

    const spentMap = new Map<string, number>();
    expenses.forEach((e) => {
      const cat = e.category || 'Uncategorized';
      spentMap.set(cat, (spentMap.get(cat) || 0) + (e.amount || 0));
    });

    const allCatKeys = Array.from(new Set([...budgetMap.keys(), ...spentMap.keys()]));

    return allCatKeys.map((cat) => {
      const planned = budgetMap.get(cat) || 0;
      const spent = spentMap.get(cat) || 0;
      const remaining = planned - spent;
      const percentUsed = planned > 0 ? (spent / planned) * 100 : 0;
      return {
        category: cat,
        planned,
        spent,
        remaining,
        percentUsed,
        isOver: spent > planned && planned > 0,
      };
    });
  }, [budgetItems, expenses]);

  // Simulator calculations
  const totalSimulatedCost = useMemo(() => {
    return simulatedItems.reduce((sum, item) => sum + (item.amount || 0), 0);
  }, [simulatedItems]);

  const simulatedBudgetRemaining = useMemo(() => {
    return budgetRemaining - totalSimulatedCost;
  }, [budgetRemaining, totalSimulatedCost]);

  const handleAddNewSimulatedItem = () => {
    setSimulatedItems((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        name: '',
        amount: 0,
        category: categories[0] || 'Miscellaneous',
        paymentMethod: paymentMethods[0] || 'Checking Auto-Debit',
      },
    ]);
  };

  const handleUpdateSimulatedItem = (id: string, field: keyof BudgetItem, value: string | number) => {
    setSimulatedItems((items) =>
      items.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const handleRemoveFromSimulation = (id: string) => {
    setSimulatedItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleInsertSimulatedIntoBudget = () => {
    const validSimulatedItems = simulatedItems.filter((item) => item.name && item.amount > 0);
    setBudgetItems((prev) => [...prev, ...validSimulatedItems]);
    setSimulatedItems([]);
  };

  // Log expense handler
  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExpenseDesc.trim() || !newExpenseAmount || Number(newExpenseAmount) <= 0) return;

    const newExp: Expense = {
      id: crypto.randomUUID(),
      description: newExpenseDesc.trim(),
      amount: Number(newExpenseAmount),
      category: newExpenseCategory,
      paymentMethod: newExpensePayment,
      date: newExpenseDate || new Date().toISOString().split('T')[0],
    };

    setExpenses((prev) => [newExp, ...prev]);
    setNewExpenseDesc('');
    setNewExpenseAmount('');
    setShowAddExpense(false);
  };

  const handleDeleteExpense = (id: string) => {
    setExpenses((prev) => prev.filter((item) => item.id !== id));
  };

  // Add budget item inline handler
  const handleAddBudgetItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBudgetName.trim() || !newBudgetAmount || Number(newBudgetAmount) <= 0) return;

    const newItem: BudgetItem = {
      id: crypto.randomUUID(),
      name: newBudgetName.trim(),
      amount: Number(newBudgetAmount),
      category: newBudgetCategory,
      paymentMethod: newBudgetPayment,
    };

    setBudgetItems((prev) => [...prev, newItem]);
    setNewBudgetName('');
    setNewBudgetAmount('');
  };

  const handleDeleteBudgetItem = (id: string) => {
    setBudgetItems((prev) => prev.filter((item) => item.id !== id));
  };

  const filteredExpenses = useMemo(() => {
    if (!expenseSearch.trim()) return expenses;
    const term = expenseSearch.toLowerCase();
    return expenses.filter(
      (e) =>
        e.description.toLowerCase().includes(term) ||
        e.category.toLowerCase().includes(term) ||
        e.paymentMethod.toLowerCase().includes(term)
    );
  }, [expenses, expenseSearch]);

  return (
    <div className="space-y-6">
      {/* 4 Summary Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-white border border-slate-200 rounded-xl">
          <div className="text-xs font-medium text-slate-500">Monthly Net Income</div>
          <div className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-slate-900 mt-1">
            {formatCurrency(totalIncome)}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {incomes.length} active income stream{incomes.length !== 1 ? 's' : ''}
          </div>
        </div>

        <div className="p-4 bg-white border border-slate-200 rounded-xl">
          <div className="text-xs font-medium text-slate-500">Monthly Savings</div>
          <div className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-emerald-600 mt-1">
            {formatCurrency(totalSavings)}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {totalIncome > 0 ? ((totalSavings / totalIncome) * 100).toFixed(1) : 0}% of net income
          </div>
        </div>

        <div className="p-4 bg-white border border-slate-200 rounded-xl">
          <div className="text-xs font-medium text-slate-500">Planned Expenses</div>
          <div className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-slate-900 mt-1">
            {formatCurrency(totalExpenses)}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {budgetItems.length} budget line items
          </div>
        </div>

        <div className="p-4 bg-white border border-slate-200 rounded-xl">
          <div className="text-xs font-medium text-slate-500">Remaining Discretionary</div>
          <div
            className={`text-xl sm:text-2xl font-bold font-mono tabular-nums mt-1 ${
              budgetRemaining >= 0 ? 'text-blue-600' : 'text-red-600'
            }`}
          >
            {formatCurrency(budgetRemaining)}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {budgetRemaining >= 0 ? 'Surplus available' : 'Budget deficit'}
          </div>
        </div>
      </div>

      {/* Main Tab Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-lg">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-3.5 py-1.5 text-xs md:text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
              activeTab === 'overview'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Visual Breakdown
          </button>
          <button
            onClick={() => setActiveTab('simulator')}
            className={`px-3.5 py-1.5 text-xs md:text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
              activeTab === 'simulator'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Affordability Simulator
            {simulatedItems.length > 0 && (
              <span className="ml-1.5 px-1.5 py-0.2 bg-blue-100 text-blue-700 text-xs rounded font-mono">
                {simulatedItems.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('expenses')}
            className={`px-3.5 py-1.5 text-xs md:text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
              activeTab === 'expenses'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Actual Spent vs Budget
          </button>
          <button
            onClick={() => setActiveTab('budget_table')}
            className={`px-3.5 py-1.5 text-xs md:text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
              activeTab === 'budget_table'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Budget Line Items ({budgetItems.length})
          </button>
        </div>

        <div className="flex items-center gap-2">
          {activeTab === 'expenses' && (
            <Button
              onClick={() => setShowAddExpense(true)}
              className="text-xs md:text-sm flex items-center gap-1.5"
            >
              <PlusIcon className="w-4 h-4" />
              <span>Log Expense</span>
            </Button>
          )}
          <button
            onClick={onEditBudget}
            className="px-3 py-1.5 text-xs md:text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors"
          >
            Step-by-Step Wizard
          </button>
        </div>
      </div>

      {/* TAB 1: VISUAL BREAKDOWN */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card className="border border-slate-200 shadow-sm">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center p-4 border-b border-slate-200 gap-y-2">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">Allocation Distribution</h2>
                  <p className="text-xs text-slate-500">Visual breakdown of your monthly income allocations</p>
                </div>
                <div className="flex items-center space-x-2 text-xs">
                  <span className="text-slate-500">Group by</span>
                  <div className="border border-slate-200 rounded-lg p-0.5 bg-slate-100">
                    <button
                      onClick={() => setBreakdownBy('Category')}
                      className={`px-2.5 py-1 rounded transition-all font-medium ${
                        breakdownBy === 'Category'
                          ? 'bg-white shadow-sm text-primary'
                          : 'text-slate-500 hover:text-slate-700'
                      }`}
                    >
                      Category
                    </button>
                    <button
                      onClick={() => setBreakdownBy('Payment Method')}
                      className={`px-2.5 py-1 rounded transition-all font-medium ${
                        breakdownBy === 'Payment Method'
                          ? 'bg-white shadow-sm text-primary'
                          : 'text-slate-500 hover:text-slate-700'
                      }`}
                    >
                      Payment Method
                    </button>
                  </div>
                </div>
              </div>

              <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-6 h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={breakdownData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius="50%"
                        outerRadius="85%"
                        paddingAngle={2}
                      >
                        {breakdownData.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={
                              entry.name === 'Remaining Discretionary'
                                ? '#94a3b8'
                                : COLORS[index % COLORS.length]
                            }
                          />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="md:col-span-6 space-y-2.5 md:border-l md:border-slate-100 md:pl-6 max-h-72 overflow-y-auto">
                  {breakdownData.map((item, index) => {
                    const isRemaining = item.name === 'Remaining Discretionary';
                    const color = isRemaining ? '#94a3b8' : COLORS[index % COLORS.length];
                    const percentage = totalIncome > 0 ? (item.value / totalIncome) * 100 : 0;
                    return (
                      <div key={item.name} className="flex justify-between items-center text-xs sm:text-sm">
                        <div className="flex items-center min-w-0 pr-2">
                          <span
                            className="w-2.5 h-2.5 rounded-full mr-2.5 flex-shrink-0"
                            style={{ backgroundColor: color }}
                          />
                          <span className="truncate text-slate-700">{item.name}</span>
                        </div>
                        <div className="whitespace-nowrap flex items-baseline gap-2 font-mono tabular-nums">
                          <span className="font-semibold text-slate-900">{formatCurrency(item.value)}</span>
                          <span className="text-slate-400 text-xs">({percentage.toFixed(1)}%)</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </Card>
          </div>

          {/* Quick Affordability Callout */}
          <div className="space-y-6">
            <Card className="border border-slate-200 shadow-sm p-5 space-y-4">
              <div>
                <h3 className="text-base font-semibold text-slate-900">Affordability Check</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Thinking of a new subscription, hobby, or installment?
                </p>
              </div>

              <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 space-y-1">
                <div className="text-xs text-slate-500">Safe Discretionary Capacity</div>
                <div
                  className={`text-2xl font-bold font-mono tabular-nums ${
                    budgetRemaining >= 0 ? 'text-blue-600' : 'text-red-600'
                  }`}
                >
                  {formatCurrency(budgetRemaining)}
                </div>
                <div className="text-xs text-slate-400">
                  Calculated after taking care of all fixed costs & savings.
                </div>
              </div>

              <Button
                onClick={() => setActiveTab('simulator')}
                variant="secondary"
                className="w-full text-xs sm:text-sm flex items-center justify-center gap-1.5"
              >
                <span>Launch "Can I Afford It?" Simulator</span>
              </Button>
            </Card>

            <Card className="border border-slate-200 shadow-sm p-5 space-y-3">
              <h3 className="text-base font-semibold text-slate-900">Savings Target Status</h3>
              <div className="space-y-3">
                {savingsGoals.map((goal) => (
                  <div key={goal.id} className="flex justify-between items-center text-xs sm:text-sm border-b border-slate-100 pb-2">
                    <div>
                      <div className="font-medium text-slate-800">{goal.name}</div>
                      <div className="text-xs text-slate-400 font-mono tabular-nums">
                        {totalIncome > 0 ? ((goal.amount / totalIncome) * 100).toFixed(1) : 0}% of net income
                      </div>
                    </div>
                    <div className="font-mono tabular-nums font-semibold text-emerald-600">
                      {formatCurrency(goal.amount)}/mo
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* TAB 2: AFFORDABILITY SIMULATOR */}
      {activeTab === 'simulator' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8">
            <Card className="border border-slate-200 shadow-sm">
              <div className="p-4 sm:p-6 border-b border-slate-200">
                <h2 className="text-base sm:text-lg font-semibold text-slate-900">Can I Afford It?</h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  Test new expenses, purchases, or recurring bills before committing. See immediate impact on your monthly discretionary buffer.
                </p>
              </div>

              <div className="p-4 sm:p-6 space-y-4">
                {simulatedItems.length === 0 ? (
                  <div className="text-center py-8 px-4 border border-dashed border-slate-200 rounded-xl">
                    <p className="text-sm font-medium text-slate-700">No items being simulated right now</p>
                    <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                      Add a candidate purchase like "New Gym Pass", "Car Loan Option B", or "Coffee Machine" to see if it fits your budget.
                    </p>
                    <Button onClick={handleAddNewSimulatedItem} className="mt-4 text-xs sm:text-sm">
                      + Add New Simulation Item
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {simulatedItems.map((item) => (
                      <div
                        key={item.id}
                        className="p-4 bg-slate-50 border border-slate-200 rounded-lg grid grid-cols-12 gap-3 items-center"
                      >
                        <div className="col-span-6 sm:col-span-5">
                          <Input
                            type="text"
                            value={item.name}
                            onChange={(e) => handleUpdateSimulatedItem(item.id, 'name', e.target.value)}
                            placeholder="e.g. Gym Membership or New Phone"
                            className="text-sm font-medium"
                          />
                          <div className="mt-2 flex flex-wrap gap-2 text-xs">
                            <select
                              value={item.category}
                              onChange={(e) => handleUpdateSimulatedItem(item.id, 'category', e.target.value)}
                              className="text-xs p-1 bg-white border border-slate-200 rounded text-slate-700"
                            >
                              {categories.map((c) => (
                                <option key={c} value={c}>
                                  {c}
                                </option>
                              ))}
                            </select>
                            <select
                              value={item.paymentMethod}
                              onChange={(e) => handleUpdateSimulatedItem(item.id, 'paymentMethod', e.target.value)}
                              className="text-xs p-1 bg-white border border-slate-200 rounded text-slate-700"
                            >
                              {paymentMethods.map((m) => (
                                <option key={m} value={m}>
                                  {m}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div className="col-span-5 sm:col-span-5 flex items-center justify-end gap-2">
                          <span className="text-xs text-slate-400 font-mono">$</span>
                          <Input
                            type="number"
                            value={item.amount || ''}
                            placeholder="0.00"
                            onChange={(e) => handleUpdateSimulatedItem(item.id, 'amount', Number(e.target.value))}
                            className="w-28 text-right font-mono tabular-nums text-sm font-semibold"
                          />
                          <span className="text-xs text-slate-400">/mo</span>
                        </div>

                        <div className="col-span-1 sm:col-span-2 flex justify-end">
                          <button
                            type="button"
                            onClick={() => handleRemoveFromSimulation(item.id)}
                            className="text-slate-400 hover:text-red-500 p-1.5 transition-colors"
                            aria-label="Remove simulation item"
                          >
                            <TrashIcon className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={handleAddNewSimulatedItem}
                      className="text-xs sm:text-sm font-medium text-primary hover:text-primary-hover flex items-center gap-1 pt-2"
                    >
                      <PlusIcon className="w-4 h-4" />
                      <span>Add another item to test</span>
                    </button>
                  </div>
                )}
              </div>
            </Card>
          </div>

          {/* Simulator Outcome Card */}
          <div className="lg:col-span-4">
            <Card className="border border-slate-200 shadow-sm p-5 space-y-4">
              <h3 className="text-base font-semibold text-slate-900">Simulation Outcome</h3>

              <div className="space-y-3 text-xs sm:text-sm">
                <div className="flex justify-between items-center text-slate-600">
                  <span>Current Discretionary</span>
                  <span className="font-mono tabular-nums font-medium">{formatCurrency(budgetRemaining)}</span>
                </div>

                <div className="flex justify-between items-center text-slate-600">
                  <span>Total Simulated Cost</span>
                  <span className="font-mono tabular-nums font-medium text-red-600">
                    - {formatCurrency(totalSimulatedCost)}
                  </span>
                </div>

                <div className="border-t border-slate-200 pt-3 flex justify-between items-center">
                  <span className="font-semibold text-slate-900">Simulated Discretionary</span>
                  <span
                    className={`font-mono tabular-nums font-bold text-base sm:text-lg ${
                      simulatedBudgetRemaining >= 0 ? 'text-blue-600' : 'text-red-600'
                    }`}
                  >
                    {formatCurrency(simulatedBudgetRemaining)}
                  </span>
                </div>
              </div>

              <div
                className={`p-3 rounded-lg border text-xs leading-relaxed ${
                  simulatedBudgetRemaining >= 0
                    ? 'bg-blue-50/70 border-blue-200 text-blue-900'
                    : 'bg-red-50/70 border-red-200 text-red-900'
                }`}
              >
                {simulatedBudgetRemaining >= 0 ? (
                  <>
                    <span className="font-semibold">Affordable:</span> You will still retain{' '}
                    <span className="font-mono font-bold">{formatCurrency(simulatedBudgetRemaining)}</span> per month in
                    unallocated discretionary funds.
                  </>
                ) : (
                  <>
                    <span className="font-semibold">Over Budget:</span> This exceeds your current monthly discretionary
                    limit by{' '}
                    <span className="font-mono font-bold">{formatCurrency(Math.abs(simulatedBudgetRemaining))}</span>.
                  </>
                )}
              </div>

              {simulatedItems.length > 0 && (
                <Button
                  onClick={handleInsertSimulatedIntoBudget}
                  disabled={simulatedBudgetRemaining < 0 || simulatedItems.every((i) => !i.name || i.amount <= 0)}
                  className="w-full text-xs sm:text-sm"
                >
                  {simulatedBudgetRemaining < 0 ? 'Insufficient Remaining Funds' : 'Apply & Save to Real Budget'}
                </Button>
              )}
            </Card>
          </div>
        </div>
      )}

      {/* TAB 3: ACTUAL SPENT VS BUDGET */}
      {activeTab === 'expenses' && (
        <div className="space-y-6">
          {/* Category Progress Bars */}
          <Card className="border border-slate-200 shadow-sm p-5 space-y-4">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2">
              <div>
                <h3 className="text-base font-semibold text-slate-900">Monthly Spending vs Planned Budget</h3>
                <p className="text-xs text-slate-500">Track how much you've logged this month against each budget envelope</p>
              </div>
              <div className="text-xs text-slate-500 font-mono tabular-nums">
                Total Logged:{' '}
                <span className="font-bold text-slate-900">{formatCurrency(totalActualSpent)}</span> of{' '}
                <span className="font-bold text-slate-900">{formatCurrency(totalExpenses)}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {categorySpendingAnalysis.map((item) => {
                const percent = Math.min(100, item.percentUsed);
                let barColor = 'bg-blue-600';
                if (item.percentUsed > 100) barColor = 'bg-red-600';
                else if (item.percentUsed > 80) barColor = 'bg-amber-500';

                return (
                  <div key={item.category} className="p-3 bg-slate-50 border border-slate-100 rounded-lg space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-semibold text-slate-800">{item.category}</span>
                      <div className="font-mono tabular-nums text-slate-600">
                        <span className="font-bold text-slate-900">{formatCurrency(item.spent)}</span> /{' '}
                        <span>{formatCurrency(item.planned)}</span>
                      </div>
                    </div>

                    {/* Progress bar */}
                    <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${barColor} transition-all duration-300`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>

                    <div className="flex justify-between items-center text-xs text-slate-400">
                      <span>{item.percentUsed.toFixed(0)}% used</span>
                      <span className={item.isOver ? 'text-red-600 font-medium' : 'text-slate-500'}>
                        {item.isOver
                          ? `${formatCurrency(Math.abs(item.remaining))} over budget`
                          : `${formatCurrency(item.remaining)} remaining`}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Transactions List */}
          <Card className="border border-slate-200 shadow-sm">
            <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-col sm:flex-row justify-between sm:items-center gap-3">
              <div>
                <h3 className="text-base font-semibold text-slate-900">Expense Transactions</h3>
                <p className="text-xs text-slate-500">Recent expenses logged against your budget</p>
              </div>

              <div className="flex items-center gap-2">
                <div className="relative w-full sm:w-64">
                  <SearchIcon className="w-4 h-4 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <Input
                    type="text"
                    placeholder="Search expenses..."
                    value={expenseSearch}
                    onChange={(e) => setExpenseSearch(e.target.value)}
                    className="pl-8 text-xs h-8"
                  />
                </div>
                <Button onClick={() => setShowAddExpense(true)} className="text-xs h-8 whitespace-nowrap">
                  + Log Expense
                </Button>
              </div>
            </div>

            {filteredExpenses.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs">
                No matching expense transactions found. Click "Log Expense" to record spending.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider text-[11px] border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 px-4 font-medium">Description</th>
                      <th className="py-2.5 px-4 font-medium">Category</th>
                      <th className="py-2.5 px-4 font-medium">Payment Method</th>
                      <th className="py-2.5 px-4 font-medium">Date</th>
                      <th className="py-2.5 px-4 font-medium text-right">Amount</th>
                      <th className="py-2.5 px-4 font-medium text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredExpenses.map((exp) => (
                      <tr key={exp.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3 px-4 font-medium text-slate-800">{exp.description}</td>
                        <td className="py-3 px-4 text-slate-600">{exp.category}</td>
                        <td className="py-3 px-4 text-slate-500">{exp.paymentMethod}</td>
                        <td className="py-3 px-4 text-slate-500 font-mono tabular-nums">{exp.date}</td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-slate-900">
                          {formatCurrency(exp.amount)}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => handleDeleteExpense(exp.id)}
                            className="text-slate-400 hover:text-red-500 p-1 transition-colors"
                            aria-label="Delete transaction"
                          >
                            <TrashIcon className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      )}

      {/* TAB 4: BUDGET LINE ITEMS TABLE */}
      {activeTab === 'budget_table' && (
        <div className="space-y-6">
          <Card className="border border-slate-200 shadow-sm">
            <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-col sm:flex-row justify-between sm:items-center gap-2">
              <div>
                <h3 className="text-base font-semibold text-slate-900">Budgeted Allocations</h3>
                <p className="text-xs text-slate-500">
                  Fixed and recurring monthly commitments. You can edit inline or add new rows directly.
                </p>
              </div>
              <div className="text-xs font-mono tabular-nums text-slate-500">
                Sum: <span className="font-bold text-slate-900">{formatCurrency(totalExpenses)}</span>/mo
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider text-[11px] border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-4 font-medium">Item Name</th>
                    <th className="py-2.5 px-4 font-medium">Category</th>
                    <th className="py-2.5 px-4 font-medium">Payment Method</th>
                    <th className="py-2.5 px-4 font-medium text-right">Planned Monthly</th>
                    <th className="py-2.5 px-4 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {budgetItems.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 font-medium text-slate-800">
                        <Input
                          type="text"
                          value={item.name}
                          onChange={(e) => {
                            const val = e.target.value;
                            setBudgetItems((prev) =>
                              prev.map((i) => (i.id === item.id ? { ...i, name: val } : i))
                            );
                          }}
                          className="text-xs sm:text-sm !p-1 !border-transparent hover:!border-slate-300 focus:!border-primary font-medium"
                        />
                      </td>
                      <td className="py-3 px-4">
                        <select
                          value={item.category}
                          onChange={(e) => {
                            const val = e.target.value;
                            setBudgetItems((prev) =>
                              prev.map((i) => (i.id === item.id ? { ...i, category: val } : i))
                            );
                          }}
                          className="text-xs p-1 bg-white border border-slate-200 rounded text-slate-700"
                        >
                          {categories.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3 px-4">
                        <select
                          value={item.paymentMethod}
                          onChange={(e) => {
                            const val = e.target.value;
                            setBudgetItems((prev) =>
                              prev.map((i) => (i.id === item.id ? { ...i, paymentMethod: val } : i))
                            );
                          }}
                          className="text-xs p-1 bg-white border border-slate-200 rounded text-slate-700"
                        >
                          {paymentMethods.map((m) => (
                            <option key={m} value={m}>
                              {m}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1 font-mono tabular-nums">
                          <span className="text-slate-400 text-xs">$</span>
                          <Input
                            type="number"
                            value={item.amount || ''}
                            onChange={(e) => {
                              const val = Number(e.target.value);
                              setBudgetItems((prev) =>
                                prev.map((i) => (i.id === item.id ? { ...i, amount: val } : i))
                              );
                            }}
                            className="w-24 text-right font-mono tabular-nums text-xs sm:text-sm font-semibold !p-1 !border-transparent hover:!border-slate-300 focus:!border-primary"
                          />
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => handleDeleteBudgetItem(item.id)}
                          className="text-slate-400 hover:text-red-500 p-1 transition-colors"
                          aria-label="Delete budget item"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Inline Add Quick Form */}
            <form onSubmit={handleAddBudgetItem} className="p-4 bg-slate-50 border-t border-slate-200">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                <div className="sm:col-span-4">
                  <Input
                    placeholder="New budget item (e.g. Phone Bill)"
                    value={newBudgetName}
                    onChange={(e) => setNewBudgetName(e.target.value)}
                    className="text-xs h-9"
                  />
                </div>
                <div className="sm:col-span-3">
                  <select
                    value={newBudgetCategory}
                    onChange={(e) => setNewBudgetCategory(e.target.value)}
                    className="w-full text-xs p-2 bg-white border border-slate-300 rounded text-slate-700 h-9"
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-3">
                  <select
                    value={newBudgetPayment}
                    onChange={(e) => setNewBudgetPayment(e.target.value)}
                    className="w-full text-xs p-2 bg-white border border-slate-300 rounded text-slate-700 h-9"
                  >
                    {paymentMethods.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2 flex gap-2">
                  <Input
                    type="number"
                    placeholder="0.00"
                    value={newBudgetAmount}
                    onChange={(e) => setNewBudgetAmount(e.target.value === '' ? '' : Number(e.target.value))}
                    className="text-xs h-9 text-right font-mono"
                  />
                  <Button type="submit" className="text-xs px-3 h-9 whitespace-nowrap">
                    Add
                  </Button>
                </div>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* Log Expense Modal Dialog */}
      {showAddExpense && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-md overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex justify-between items-center">
              <h3 className="font-semibold text-slate-900 text-sm md:text-base">Record New Expense</h3>
              <button
                onClick={() => setShowAddExpense(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
                aria-label="Close dialog"
              >
                <XIcon className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddExpense} className="p-4 space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Description</label>
                <Input
                  required
                  placeholder="e.g. Supermarket Grocery, Lunch, Uber"
                  value={newExpenseDesc}
                  onChange={(e) => setNewExpenseDesc(e.target.value)}
                  autoFocus
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Amount ($)</label>
                  <Input
                    required
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={newExpenseAmount}
                    onChange={(e) => setNewExpenseAmount(e.target.value === '' ? '' : Number(e.target.value))}
                    className="font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Date</label>
                  <Input
                    type="date"
                    value={newExpenseDate}
                    onChange={(e) => setNewExpenseDate(e.target.value)}
                    className="font-mono tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Category</label>
                <select
                  value={newExpenseCategory}
                  onChange={(e) => setNewExpenseCategory(e.target.value)}
                  className="w-full text-xs p-2.5 bg-white border border-slate-300 rounded-md text-slate-700"
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Payment Method</label>
                <select
                  value={newExpensePayment}
                  onChange={(e) => setNewExpensePayment(e.target.value)}
                  className="w-full text-xs p-2.5 bg-white border border-slate-300 rounded-md text-slate-700"
                >
                  {paymentMethods.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <Button type="button" variant="secondary" onClick={() => setShowAddExpense(false)}>
                  Cancel
                </Button>
                <Button type="submit">Save Expense</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
