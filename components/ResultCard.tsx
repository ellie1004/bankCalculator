import React from 'react';
import { CalculationResultItem } from '../types';
import { Minus, ArrowRight } from 'lucide-react';

interface ResultCardProps {
  item: CalculationResultItem;
}

export const ResultCard: React.FC<ResultCardProps> = ({ item }) => {
  const getBorderColor = () => {
    switch (item.type) {
      case 'base': return 'border-l-blue-500';
      case 'pharm': return 'border-l-emerald-500';
      case 'merged': return 'border-l-violet-500';
      case 'special': return 'border-l-amber-500';
      default: return 'border-l-slate-300';
    }
  };

  const getBadgeColor = () => {
    switch (item.type) {
        case 'base': return 'bg-blue-100 text-blue-700';
        case 'pharm': return 'bg-emerald-100 text-emerald-700';
        case 'merged': return 'bg-violet-100 text-violet-700';
        case 'special': return 'bg-amber-100 text-amber-800';
        default: return 'bg-slate-100 text-slate-700';
    }
  };

  return (
    <div className={`bg-white rounded-lg shadow-sm border border-slate-100 border-l-4 p-4 mb-3 ${getBorderColor()}`}>
      <div className="flex justify-between items-start mb-3">
        <span className={`text-xs font-bold px-2 py-1 rounded ${getBadgeColor()}`}>
          {item.title}
        </span>
        {item.note && <span className="text-xs text-slate-400 mt-1">{item.note}</span>}
      </div>

      <div className="space-y-1">
        <div className="flex justify-between text-sm text-slate-500">
          <span>청구금액</span>
          <span>{item.totalAmount.toLocaleString()}원</span>
        </div>
        <div className="flex justify-between text-sm text-rose-500 items-center">
          <div className="flex items-center gap-1">
            <Minus size={12} />
            <span>본인부담금(공제)</span>
          </div>
          <span>-{item.deductible.toLocaleString()}원</span>
        </div>
        <div className="border-t border-slate-100 my-2 pt-2 flex justify-between items-center font-bold text-slate-800 text-lg">
          <span className="text-sm font-normal text-slate-600">지급액</span>
          <span className="text-blue-600">{item.payout.toLocaleString()}원</span>
        </div>
      </div>
    </div>
  );
};