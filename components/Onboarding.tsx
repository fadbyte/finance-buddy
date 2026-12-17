import React, { useState, useEffect, useRef } from 'react';
import { BudgetItem, Income } from '../types';
import { Card } from './ui/Card';
import { Input } from './ui/Input';
import { Button } from './ui/Button';
import { TrashIcon } from './icons/TrashIcon';
import { PlusIcon } from './icons/PlusIcon';
import { TagIcon } from './icons/TagIcon';
import { CreditCardIcon } from './icons/CreditCardIcon';

const XIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth={1.5}
    stroke="currentColor"
    {...props}
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
  </svg>
);

const CurrencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});


// Standalone AutocompleteEditor Component to fix the re-rendering bug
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
  
  const filteredSuggestions = suggestions.filter(s => 
    s.toLowerCase().includes(inputValue.toLowerCase())
  );

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex(prev => (prev + 1) % filteredSuggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex(prev => (prev - 1 + filteredSuggestions.length) % filteredSuggestions.length);
    } else if (e.key === 'Enter' || e.key === 'Tab') {
      e.preventDefault();
      let finalValue = inputValue.trim();
      if (highlightedIndex >= 0 && filteredSuggestions[highlightedIndex]) {
        finalValue = filteredSuggestions[highlightedIndex];
      }
      
      if (finalValue) {
        setValue(finalValue);
        if (!suggestions.find(s => s.toLowerCase() === finalValue.toLowerCase())) {
          setSuggestions(prev => [...prev, finalValue]);
        }
      }
      onClose();
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  const selectSuggestion = (suggestion: string) => {
    setValue(suggestion);
    if (!suggestions.find(s => s.toLowerCase() === suggestion.toLowerCase())) {
        setSuggestions(prev => [...prev, suggestion]);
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
          onChange={e => { setInputValue(e.target.value); setHighlightedIndex(-1); }}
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
        <div className="mt-2 flex flex-wrap gap-2">
          {filteredSuggestions.map((suggestion, index) => (
            <button
              key={suggestion}
              type="button"
              onMouseDown={(e) => e.preventDefault()} // Prevents onBlur from firing before onClick
              onClick={() => selectSuggestion(suggestion)}
              className={`text-xs px-2 py-1 rounded-md transition-colors ${highlightedIndex === index ? 'bg-primary text-white' : 'bg-slate-200 hover:bg-slate-300'}`}
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};


interface OnboardingProps {
    onComplete: (data: { incomes: Income[]; budgetItems: BudgetItem[]; savingsGoals: BudgetItem[] }) => void;
    paymentMethods: string[];
    setPaymentMethods: React.Dispatch<React.SetStateAction<string[]>>;
    categories: string[];
    setCategories: React.Dispatch<React.SetStateAction<string[]>>;
    isManagingPaymentMethods: boolean;
    setIsManagingPaymentMethods: React.Dispatch<React.SetStateAction<boolean>>;
    initialIncomes?: Income[];
    initialBudgetItems?: BudgetItem[];
    initialSavingsGoals?: BudgetItem[];
    onLoadSampleData?: () => void;
}

const PRESET_BUDGET_ITEMS: Omit<BudgetItem, 'id'>[] = [
    { name: 'Rent/Mortgage', amount: 0, category: 'Housing', paymentMethod: '' },
    { name: 'Groceries', amount: 0, category: 'Food', paymentMethod: '' },
    { name: 'Mobile Bill', amount: 0, category: 'Utilities', paymentMethod: '' },
    { name: 'Car Loan', amount: 0, category: 'Debt', paymentMethod: '' },
];

const Onboarding: React.FC<OnboardingProps> = ({
  onComplete,
  paymentMethods,
  setPaymentMethods,
  categories,
  setCategories,
  isManagingPaymentMethods,
  setIsManagingPaymentMethods,
  initialIncomes = [],
  initialBudgetItems = [],
  initialSavingsGoals = [],
  onLoadSampleData,
}) => {
    const totalInitialIncome = initialIncomes.reduce((sum, income) => sum + income.amount, 0);
    const [step, setStep] = useState(totalInitialIncome > 0 ? 2 : 1);

    const [incomes, setIncomes] = useState<Income[]>(
        initialIncomes.length > 0 ? initialIncomes : [{ id: crypto.randomUUID(), name: 'Salary (Take Home)', amount: 0 }]
    );
    
    const [budgetItems, setBudgetItems] = useState<BudgetItem[]>(
        initialBudgetItems.length > 0 ? initialBudgetItems : PRESET_BUDGET_ITEMS.map(item => ({ ...item, id: crypto.randomUUID() }))
    );
    
    const [savingsGoals, setSavingsGoals] = useState<BudgetItem[]>(
        initialSavingsGoals.length > 0 
            ? initialSavingsGoals 
            : [{ id: crypto.randomUUID(), name: 'Emergency Funds', amount: 1000, category: 'Savings', paymentMethod: '' }]
    );
    
    const [editingState, setEditingState] = useState<{ id: string; field: 'amount' | 'category' | 'paymentMethod' } | null>(null);
    const [editingIncome, setEditingIncome] = useState<{ id: string; field: 'name' | 'amount' } | null>(null);
    const [editingSavingState, setEditingSavingState] = useState<{ id: string; field: 'amount' | 'category' | 'paymentMethod' } | null>(null);
    const [newManagementItem, setNewManagementItem] = useState({ paymentMethod: '', category: '' });


    const handleIncomeChange = (id: string, field: 'name' | 'amount', value: string | number) => {
        setIncomes(prevIncomes => 
            prevIncomes.map(income => 
                income.id === id 
                ? { ...income, [field]: field === 'amount' ? Number(value) : value } 
                : income
            )
        );
    };

    const addIncomeSource = () => {
        setIncomes(prev => [...prev, { id: crypto.randomUUID(), name: '', amount: 0 }]);
    };

    const removeIncomeSource = (id: string) => {
        setIncomes(prev => prev.filter(income => income.id !== id));
    };


    const handleIncomeSubmit = () => {
        const totalIncome = incomes.reduce((sum, income) => sum + income.amount, 0);
        if (totalIncome > 0) {
             let processedIncomes = incomes
                .map(i => ({...i, name: i.name.trim()}))
                .filter(i => i.amount > 0);

             if (processedIncomes.length > 0 && !processedIncomes[0].name) {
                processedIncomes[0].name = 'Salary (Take Home)';
             }

            setIncomes(processedIncomes.length > 0 ? processedIncomes : [{ id: crypto.randomUUID(), name: 'Salary (Take Home)', amount: 0 }]);
            setStep(2);
        }
    };
    
    // Expense Handlers
    const handleUpdateItem = (id: string, field: keyof BudgetItem, value: string | number) => {
        setBudgetItems(items =>
            items.map(item => (item.id === id ? { ...item, [field]: value } : item))
        );
    };
    const handleRemoveItem = (id: string) => setBudgetItems(items => items.filter(item => item.id !== id));
    const addExpenseItem = () => {
        setBudgetItems(prev => [...prev, { id: crypto.randomUUID(), name: '', amount: 0, category: '', paymentMethod: '' }]);
    };

    // Savings Handlers
    const handleUpdateSaving = (id: string, field: keyof BudgetItem, value: string | number) => {
        setSavingsGoals(items =>
            items.map(item => (item.id === id ? { ...item, [field]: value } : item))
        );
    };
    const handleRemoveSaving = (id: string) => setSavingsGoals(items => items.filter(item => item.id !== id));
    const addSavingGoal = () => {
        setSavingsGoals(prev => [...prev, { id: crypto.randomUUID(), name: '', amount: 0, category: 'Savings', paymentMethod: '' }]);
    };

    const handleFinish = () => {
        const validBudgetItems = budgetItems.filter(item => item.name && item.amount >= 0);
        const validSavingsGoals = savingsGoals.filter(item => item.name && item.amount >= 0);
        const validIncomes = incomes.filter(i => i.amount > 0 && i.name);
        onComplete({ incomes: validIncomes, budgetItems: validBudgetItems, savingsGoals: validSavingsGoals });
    };
    
    const renderGenericItemRow = (
        item: BudgetItem,
        updateHandler: (id: string, field: keyof BudgetItem, value: string | number) => void,
        removeHandler: (id: string) => void,
        editingItemState: typeof editingState,
        setEditingItemState: React.Dispatch<React.SetStateAction<typeof editingState>>,
        type: 'expense' | 'saving' = 'expense'
    ) => {
        const isEditingAmount = editingItemState?.id === item.id && editingItemState.field === 'amount';
        const isEditingCategory = editingItemState?.id === item.id && editingItemState.field === 'category';
        const isEditingPaymentMethod = editingItemState?.id === item.id && editingItemState.field === 'paymentMethod';

        return (
            <div key={item.id} className="p-4 bg-slate-50 rounded-lg">
                <div className="grid grid-cols-12 gap-x-4 items-start">
                    <div className="col-span-6 md:col-span-7">
                        <Input 
                          type="text" 
                          value={item.name} 
                          onChange={(e) => updateHandler(item.id, 'name', e.target.value)}
                          onKeyDown={(e) => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }}
                          className="font-bold text-base md:text-lg !p-1 !bg-transparent !border-0 focus:!ring-0 focus:!bg-white"
                          placeholder={type === 'saving' ? 'e.g., Investment' : 'e.g., Netflix Subs'}
                        />
                        {type === 'expense' && (
                          <div className="mt-2 space-y-1">
                              {isEditingCategory ? (
                                  <AutocompleteEditor 
                                      value={item.category}
                                      setValue={(value) => { updateHandler(item.id, 'category', value); setEditingItemState(null); }}
                                      suggestions={categories}
                                      setSuggestions={setCategories}
                                      onClose={() => setEditingItemState(null)}
                                      placeholder="Type or select category"
                                  />
                              ) : (
                                  <button onClick={() => setEditingItemState({ id: item.id, field: 'category' })} className="flex items-center text-blue-600 hover:text-blue-800 text-xs md:text-sm transition-colors whitespace-nowrap">
                                      <TagIcon className="w-4 h-4 mr-1.5" />
                                      {item.category || '+ Add Category'}
                                  </button>
                              )}

                              {isEditingPaymentMethod ? (
                                  <AutocompleteEditor 
                                      value={item.paymentMethod}
                                      setValue={(value) => { updateHandler(item.id, 'paymentMethod', value); setEditingItemState(null); }}
                                      suggestions={paymentMethods}
                                      setSuggestions={setPaymentMethods}
                                      onClose={() => setEditingItemState(null)}
                                      placeholder="Type or select method"
                                  />
                              ) : (
                                  <button onClick={() => setEditingItemState({ id: item.id, field: 'paymentMethod' })} className="flex items-center text-green-600 hover:text-green-800 text-xs md:text-sm transition-colors whitespace-nowrap">
                                      <CreditCardIcon className="w-4 h-4 mr-1.5" />
                                      {item.paymentMethod || '+ Add Payment Method'}
                                  </button>
                              )}
                          </div>
                        )}
                    </div>
                    <div className="col-span-6 md:col-span-5 flex items-start justify-end space-x-3">
                         {isEditingAmount ? (
                            <Input
                                type="number"
                                value={item.amount || ''}
                                placeholder="0.00"
                                onChange={e => updateHandler(item.id, 'amount', Number(e.target.value))}
                                onBlur={() => setEditingItemState(null)}
                                onKeyDown={(e) => { if (e.key === 'Enter') setEditingItemState(null); }}
                                autoFocus
                                className="text-right w-24"
                            />
                        ) : (
                            <button onClick={() => setEditingItemState({ id: item.id, field: 'amount' })} className="font-semibold text-base md:text-lg p-1 text-right w-24">
                                {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(item.amount)}
                            </button>
                        )}
                        <button onClick={() => removeHandler(item.id)} className="text-slate-400 hover:text-danger p-2 rounded-full transition-colors">
                            <TrashIcon className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </div>
        );
    };

    // Modal for managing payment methods and categories
    if (isManagingPaymentMethods) {
      return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
          <Card className="w-full max-w-md">
            <h2 className="text-lg font-bold p-4 border-b">Manage Settings</h2>
            <div className="p-4 space-y-4">
                <div>
                    <h3 className="text-md font-semibold mb-2 flex items-center"><CreditCardIcon className="w-5 h-5 mr-2" /> Payment Methods</h3>
                    <ul className="space-y-1 mb-2 max-h-40 overflow-y-auto">
                        {paymentMethods.map((method) => (
                        <li key={method} className="flex justify-between items-center text-sm p-1 rounded">
                            <span>{method}</span>
                            <button onClick={() => setPaymentMethods(p => p.filter(m => m !== method))} className="text-slate-400 hover:text-danger"><TrashIcon className="w-4 h-4" /></button>
                        </li>
                        ))}
                    </ul>
                    <form onSubmit={(e) => { e.preventDefault(); if (newManagementItem.paymentMethod.trim()) { setPaymentMethods(p => [...p, newManagementItem.paymentMethod.trim()]); setNewManagementItem(i => ({...i, paymentMethod: ''})); } }} className="flex space-x-2">
                        <Input value={newManagementItem.paymentMethod} onChange={e => setNewManagementItem(i => ({...i, paymentMethod: e.target.value}))} placeholder="New payment method" />
                        <Button type="submit" variant="secondary"><PlusIcon /></Button>
                    </form>
                </div>
                <hr/>
                <div>
                    <h3 className="text-md font-semibold mb-2 flex items-center"><TagIcon className="w-5 h-5 mr-2" /> Categories</h3>
                    <ul className="space-y-1 mb-2 max-h-40 overflow-y-auto">
                        {categories.map((cat) => (
                        <li key={cat} className="flex justify-between items-center text-sm p-1 rounded">
                            <span>{cat}</span>
                            <button onClick={() => setCategories(c => c.filter(m => m !== cat))} className="text-slate-400 hover:text-danger"><TrashIcon className="w-4 h-4" /></button>
                        </li>
                        ))}
                    </ul>
                    <form onSubmit={(e) => { e.preventDefault(); if (newManagementItem.category.trim()) { setCategories(c => [...c, newManagementItem.category.trim()]); setNewManagementItem(i => ({...i, category: ''})); } }} className="flex space-x-2">
                        <Input value={newManagementItem.category} onChange={e => setNewManagementItem(i => ({...i, category: e.target.value}))} placeholder="New category" />
                        <Button type="submit" variant="secondary"><PlusIcon /></Button>
                    </form>
                </div>
            </div>
            <div className="p-4 border-t text-right">
                <Button onClick={() => setIsManagingPaymentMethods(false)}>Close</Button>
            </div>
          </Card>
        </div>
      );
    }
    
    return (
        <div className="max-w-2xl mx-auto">
            {step === 1 && (
                <div className="space-y-6">
                    <Card>
                        <div className="p-4 md:p-6">
                            <h2 className="text-lg md:text-xl font-bold mb-1">Let's put down your income</h2>
                            <p className="text-slate-500 text-sm md:text-base mb-6">Start by telling us your monthly income streams.</p>
                            <div className="space-y-4">
                                {incomes.map((income) => (
                                    <div key={income.id} className="p-4 bg-slate-50 rounded-lg">
                                        <div className="grid grid-cols-12 gap-x-4 items-start">
                                            <div className="col-span-7">
                                                {editingIncome?.id === income.id && editingIncome.field === 'name' ? (
                                                    <Input
                                                        type="text"
                                                        value={income.name}
                                                        placeholder="e.g., Side Hustle"
                                                        onChange={e => handleIncomeChange(income.id, 'name', e.target.value)}
                                                        onBlur={() => setEditingIncome(null)}
                                                        onKeyDown={(e) => { if (e.key === 'Enter') setEditingIncome(null); }}
                                                        autoFocus
                                                        className="font-bold text-base md:text-lg placeholder:font-normal placeholder:text-slate-400 placeholder:text-sm placeholder:italic"
                                                    />
                                                ) : (
                                                    <button
                                                        type="button"
                                                        onClick={() => setEditingIncome({ id: income.id, field: 'name' })}
                                                        className={`font-bold text-base md:text-lg p-1 text-left w-full truncate ${!income.name ? 'italic font-normal text-slate-400 text-sm' : ''}`}
                                                    >
                                                        {income.name || 'e.g., Side Hustle'}
                                                    </button>
                                                )}
                                            </div>
                                            <div className="col-span-5 flex items-start justify-end space-x-3">
                                                {editingIncome?.id === income.id && editingIncome.field === 'amount' ? (
                                                    <Input
                                                        type="number"
                                                        value={income.amount || ''}
                                                        placeholder="0.00"
                                                        onChange={e => handleIncomeChange(income.id, 'amount', e.target.value)}
                                                        onBlur={() => setEditingIncome(null)}
                                                        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); setEditingIncome(null); } }}
                                                        autoFocus
                                                        className="text-right w-24"
                                                    />
                                                ) : (
                                                    <button
                                                        type="button"
                                                        onClick={() => setEditingIncome({ id: income.id, field: 'amount' })}
                                                        className="font-semibold text-base md:text-lg p-1 text-right w-24"
                                                    >
                                                        {CurrencyFormatter.format(income.amount || 0)}
                                                    </button>
                                                )}
                                                <button onClick={() => removeIncomeSource(income.id)} className="text-slate-400 hover:text-danger p-2 rounded-full transition-colors">
                                                    <TrashIcon className="w-5 h-5" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </Card>
                    <div className="space-y-4">
                        <div className="flex justify-between items-center">
                            <button
                                type="button"
                                onClick={addIncomeSource}
                                className="text-primary font-medium text-sm hover:text-primary-hover"
                            >
                                + Add another income
                            </button>
                            {onLoadSampleData && (
                                <button
                                    type="button"
                                    onClick={onLoadSampleData}
                                    className="text-xs text-slate-500 hover:text-primary transition-colors underline decoration-slate-300"
                                >
                                    Explore with Sample Budget
                                </button>
                            )}
                        </div>
                        <div className="flex justify-end">
                            <Button onClick={handleIncomeSubmit}>Next</Button>
                        </div>
                    </div>
                </div>
            )}
            
            {step === 2 && (
                <div className="space-y-6">
                    <Card>
                        <div className="p-4 md:p-6">
                            <h2 className="text-lg md:text-xl font-bold mb-1">Let's plan your savings</h2>
                            <p className="text-slate-500 text-sm md:text-base mb-6">List your fixed monthly savings. You can add or remove items.</p>
                            <div className="space-y-4">
                                {savingsGoals.map(item => renderGenericItemRow(item, handleUpdateSaving, handleRemoveSaving, editingSavingState, setEditingSavingState, 'saving'))}
                            </div>
                        </div>
                    </Card>
                     <div className="space-y-4">
                        <button
                            type="button"
                            onClick={addSavingGoal}
                            className="text-primary font-medium text-sm hover:text-primary-hover"
                        >
                            + Add another saving
                        </button>
                        <div className="flex justify-between items-center">
                            <Button onClick={() => setStep(1)} variant="secondary">Back</Button>
                            <Button onClick={() => setStep(3)}>Next</Button>
                        </div>
                    </div>
                </div>
            )}

            {step === 3 && (
                <div className="space-y-6">
                    <Card>
                        <div className="p-4 md:p-6">
                            <h2 className="text-lg md:text-xl font-bold mb-1">Let's sort out your Expenses</h2>
                            <p className="text-slate-500 text-sm md:text-base mb-6">List your fixed monthly costs. You can add or remove items.</p>
                            <div className="space-y-4">
                                {budgetItems.map(item => renderGenericItemRow(item, handleUpdateItem, handleRemoveItem, editingState, setEditingState, 'expense'))}
                            </div>
                        </div>
                    </Card>
                    <div className="space-y-4">
                        <button
                            type="button"
                            onClick={addExpenseItem}
                            className="text-primary font-medium text-sm hover:text-primary-hover"
                        >
                            + Add another expense
                        </button>
                        <div className="flex justify-between items-center">
                            <Button onClick={() => setStep(2)} variant="secondary">Back</Button>
                            <Button onClick={handleFinish}>View Budget Plan</Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Onboarding;