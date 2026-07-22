'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { api, Investment, PortfolioSummary } from '@/lib/api';
import { SummaryCards } from '@/components/SummaryCards';
import { InvestmentTable } from '@/components/InvestmentTable';
import { InvestmentModal, InvestmentFormValues } from '@/components/InvestmentModal';

const PAGE_SIZE = 10;

export default function DashboardPage() {
  const { user, isLoading, logout } = useAuth();
  const router = useRouter();

  const [investments, setInvestments] = useState<Investment[]>([]);
  const [summary, setSummary] = useState<PortfolioSummary | null>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [editing, setEditing] = useState<Investment | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    setError('');
    try {
      const [investmentsRes, summaryRes] = await Promise.all([
        api.getInvestments({ page, limit: PAGE_SIZE, search: search || undefined }),
        api.getPortfolioSummary(),
      ]);
      setInvestments(investmentsRes.data);
      setTotalPages(investmentsRes.meta.totalPages || 1);
      setSummary(summaryRes);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load portfolio data');
    }
  }, [page, search]);

  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      router.replace('/login');
      return;
    }
    // Fetch on mount / when the search term or page changes.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();
  }, [user, isLoading, router, loadData]);

  const handleCreate = async (values: InvestmentFormValues) => {
    await api.createInvestment(values);
    setShowModal(false);
    await loadData();
  };

  const handleUpdate = async (values: InvestmentFormValues) => {
    if (!editing) return;
    await api.updateInvestment(editing.id, values);
    setEditing(null);
    await loadData();
  };

  const handleDelete = async (investment: Investment) => {
    if (!confirm(`Delete "${investment.investmentName}"?`)) return;
    await api.deleteInvestment(investment.id);
    await loadData();
  };

  if (isLoading || !user) {
    return null;
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Portfolio Dashboard</h1>
          <p className="text-sm text-slate-500">Welcome back, {user.name}</p>
        </div>
        <button
          onClick={logout}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Log out
        </button>
      </div>

      {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

      {summary && (
        <div className="mb-8">
          <SummaryCards summary={summary} />
        </div>
      )}

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <input
          value={search}
          onChange={(e) => {
            setPage(1);
            setSearch(e.target.value);
          }}
          placeholder="Search investments..."
          className="w-full max-w-xs rounded-lg border border-slate-300 px-3 py-2 text-sm sm:w-auto"
        />
        <button
          onClick={() => setShowModal(true)}
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
        >
          + Add Investment
        </button>
      </div>

      <InvestmentTable
        investments={investments}
        onEdit={(inv) => setEditing(inv)}
        onDelete={handleDelete}
      />

      {totalPages > 1 && (
        <div className="mt-4 flex items-center justify-center gap-2">
          <button
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm disabled:opacity-40"
          >
            Previous
          </button>
          <span className="text-sm text-slate-600">
            Page {page} of {totalPages}
          </span>
          <button
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}

      {showModal && (
        <InvestmentModal onCancel={() => setShowModal(false)} onSubmit={handleCreate} />
      )}
      {editing && (
        <InvestmentModal
          initial={editing}
          onCancel={() => setEditing(null)}
          onSubmit={handleUpdate}
        />
      )}
    </div>
  );
}
