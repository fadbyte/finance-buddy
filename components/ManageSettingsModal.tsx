import React, { useState } from 'react';
import { Card } from './ui/Card';
import { Input } from './ui/Input';
import { Button } from './ui/Button';
import { TrashIcon } from './icons/TrashIcon';
import { PlusIcon } from './icons/PlusIcon';
import { TagIcon } from './icons/TagIcon';
import { CreditCardIcon } from './icons/CreditCardIcon';

interface ManageSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  categories: string[];
  setCategories: React.Dispatch<React.SetStateAction<string[]>>;
  paymentMethods: string[];
  setPaymentMethods: React.Dispatch<React.SetStateAction<string[]>>;
}

export const ManageSettingsModal: React.FC<ManageSettingsModalProps> = ({
  isOpen,
  onClose,
  categories,
  setCategories,
  paymentMethods,
  setPaymentMethods,
}) => {
  const [newCategory, setNewCategory] = useState('');
  const [newPaymentMethod, setNewPaymentMethod] = useState('');

  if (!isOpen) return null;

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newCategory.trim();
    if (trimmed && !categories.includes(trimmed)) {
      setCategories((prev) => [...prev, trimmed]);
      setNewCategory('');
    }
  };

  const handleAddPaymentMethod = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newPaymentMethod.trim();
    if (trimmed && !paymentMethods.includes(trimmed)) {
      setPaymentMethods((prev) => [...prev, trimmed]);
      setNewPaymentMethod('');
    }
  };

  const handleRemoveCategory = (cat: string) => {
    setCategories((prev) => prev.filter((c) => c !== cat));
  };

  const handleRemovePaymentMethod = (method: string) => {
    setPaymentMethods((prev) => prev.filter((m) => m !== method));
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-lg border border-slate-200 shadow-xl overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex justify-between items-center">
          <h2 className="text-base font-semibold text-slate-900">Manage Categories & Payment Methods</h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 text-sm font-medium"
          >
            ✕
          </button>
        </div>

        <div className="p-5 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Payment Methods Section */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <CreditCardIcon className="w-4 h-4 text-emerald-600" />
              <span>Payment Methods & Accounts</span>
            </div>
            <p className="text-xs text-slate-500">
              Accounts and cards used to track how each expense or bill is settled.
            </p>

            <div className="flex flex-wrap gap-2 pt-1">
              {paymentMethods.map((method) => (
                <div
                  key={method}
                  className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 border border-slate-200 rounded-md text-xs text-slate-800"
                >
                  <span>{method}</span>
                  <button
                    type="button"
                    onClick={() => handleRemovePaymentMethod(method)}
                    className="text-slate-400 hover:text-red-500 ml-1"
                    aria-label={`Remove ${method}`}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>

            <form onSubmit={handleAddPaymentMethod} className="flex gap-2 pt-1">
              <Input
                value={newPaymentMethod}
                onChange={(e) => setNewPaymentMethod(e.target.value)}
                placeholder="New method (e.g. Apple Pay, Amex)"
                className="text-xs h-9"
              />
              <Button type="submit" variant="secondary" className="text-xs px-3 h-9 whitespace-nowrap">
                <PlusIcon className="w-3.5 h-3.5 mr-1 inline" />
                Add
              </Button>
            </form>
          </div>

          <hr className="border-slate-100" />

          {/* Categories Section */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <TagIcon className="w-4 h-4 text-blue-600" />
              <span>Budget Categories</span>
            </div>
            <p className="text-xs text-slate-500">
              Custom category tags for organizing your allocations and charts.
            </p>

            <div className="flex flex-wrap gap-2 pt-1">
              {categories.map((cat) => (
                <div
                  key={cat}
                  className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 border border-slate-200 rounded-md text-xs text-slate-800"
                >
                  <span>{cat}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveCategory(cat)}
                    className="text-slate-400 hover:text-red-500 ml-1"
                    aria-label={`Remove ${cat}`}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>

            <form onSubmit={handleAddCategory} className="flex gap-2 pt-1">
              <Input
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                placeholder="New category (e.g. Travel, Pet Care)"
                className="text-xs h-9"
              />
              <Button type="submit" variant="secondary" className="text-xs px-3 h-9 whitespace-nowrap">
                <PlusIcon className="w-3.5 h-3.5 mr-1 inline" />
                Add
              </Button>
            </form>
          </div>
        </div>

        <div className="p-4 border-t border-slate-200 flex justify-end">
          <Button onClick={onClose} className="text-xs sm:text-sm">
            Done
          </Button>
        </div>
      </Card>
    </div>
  );
};
