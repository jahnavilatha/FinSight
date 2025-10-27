export interface AccountSnapRow {
  'Unnamed: 0': string;
  'Unnamed: 1': string;
  'Unnamed: 2': string;
  'Unnamed: 3': string;
  [key: string]: any;
}

export interface PnLData {
  'Account Snap': AccountSnapRow[];
  'Project Level': any[];
  'Resource Level': any[];
  'Direct Expense': any[];
  'COA': any[];
  'DE Dump': any[];
  'Account Mapping': any[];
}

export interface MonthlyData {
  month: string;
  nearshore: number;
  offshore: number;
  onshore: number;
  total: number;
}

export interface KPIMetric {
  name: string;
  monthlyData: MonthlyData[];
  q1Total: number;
  q2Total: number;
  q3Total: number;
  q4Total: number;
  yearTotal: number;
}

export interface Insight {
  id: string;
  type: 'warning' | 'info' | 'success' | 'error';
  category: string;
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  metrics?: any;
}

export interface Discrepancy {
  id: string;
  type: string;
  location: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  expectedValue?: number;
  actualValue?: number;
  variance?: number;
}
