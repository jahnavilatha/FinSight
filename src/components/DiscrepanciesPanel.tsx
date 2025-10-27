import React from 'react';
import { Discrepancy } from '../types/pnl';

interface Props {
  discrepancies: Discrepancy[];
}

const levelClass = (sev?: string) => {
  if (sev === 'critical') return 'border-red-300 bg-red-50';
  if (sev === 'high') return 'border-amber-300 bg-amber-50';
  return 'border-slate-200 bg-white';
};

const DiscrepanciesPanel = ({ discrepancies }: Props) => {
  if (!discrepancies || discrepancies.length === 0) {
    return <div className="text-sm text-slate-500">No discrepancies detected.</div>;
  }

  return (
    <div className="space-y-3">
      {discrepancies.map((d, i) => (
        <div key={i} className={`p-3 border rounded-md ${levelClass(d.severity)}`}>
          <div className="flex justify-between items-start">
            <div>
              <div className="text-sm font-medium text-slate-800">{d.metric ?? 'Unknown metric'}</div>
              <div className="text-xs text-slate-600 mt-1">{d.issue ?? d.message ?? ''}</div>
            </div>
            <div className="text-xs text-slate-500">{d.reference ?? ''}</div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default DiscrepanciesPanel;
