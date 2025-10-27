import { useState } from 'react';
import { KPIMetric } from '../types/pnl';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface DetailedMetricsProps {
  metrics: KPIMetric[];
}

const DetailedMetrics = ({ metrics }: DetailedMetricsProps) => {
  const [expandedMetric, setExpandedMetric] = useState<string | null>(null);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  const toggleMetric = (metricName: string) => {
    setExpandedMetric(expandedMetric === metricName ? null : metricName);
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Detailed Metrics Breakdown</h2>
        <p className="text-slate-600">
          Monthly breakdown by location (Nearshore, Offshore, Onshore)
        </p>
      </div>

      <div className="space-y-3">
        {metrics.map((metric) => {
          const isExpanded = expandedMetric === metric.name;

          return (
            <div key={metric.name} className="bg-white border border-slate-200 rounded-lg overflow-hidden">
              <button
                onClick={() => toggleMetric(metric.name)}
                className="w-full px-6 py-4 flex items-center justify-between hover:bg-slate-50 transition-colors"
              >
                <div className="flex items-center space-x-4">
                  <h3 className="text-lg font-semibold text-slate-900">{metric.name}</h3>
                  <span className="text-sm text-slate-600">
                    Year Total: <span className="font-semibold">{formatCurrency(metric.yearTotal)}</span>
                  </span>
                </div>
                {isExpanded ? (
                  <ChevronUp className="w-5 h-5 text-slate-400" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-slate-400" />
                )}
              </button>

              {isExpanded && (
                <div className="px-6 pb-6">
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200">
                      <thead>
                        <tr className="bg-slate-50">
                          <th className="px-4 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                            Month
                          </th>
                          <th className="px-4 py-3 text-right text-xs font-medium text-slate-600 uppercase tracking-wider">
                            Nearshore
                          </th>
                          <th className="px-4 py-3 text-right text-xs font-medium text-slate-600 uppercase tracking-wider">
                            Offshore
                          </th>
                          <th className="px-4 py-3 text-right text-xs font-medium text-slate-600 uppercase tracking-wider">
                            Onshore
                          </th>
                          <th className="px-4 py-3 text-right text-xs font-medium text-slate-600 uppercase tracking-wider">
                            Total
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-slate-200">
                        {metric.monthlyData.map((month, idx) => (
                          <tr key={idx} className="hover:bg-slate-50 transition-colors">
                            <td className="px-4 py-3 text-sm font-medium text-slate-900">
                              {month.month}
                            </td>
                            <td className="px-4 py-3 text-sm text-slate-700 text-right">
                              {formatCurrency(month.nearshore)}
                            </td>
                            <td className="px-4 py-3 text-sm text-slate-700 text-right">
                              {formatCurrency(month.offshore)}
                            </td>
                            <td className="px-4 py-3 text-sm text-slate-700 text-right">
                              {formatCurrency(month.onshore)}
                            </td>
                            <td className="px-4 py-3 text-sm font-semibold text-slate-900 text-right">
                              {formatCurrency(month.total)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot className="bg-slate-100">
                        <tr className="font-semibold">
                          <td className="px-4 py-3 text-sm text-slate-900">
                            Q1 Total
                          </td>
                          <td colSpan={3} className="px-4 py-3 text-sm text-slate-700 text-right">

                          </td>
                          <td className="px-4 py-3 text-sm text-slate-900 text-right">
                            {formatCurrency(metric.q1Total)}
                          </td>
                        </tr>
                        <tr className="font-semibold">
                          <td className="px-4 py-3 text-sm text-slate-900">
                            Q2 Total
                          </td>
                          <td colSpan={3} className="px-4 py-3 text-sm text-slate-700 text-right">

                          </td>
                          <td className="px-4 py-3 text-sm text-slate-900 text-right">
                            {formatCurrency(metric.q2Total)}
                          </td>
                        </tr>
                        <tr className="font-semibold">
                          <td className="px-4 py-3 text-sm text-slate-900">
                            Q3 Total
                          </td>
                          <td colSpan={3} className="px-4 py-3 text-sm text-slate-700 text-right">

                          </td>
                          <td className="px-4 py-3 text-sm text-slate-900 text-right">
                            {formatCurrency(metric.q3Total)}
                          </td>
                        </tr>
                        <tr className="font-semibold">
                          <td className="px-4 py-3 text-sm text-slate-900">
                            Q4 Total
                          </td>
                          <td colSpan={3} className="px-4 py-3 text-sm text-slate-700 text-right">

                          </td>
                          <td className="px-4 py-3 text-sm text-slate-900 text-right">
                            {formatCurrency(metric.q4Total)}
                          </td>
                        </tr>
                        <tr className="font-bold bg-slate-200">
                          <td className="px-4 py-3 text-sm text-slate-900">
                            Year Total
                          </td>
                          <td colSpan={3} className="px-4 py-3 text-sm text-slate-700 text-right">

                          </td>
                          <td className="px-4 py-3 text-sm text-slate-900 text-right">
                            {formatCurrency(metric.yearTotal)}
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {metrics.length === 0 && (
        <div className="text-center py-12 bg-slate-50 rounded-lg">
          <p className="text-slate-500">No detailed metrics available</p>
        </div>
      )}
    </div>
  );
};

export default DetailedMetrics;
