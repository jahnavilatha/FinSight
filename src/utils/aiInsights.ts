import { KPIMetric, Insight, Discrepancy } from '../types/pnl';
import { calculateGrowthRate, calculateAverage, findOutliers, calculateVariance } from './dataProcessor';

export const generateInsights = (metrics: KPIMetric[]): Insight[] => {
  const insights: Insight[] = [];
  let insightId = 1;

  metrics.forEach(metric => {
    const growthRate = calculateGrowthRate(metric.monthlyData);
    const average = calculateAverage(metric.monthlyData);
    const outliers = findOutliers(metric.monthlyData);

    if (metric.name === 'Income') {
      if (growthRate > 20) {
        insights.push({
          id: `insight-${insightId++}`,
          type: 'success',
          category: 'Revenue Growth',
          title: 'Strong Income Growth Detected',
          description: `${metric.name} shows exceptional growth of ${growthRate.toFixed(1)}% over the period. This indicates strong business performance.`,
          severity: 'low',
          metrics: { growthRate, average }
        });
      } else if (growthRate < -10) {
        insights.push({
          id: `insight-${insightId++}`,
          type: 'error',
          category: 'Revenue Concern',
          title: 'Declining Income Trend',
          description: `${metric.name} has decreased by ${Math.abs(growthRate).toFixed(1)}% over the period. Immediate attention required.`,
          severity: 'critical',
          metrics: { growthRate, average }
        });
      }

      const negativeMonths = metric.monthlyData.filter(m => m.total < 0);
      if (negativeMonths.length > 0) {
        insights.push({
          id: `insight-${insightId++}`,
          type: 'warning',
          category: 'Revenue Analysis',
          title: 'Negative Income Detected',
          description: `Found ${negativeMonths.length} month(s) with negative income values. This may indicate refunds, adjustments, or data entry issues.`,
          severity: 'high',
          metrics: { months: negativeMonths.map(m => m.month) }
        });
      }
    }

    if (metric.name.toLowerCase().includes('expense') || metric.name.toLowerCase().includes('cost')) {
      if (growthRate > 30) {
        insights.push({
          id: `insight-${insightId++}`,
          type: 'warning',
          category: 'Cost Management',
          title: 'Rapid Expense Growth',
          description: `${metric.name} has increased by ${growthRate.toFixed(1)}%. Review cost optimization opportunities.`,
          severity: 'high',
          metrics: { growthRate, average }
        });
      }
    }

    if (metric.name.toLowerCase().includes('margin') || metric.name.toLowerCase().includes('ebitda')) {
      if (average < 0) {
        insights.push({
          id: `insight-${insightId++}`,
          type: 'error',
          category: 'Profitability',
          title: 'Negative Margin Detected',
          description: `${metric.name} shows an average of ${average.toFixed(2)}. The account is operating at a loss.`,
          severity: 'critical',
          metrics: { average }
        });
      } else if (average > 0 && average < 10) {
        insights.push({
          id: `insight-${insightId++}`,
          type: 'warning',
          category: 'Profitability',
          title: 'Low Margin Warning',
          description: `${metric.name} averages ${average.toFixed(2)}%. Consider strategies to improve profitability.`,
          severity: 'medium',
          metrics: { average }
        });
      } else if (average >= 20) {
        insights.push({
          id: `insight-${insightId++}`,
          type: 'success',
          category: 'Profitability',
          title: 'Healthy Margin Performance',
          description: `${metric.name} maintains a strong average of ${average.toFixed(2)}%. Excellent financial health.`,
          severity: 'low',
          metrics: { average }
        });
      }
    }

    if (outliers.length > 0) {
      const outlierMonths = outliers.map(idx => metric.monthlyData[idx].month);
      insights.push({
        id: `insight-${insightId++}`,
        type: 'info',
        category: 'Data Analysis',
        title: 'Unusual Values Detected',
        description: `${metric.name} shows unusual values in ${outlierMonths.join(', ')}. These outliers may require investigation.`,
        severity: 'medium',
        metrics: { outliers: outlierMonths }
      });
    }

    const quarterlyTotals = [metric.q1Total, metric.q2Total, metric.q3Total, metric.q4Total];
    const quarterlyVariance = Math.max(...quarterlyTotals) - Math.min(...quarterlyTotals);
    const avgQuarterly = quarterlyTotals.reduce((a, b) => a + b, 0) / 4;

    if (avgQuarterly !== 0 && (quarterlyVariance / Math.abs(avgQuarterly)) > 0.5) {
      insights.push({
        id: `insight-${insightId++}`,
        type: 'info',
        category: 'Seasonality',
        title: 'High Quarterly Variation',
        description: `${metric.name} shows significant variation across quarters. This may indicate seasonal patterns or business cycles.`,
        severity: 'low',
        metrics: { quarterlyTotals }
      });
    }
  });

  const incomeMetric = metrics.find(m => m.name === 'Income');
  const expenseMetrics = metrics.filter(m =>
    m.name.toLowerCase().includes('expense') ||
    m.name.toLowerCase().includes('cost')
  );

  if (incomeMetric && expenseMetrics.length > 0) {
    const totalExpenses = expenseMetrics.reduce((sum, m) => sum + m.yearTotal, 0);
    const profitMargin = ((incomeMetric.yearTotal - totalExpenses) / incomeMetric.yearTotal) * 100;

    if (profitMargin < 5) {
      insights.push({
        id: `insight-${insightId++}`,
        type: 'error',
        category: 'Overall Performance',
        title: 'Low Profit Margin',
        description: `Overall profit margin is ${profitMargin.toFixed(1)}%. Consider cost reduction or revenue enhancement strategies.`,
        severity: 'critical',
        metrics: { profitMargin, totalIncome: incomeMetric.yearTotal, totalExpenses }
      });
    }
  }

  return insights.sort((a, b) => {
    const severityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
    return severityOrder[b.severity] - severityOrder[a.severity];
  });
};

