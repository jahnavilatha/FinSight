import { KPIMetric } from '../types/pnl';
import { TrendingUp, TrendingDown, DollarSign } from 'lucide-react';
import { calculateGrowthRate } from '../utils/dataProcessor';

interface MetricsOverviewProps {
  metrics: KPIMetric[];
}

const MetricsOverview = ({ metrics }: MetricsOverviewProps) => {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatPercentage = (value: number) => {
    return `${value >= 0 ? '+' : ''}${value.toFixed(1)}%`;
  };

  const getMetricCard = (metric: KPIMetric) => {
    const growthRate = calculateGrowthRate(metric.monthlyData);
    const isPositive = growthRate >= 0;
    const isRevenue = metric.name.toLowerCase().includes('income') || metric.name.toLowerCase().includes('revenue');
    const shouldHighlight = (isRevenue && isPositive) || (!isRevenue && !isPositive);

    return (
      <div key={metric.name} className="bg-slate-50 rounded-lg p-5 border border-slate-200 hover:border-blue-300 transition-all">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <h4 className="text-sm font-medium text-slate-600 mb-1">{metric.name}</h4>
            <p className="text-2xl font-bold text-slate-900">{formatCurrency(metric.yearTotal)}</p>
          </div>
          <div className={`p-2 rounded-lg ${shouldHighlight ? 'bg-green-100' : 'bg-amber-100'}`}>
            <DollarSign className={`w-5 h-5 ${shouldHighlight ? 'text-green-600' : 'text-amber-600'}`} />
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {isPositive ? (
            <TrendingUp className="w-4 h-4 text-green-600" />
          ) : (
            <TrendingDown className="w-4 h-4 text-red-600" />
          )}
          <span className={`text-sm font-medium ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
            {formatPercentage(growthRate)}
          </span>
          <span className="text-xs text-slate-500">vs. first month</span>
        </div>

        <div className="mt-4 pt-4 border-t border-slate-200">
          <div className="grid grid-cols-4 gap-2 text-center">
            <div>
              <p className="text-xs text-slate-500 mb-1">Q1</p>
              <p className="text-sm font-semibold text-slate-900">{formatCurrency(metric.q1Total)}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 mb-1">Q2</p>
              <p className="text-sm font-semibold text-slate-900">{formatCurrency(metric.q2Total)}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 mb-1">Q3</p>
              <p className="text-sm font-semibold text-slate-900">{formatCurrency(metric.q3Total)}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 mb-1">Q4</p>
              <p className="text-sm font-semibold text-slate-900">{formatCurrency(metric.q4Total)}</p>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Financial Metrics Overview</h2>
        <p className="text-slate-600">Key performance indicators for 2025</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {metrics.map(metric => getMetricCard(metric))}
      </div>

      {metrics.length === 0 && (
        <div className="text-center py-12">
          <p className="text-slate-500">No metrics available</p>
        </div>
      )}
    </div>
  );
};

export default MetricsOverview;
