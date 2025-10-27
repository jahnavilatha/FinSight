import { useState, useEffect } from 'react';
import { KPIMetric, Insight, Discrepancy } from '../types/pnl';
import { processAccountSnapData, calculateGrowthRate, findOutliers } from '../utils/dataProcessor';
import { callAgent } from '../utils/aiClient';
import pnlData from '../data/Dummy_EH Pnl Draft.json';
import { AlertTriangle, TrendingUp, TrendingDown, AlertCircle, CheckCircle, BarChart3, Activity } from 'lucide-react';
import MetricsOverview from './MetricsOverview';
import InsightsPanel from './InsightsPanel';
import DiscrepanciesPanel from './DiscrepanciesPanel';
import DetailedMetrics from './DetailedMetrics';

const Dashboard = () => {
  const [metrics, setMetrics] = useState<KPIMetric[]>([]);
  const [insights, setInsights] = useState<Insight[]>([]);
  const [discrepancies, setDiscrepancies] = useState<Discrepancy[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'insights' | 'discrepancies' | 'detailed'>('overview');
  const [loading, setLoading] = useState(true);
  const [aiInsights, setAiInsights] = useState<any | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  // simple local insight generator (uses existing utilities)
  const generateInsights = (metrics: KPIMetric[]): Insight[] => {
    const out: Insight[] = [];

    metrics.forEach((m) => {
      const growth = calculateGrowthRate(m.monthlyData);
      const outliers = findOutliers(m.monthlyData);

      if (outliers.length > 0) {
        out.push({
          // cast to any if your Insight type differs — keep fields minimal
          severity: 'high',
          metric: m.name,
          message: `${m.name}: ${outliers.length} outlier month(s) detected (indices: ${outliers.join(', ')})`
        } as any);
      }

      if (growth >= 20) {
        out.push({
          severity: 'critical',
          metric: m.name,
          message: `${m.name}: strong growth ${growth.toFixed(1)}%`
        } as any);
      } else if (growth >= 5) {
        out.push({
          severity: 'high',
          metric: m.name,
          message: `${m.name}: positive growth ${growth.toFixed(1)}%`
        } as any);
      } else if (growth <= -20) {
        out.push({
          severity: 'critical',
          metric: m.name,
          message: `${m.name}: sharp decline ${growth.toFixed(1)}%`
        } as any);
      } else if (growth <= -5) {
        out.push({
          severity: 'high',
          metric: m.name,
          message: `${m.name}: decline ${growth.toFixed(1)}%`
        } as any);
      } else {
        out.push({
          severity: 'low',
          metric: m.name,
          message: `${m.name}: stable (${growth.toFixed(1)}%)`
        } as any);
      }
    });

    return out;
  };

  // simple discrepancy detector: outliers and mismatch between quarterly totals and yearTotal
  const detectDiscrepancies = (metrics: KPIMetric[]): Discrepancy[] => {
    const discs: Discrepancy[] = [];

    metrics.forEach((m) => {
      const outliers = findOutliers(m.monthlyData);
      if (outliers.length > 0) {
        discs.push({
          severity: 'high',
          metric: m.name,
          issue: `Outliers in months: ${outliers.join(', ')}`
        } as any);
      }

      const sumQ = (m.q1Total || 0) + (m.q2Total || 0) + (m.q3Total || 0) + (m.q4Total || 0);
      const year = m.yearTotal || 0;
      const diff = Math.abs(sumQ - year);
      // tolerance: 0.5% of year or absolute 1
      const tol = Math.max(Math.abs(year) * 0.005, 1);
      if (diff > tol) {
        discs.push({
          severity: diff > tol * 5 ? 'critical' : 'high',
          metric: m.name,
          issue: `Quarter totals (${sumQ}) differ from yearTotal (${year}) by ${diff.toFixed(2)}`
        } as any);
      }
    });

    return discs;
  };

  useEffect(() => {
    try {
      const processedMetrics = processAccountSnapData(pnlData);
      setMetrics(processedMetrics);

      const generatedInsights = generateInsights(processedMetrics);
      setInsights(generatedInsights);

      const detectedDiscrepancies = detectDiscrepancies(processedMetrics);
      setDiscrepancies(detectedDiscrepancies);

      setLoading(false);
    } catch (error) {
      console.error('Error processing data:', error);
      setLoading(false);
    }
  }, []);

  // add/replace generateAgentInsights to ensure aiInsights contains parsed JSON
  const generateAgentInsights = async () => {
    setAiLoading(true);
    try {
      const payload = metrics.map((m) => ({
        name: m.name,
        monthlyTotals: m.monthlyData.map(md => md.total),
        q1Total: m.q1Total,
        q2Total: m.q2Total,
        q3Total: m.q3Total,
        q4Total: m.q4Total,
        yearTotal: m.yearTotal,
        growth: calculateGrowthRate(m.monthlyData),
        outliers: findOutliers(m.monthlyData),
      }));

      const resp = await callAgent(payload, 'Analyze KPIs and return JSON with keys: summary (array of short bullets) and review (one short paragraph), top_gainers, top_decliners, anomalies.');
      const insights = resp?.insights ?? resp;
      setAiInsights(insights);
    } catch (err) {
      console.error('Agent error', err);
      setAiInsights({ error: String(err) });
    } finally {
      setAiLoading(false);
    }
  };

  // render AI summary / review (handles multiple shapes)
  const renderAISummary = () => {
    if (!aiInsights) return null;

    // prefer structured fields, fallback to raw text
    const summary = aiInsights.summary ?? aiInsights.summaries ?? aiInsights.bullets ?? null;
    const review = aiInsights.review ?? aiInsights.overview ?? null;
    const raw = aiInsights.raw ?? aiInsights; // if server returned plain text or unstructured object

    return (
      <div className="mb-4 p-4 bg-white rounded border">
        <h3 className="text-lg font-semibold mb-2">AI Summary</h3>

        {summary ? (
          Array.isArray(summary) ? (
            <ul className="list-disc pl-5 text-sm">
              {summary.map((s: any, i: number) => <li key={i}>{String(s)}</li>)}
            </ul>
          ) : (
            <p className="text-sm">{String(summary)}</p>
          )
        ) : null}

        {review ? (
          <div className="mt-3">
            <h4 className="text-sm font-medium">Review</h4>
            <p className="text-sm text-slate-700">{String(review)}</p>
          </div>
        ) : null}

        {!summary && !review ? (
          <div className="mt-2 text-xs text-slate-500">Raw AI response:</div>
        ) : null}

        {!summary && !review ? (
          <pre className="mt-2 text-xs whitespace-pre-wrap text-slate-700">{typeof raw === 'string' ? raw : JSON.stringify(raw, null, 2)}</pre>
        ) : null}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-center">
          <Activity className="w-16 h-16 text-blue-600 animate-pulse mx-auto mb-4" />
          <p className="text-xl font-medium text-slate-700">Analyzing P&L Data...</p>
        </div>
      </div>
    );
  }

  const criticalInsights = insights.filter(i => i.severity === 'critical' || i.severity === 'high');
  const criticalDiscrepancies = discrepancies.filter(d => d.severity === 'critical' || d.severity === 'high');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">
            P&L Analysis Dashboard
          </h1>
          <p className="text-slate-600 text-lg">
            Elevance Health - AI-Powered Financial Insights
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-blue-100 rounded-lg p-3">
                <BarChart3 className="w-6 h-6 text-blue-600" />
              </div>
              <span className="text-3xl font-bold text-slate-900">{metrics.length}</span>
            </div>
            <h3 className="text-sm font-medium text-slate-600 mb-1">Total KPIs</h3>
            <p className="text-xs text-slate-500">Across all accounts</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className={`rounded-lg p-3 ${criticalInsights.length > 0 ? 'bg-amber-100' : 'bg-green-100'}`}>
                {criticalInsights.length > 0 ? (
                  <AlertCircle className="w-6 h-6 text-amber-600" />
                ) : (
                  <CheckCircle className="w-6 h-6 text-green-600" />
                )}
              </div>
              <span className="text-3xl font-bold text-slate-900">{insights.length}</span>
            </div>
            <h3 className="text-sm font-medium text-slate-600 mb-1">AI Insights</h3>
            <p className="text-xs text-slate-500">
              {criticalInsights.length > 0 ? `${criticalInsights.length} require attention` : 'All systems healthy'}
            </p>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className={`rounded-lg p-3 ${discrepancies.length > 0 ? 'bg-red-100' : 'bg-green-100'}`}>
                {discrepancies.length > 0 ? (
                  <AlertTriangle className="w-6 h-6 text-red-600" />
                ) : (
                  <CheckCircle className="w-6 h-6 text-green-600" />
                )}
              </div>
              <span className="text-3xl font-bold text-slate-900">{discrepancies.length}</span>
            </div>
            <h3 className="text-sm font-medium text-slate-600 mb-1">Discrepancies</h3>
            <p className="text-xs text-slate-500">
              {criticalDiscrepancies.length > 0 ? `${criticalDiscrepancies.length} critical issues` : 'No issues found'}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 mb-6">
          <div className="border-b border-slate-200">
            <nav className="flex space-x-8 px-6" aria-label="Tabs">
              <button
                onClick={() => setActiveTab('overview')}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === 'overview'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                }`}
              >
                Overview
              </button>
              <button
                onClick={() => setActiveTab('insights')}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === 'insights'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                }`}
              >
                AI Insights
                {criticalInsights.length > 0 && (
                  <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800">
                    {criticalInsights.length}
                  </span>
                )}
              </button>
              <button
                onClick={() => setActiveTab('discrepancies')}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === 'discrepancies'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                }`}
              >
                Discrepancies
                {discrepancies.length > 0 && (
                  <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                    {discrepancies.length}
                  </span>
                )}
              </button>
              <button
                onClick={() => setActiveTab('detailed')}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === 'detailed'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                }`}
              >
                Detailed Metrics
              </button>
            </nav>
          </div>

          <div className="p-6">
            {activeTab === 'overview' && <MetricsOverview metrics={metrics} />}
            {activeTab === 'insights' && <InsightsPanel insights={insights} />}
            {activeTab === 'discrepancies' && <DiscrepanciesPanel discrepancies={discrepancies} />}
            {activeTab === 'detailed' && <DetailedMetrics metrics={metrics} />}
          </div>
        </div>

        <div className="flex items-center mb-4">
          <button onClick={generateAgentInsights} className="px-3 py-1 bg-blue-600 text-white rounded">
            {aiLoading ? 'Analyzing...' : 'Run AI Agent'}
          </button>
        </div>

        {aiInsights && (
          <div className="bg-slate-50 p-4 rounded border">
            <h3 className="font-medium mb-2">AI Insights</h3>
            <pre className="text-xs whitespace-pre-wrap">{JSON.stringify(aiInsights, null, 2)}</pre>
          </div>
        )}

        {/* Insert summary near top of dashboard */}
        {renderAISummary()}
      </div>
    </div>
  );
};

export default Dashboard;
