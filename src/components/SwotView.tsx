import { useState, useEffect } from 'react';
import { ShieldCheck, AlertCircle, TrendingUp, AlertTriangle } from 'lucide-react';
import type { OptionSwot } from '../types/decision';

interface SwotViewProps {
  swotList: OptionSwot[];
  recommendedOptionId: string;
}

export function SwotView({ swotList, recommendedOptionId }: SwotViewProps) {
  const [selectedOptionId, setSelectedOptionId] = useState<string>(
    swotList[0]?.optionId || ''
  );

  useEffect(() => {
    if (!swotList.some((s) => s.optionId === selectedOptionId)) {
      setSelectedOptionId(swotList[0]?.optionId || '');
    }
  }, [swotList, selectedOptionId]);

  const activeSwot = swotList.find((s) => s.optionId === selectedOptionId) || swotList[0];

  if (!activeSwot) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
        No SWOT analysis available for this decision.
      </div>
    );
  }

  const quadrants = [
    {
      key: 'strengths',
      title: 'Strengths',
      subtitle: 'Internal · Helpful',
      items: activeSwot.strengths,
      icon: ShieldCheck,
      headerClass: 'text-emerald-800 bg-emerald-50/60',
      iconClass: 'text-emerald-700',
    },
    {
      key: 'weaknesses',
      title: 'Weaknesses',
      subtitle: 'Internal · Friction',
      items: activeSwot.weaknesses,
      icon: AlertCircle,
      headerClass: 'text-red-800 bg-red-50/60',
      iconClass: 'text-red-700',
    },
    {
      key: 'opportunities',
      title: 'Opportunities',
      subtitle: 'External · Upside',
      items: activeSwot.opportunities,
      icon: TrendingUp,
      headerClass: 'text-blue-800 bg-blue-50/60',
      iconClass: 'text-blue-700',
    },
    {
      key: 'threats',
      title: 'Threats',
      subtitle: 'External · Risk',
      items: activeSwot.threats,
      icon: AlertTriangle,
      headerClass: 'text-amber-800 bg-amber-50/60',
      iconClass: 'text-amber-700',
    },
  ] as const;

  return (
    <div className="space-y-4">
      {swotList.length > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {swotList.map((sw) => {
              const isSelected = sw.optionId === activeSwot.optionId;
              const isRecommended = sw.optionId === recommendedOptionId;
              return (
                <button
                  key={sw.optionId}
                  type="button"
                  onClick={() => setSelectedOptionId(sw.optionId)}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    isSelected
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>{sw.optionName}</span>
                  {isRecommended && (
                    <span className="ml-1.5 text-blue-700">· Recommended</span>
                  )}
                </button>
              );
            })}
          </div>
          <span className="text-xs text-slate-500">
            Showing 2×2 SWOT matrix for {activeSwot.optionName}
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {quadrants.map((q) => {
          const Icon = q.icon;
          return (
            <section
              key={q.key}
              className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col"
            >
              <div
                className={`px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-3 ${q.headerClass}`}
              >
                <div className="flex items-center gap-2">
                  <Icon className={`w-4 h-4 shrink-0 ${q.iconClass}`} aria-hidden="true" />
                  <h3 className="font-display font-semibold text-sm">
                    {q.title}
                  </h3>
                </div>
                <span className="text-xs opacity-80 whitespace-nowrap shrink-0">
                  {q.subtitle}
                </span>
              </div>

              <ul className="p-5 divide-y divide-slate-100 flex-1">
                {q.items.length === 0 ? (
                  <li className="text-xs text-slate-400">No entries recorded.</li>
                ) : (
                  q.items.map((item, idx) => (
                    <li
                      key={idx}
                      className="py-2.5 first:pt-0 last:pb-0 text-sm text-slate-700 leading-relaxed flex items-start gap-2.5"
                    >
                      <span className="font-mono text-xs text-slate-400 tabular-nums pt-0.5 shrink-0">
                        0{idx + 1}
                      </span>
                      <span>{item}</span>
                    </li>
                  ))
                )}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
