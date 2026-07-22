import { Investment } from '@/lib/api';

function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(
    value,
  );
}

interface Props {
  investments: Investment[];
  onEdit: (investment: Investment) => void;
  onDelete: (investment: Investment) => void;
}

export function InvestmentTable({ investments, onEdit, onDelete }: Props) {
  if (investments.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
        No investments yet. Add your first investment to get started.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
      <table className="min-w-full divide-y divide-slate-200 text-sm">
        <thead className="bg-slate-50">
          <tr>
            <th className="px-4 py-3 text-left font-medium text-slate-600">Name</th>
            <th className="px-4 py-3 text-left font-medium text-slate-600">Type</th>
            <th className="px-4 py-3 text-right font-medium text-slate-600">Invested</th>
            <th className="px-4 py-3 text-right font-medium text-slate-600">Current Value</th>
            <th className="px-4 py-3 text-right font-medium text-slate-600">P/L</th>
            <th className="px-4 py-3 text-left font-medium text-slate-600">Purchase Date</th>
            <th className="px-4 py-3 text-right font-medium text-slate-600">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {investments.map((inv) => {
            const pl = inv.currentValue - inv.investedAmount;
            return (
              <tr key={inv.id}>
                <td className="px-4 py-3 font-medium text-slate-900">{inv.investmentName}</td>
                <td className="px-4 py-3 text-slate-600">{inv.investmentType}</td>
                <td className="px-4 py-3 text-right text-slate-700">{formatCurrency(inv.investedAmount)}</td>
                <td className="px-4 py-3 text-right text-slate-700">{formatCurrency(inv.currentValue)}</td>
                <td className={`px-4 py-3 text-right font-medium ${pl >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                  {formatCurrency(pl)}
                </td>
                <td className="px-4 py-3 text-slate-600">{inv.purchaseDate?.slice(0, 10)}</td>
                <td className="px-4 py-3 text-right">
                  <button
                    onClick={() => onEdit(inv)}
                    className="mr-3 font-medium text-slate-700 hover:underline"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => onDelete(inv)}
                    className="font-medium text-red-600 hover:underline"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
