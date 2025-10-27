import React from 'react';
import { Insight } from '../types/pnl';

interface Props {
  insights: Insight[];
}

const severityClass = (sev?: string) => {
  switch (sev) {
    case 'critical': return 'bg-red-100 text-red-800';
    case 'high': return 'bg-amber-100 text-amber-800';
    case 'low': return 'bg-green-100 text-green-800';
    default: return 'bg-slate-100 text-slate-700';
  }
};

const InsightsPanel = ({ insights }: Props) => {
  if (!insights || insights.length === 0) {
    return <div className="text-sm text-slate-500">No insights available.</div>;
  }

  return (
    <div className="space-y-3">
      {insights.map((ins, idx) => (
        <div key={idx} className="p-3 border rounded-md bg-white shadow-sm">
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-3">
              <div className={`px-2 py-1 rounded-full text-xs font-semibold ${severityClass(ins.severity)}`}>
                {ins.severity ?? 'info'}
              </div>
              <div>
                <div className="text-sm font-medium text-slate-800">{ins.metric ?? 'Unknown metric'}</div>
                <div className="text-xs text-slate-500">{ins.message ?? ''}</div>
              </div>
            </div>
            <div className="text-xs text-slate-400">{ins.note ?? ''}</div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default InsightsPanel;
