import { PnLData, KPIMetric, MonthlyData } from '../types/pnl';

export const processAccountSnapData = (data: PnLData): KPIMetric[] => {
  const accountSnap = data['Account Snap'];
  if (!accountSnap || accountSnap.length < 4) return [];

  const headerRow = accountSnap[2];
  const metrics: KPIMetric[] = [];

  for (let i = 3; i < accountSnap.length; i++) {
    const row = accountSnap[i];
    const kpiName = row['Unnamed: 3'];

    if (!kpiName || kpiName === '') continue;

    const monthlyData: MonthlyData[] = [];
    const months = ['January', 'February', 'March', 'April', 'May', 'June',
                    'July', 'August', 'September', 'October', 'November', 'December'];

    const keys = Object.keys(row);
    let monthIndex = 0;

    for (let j = 4; j < keys.length; j += 4) {
      if (monthIndex >= months.length) break;

      const nearshoreKey = keys[j];
      const offshoreKey = keys[j + 1];
      const onshoreKey = keys[j + 2];
      const totalKey = keys[j + 3];

      const nearshore = parseFloat(row[nearshoreKey]) || 0;
      const offshore = parseFloat(row[offshoreKey]) || 0;
      const onshore = parseFloat(row[onshoreKey]) || 0;
      const total = parseFloat(row[totalKey]) || 0;

      monthlyData.push({
        month: months[monthIndex],
        nearshore,
        offshore,
        onshore,
        total
      });

      monthIndex++;
    }

    const q1Total = monthlyData.slice(0, 3).reduce((sum, m) => sum + m.total, 0);
    const q2Total = monthlyData.slice(3, 6).reduce((sum, m) => sum + m.total, 0);
    const q3Total = monthlyData.slice(6, 9).reduce((sum, m) => sum + m.total, 0);
    const q4Total = monthlyData.slice(9, 12).reduce((sum, m) => sum + m.total, 0);
    const yearTotal = q1Total + q2Total + q3Total + q4Total;

    metrics.push({
      name: kpiName,
      monthlyData,
      q1Total,
      q2Total,
      q3Total,
      q4Total,
      yearTotal
    });
  }

  return metrics;
};

export const calculateGrowthRate = (data: MonthlyData[]): number => {
  if (data.length < 2) return 0;
  const firstMonth = data[0].total;
  const lastMonth = data[data.length - 1].total;
  if (firstMonth === 0) return 0;
  return ((lastMonth - firstMonth) / Math.abs(firstMonth)) * 100;
};

export const calculateAverage = (data: MonthlyData[]): number => {
  if (data.length === 0) return 0;
  const sum = data.reduce((acc, m) => acc + m.total, 0);
  return sum / data.length;
};

export const findOutliers = (data: MonthlyData[]): number[] => {
  if (data.length < 3) return [];

  const values = data.map(m => m.total);
  const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
  const squaredDiffs = values.map(val => Math.pow(val - mean, 2));
  const variance = squaredDiffs.reduce((sum, val) => sum + val, 0) / values.length;
  const stdDev = Math.sqrt(variance);

  const outlierIndices: number[] = [];
  values.forEach((val, idx) => {
    if (Math.abs(val - mean) > 2 * stdDev) {
      outlierIndices.push(idx);
    }
  });

  return outlierIndices;
};

export const calculateVariance = (expected: number, actual: number): number => {
  if (expected === 0) return 0;
  return ((actual - expected) / Math.abs(expected)) * 100;
};