export const detectDiscrepancies = (metrics: KPIMetric[]): Discrepancy[] => {
  const discrepancies: Discrepancy[] = [];
  let discrepancyId = 1;

  metrics.forEach(metric => {
    metric.monthlyData.forEach((monthData, idx) => {
      const calculatedTotal = monthData.nearshore + monthData.offshore + monthData.onshore;
      const variance = Math.abs(calculatedTotal - monthData.total);

      if (variance > 0.01) {
        discrepancies.push({
          id: `disc-${discrepancyId++}`,
          type: 'Calculation Mismatch',
          location: `${metric.name} - ${monthData.month}`,
          description: `Sum of location values (${calculatedTotal.toFixed(2)}) does not match reported total (${monthData.total.toFixed(2)})`,
          severity: variance > 1000 ? 'high' : variance > 100 ? 'medium' : 'low',
          expectedValue: calculatedTotal,
          actualValue: monthData.total,
          variance: variance
        });
      }

      if (idx > 0) {
        const prevMonth = metric.monthlyData[idx - 1];
        const monthOverMonthChange = Math.abs(((monthData.total - prevMonth.total) / Math.abs(prevMonth.total)) * 100);

        if (monthOverMonthChange > 200 && Math.abs(monthData.total) > 1000) {
          discrepancies.push({
            id: `disc-${discrepancyId++}`,
            type: 'Unusual Change',
            location: `${metric.name} - ${monthData.month}`,
            description: `Extreme month-over-month change of ${monthOverMonthChange.toFixed(1)}% from ${prevMonth.month}`,
            severity: 'high',
            expectedValue: prevMonth.total,
            actualValue: monthData.total,
            variance: monthOverMonthChange
          });
        }
      }
    });

    const calculatedYearTotal = metric.monthlyData.reduce((sum, m) => sum + m.total, 0);
    const yearVariance = Math.abs(calculatedYearTotal - metric.yearTotal);

    if (yearVariance > 0.01) {
      discrepancies.push({
        id: `disc-${discrepancyId++}`,
        type: 'Annual Total Mismatch',
        location: `${metric.name} - Year Total`,
        description: `Sum of monthly totals (${calculatedYearTotal.toFixed(2)}) does not match reported year total (${metric.yearTotal.toFixed(2)})`,
        severity: yearVariance > 10000 ? 'critical' : yearVariance > 1000 ? 'high' : 'medium',
        expectedValue: calculatedYearTotal,
        actualValue: metric.yearTotal,
        variance: yearVariance
      });
    }

    const calculatedQ1 = metric.monthlyData.slice(0, 3).reduce((sum, m) => sum + m.total, 0);
    if (Math.abs(calculatedQ1 - metric.q1Total) > 0.01) {
      discrepancies.push({
        id: `disc-${discrepancyId++}`,
        type: 'Quarterly Total Mismatch',
        location: `${metric.name} - Q1 Total`,
        description: `Q1 calculation mismatch detected`,
        severity: 'medium',
        expectedValue: calculatedQ1,
        actualValue: metric.q1Total,
        variance: Math.abs(calculatedQ1 - metric.q1Total)
      });
    }
  });

  return discrepancies.sort((a, b) => {
    const severityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
    return severityOrder[b.severity] - severityOrder[a.severity];
  });
};
