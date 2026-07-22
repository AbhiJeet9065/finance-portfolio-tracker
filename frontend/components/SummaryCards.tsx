import { PortfolioSummary } from '@/lib/api';

function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(
    value,
  );
}

export function SummaryCards({ summary }: { summary: PortfolioSummary }) {
  const isProfit = summary.profit >= 0;

  const cards = [
    { label: 'Total Invested', value: formatCurrency(summary.totalInvested) },
    { label: 'Current Value', value: formatCurrency(summary.currentValue) },
    {
      label: 'Profit / Loss',
      value: formatCurrency(summary.profit),
      accent: isProfit ? 'text-emerald-600' : 'text-red-600',
    },
    {
      label: 'Profit %',
      value: `${summary.profitPercentage.toFixed(2)}%`,
      accent: isProfit ? 'text-emerald-600' : 'text-red-600',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <div key={card.label} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">{card.label}</p>
          <p className={`mt-1 text-xl font-semibold ${card.accent ?? 'text-slate-900'}`}>{card.value}</p>
        </div>
      ))}
    </div>
  );
}
