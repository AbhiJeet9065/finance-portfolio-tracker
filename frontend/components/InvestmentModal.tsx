'use client';

import { useState } from 'react';
import { Investment } from '@/lib/api';

export interface InvestmentFormValues {
  investmentName: string;
  investmentType: string;
  investedAmount: number;
  currentValue: number;
  purchaseDate: string;
}

interface Props {
  initial?: Investment | null;
  onCancel: () => void;
  onSubmit: (values: InvestmentFormValues) => Promise<void>;
}

export function InvestmentModal({ initial, onCancel, onSubmit }: Props) {
  const [values, setValues] = useState<InvestmentFormValues>({
    investmentName: initial?.investmentName ?? '',
    investmentType: initial?.investmentType ?? '',
    investedAmount: initial?.investedAmount ?? 0,
    currentValue: initial?.currentValue ?? 0,
    purchaseDate: initial?.purchaseDate?.slice(0, 10) ?? '',
  });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      await onSubmit(values);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-10 flex items-center justify-center bg-black/40 px-4">
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">
          {initial ? 'Edit Investment' : 'Add Investment'}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Investment Name</label>
            <input
              required
              value={values.investmentName}
              onChange={(e) => setValues({ ...values, investmentName: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Investment Type</label>
            <input
              required
              placeholder="e.g. Mutual Fund, Stock, Gold"
              value={values.investmentType}
              onChange={(e) => setValues({ ...values, investmentType: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Invested Amount</label>
              <input
                required
                type="number"
                min={0}
                step="0.01"
                value={values.investedAmount}
                onChange={(e) => setValues({ ...values, investedAmount: Number(e.target.value) })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Current Value</label>
              <input
                required
                type="number"
                min={0}
                step="0.01"
                value={values.currentValue}
                onChange={(e) => setValues({ ...values, currentValue: Number(e.target.value) })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Purchase Date</label>
            <input
              required
              type="date"
              value={values.purchaseDate}
              onChange={(e) => setValues({ ...values, purchaseDate: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={onCancel}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 disabled:opacity-60"
            >
              {isSubmitting ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
