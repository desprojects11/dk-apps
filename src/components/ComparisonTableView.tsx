import { Minus, Plus, RotateCcw } from 'lucide-react';
import type { ComparisonCriterion, DecisionOption } from '../types/decision';

interface ComparisonTableViewProps {
  options: DecisionOption[];
  criteria: ComparisonCriterion[];
  onWeightChange: (criterionId: string, nextWeight: number) => void;
  onResetWeights?: () => void;
  hasCustomWeights: boolean;
}

export function ComparisonTableView({
  options,
  criteria,
  onWeightChange,
  onResetWeights,
  hasCustomWeights,
}: ComparisonTableViewProps) {
  const totalWeight = criteria.reduce((sum, c) => sum + c.weight, 0);

  const weightedTotals = options.map((opt) => {
    if (totalWeight === 0) {
      return { optionId: opt.id, percentage: 0 };
    }
    const weightedSum = criteria.reduce((sum, crit) => {
      const cell = crit.scores.find((s) => s.optionId === opt.id);
      const score = cell ? cell.score : 0;
      return sum + (score / 10) * crit.weight;
    }, 0);
    return {
      optionId: opt.id,
      percentage: Math.round((weightedSum / totalWeight) * 100),
    };
  });

  const maxScore = Math.max(...weightedTotals.map((t) => t.percentage), 0);
  const leaders = weightedTotals.filter((t) => t.percentage === maxScore);
  const isTie = leaders.length > 1;

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-display font-semibold text-base text-slate-900">
            Weighted Comparison Matrix
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Adjust criterion weights from 1 to 5 to test how changing your priorities shifts the tiebreaker.
          </p>
        </div>
        {hasCustomWeights && onResetWeights && (
          <button
            type="button"
            onClick={onResetWeights}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200/70 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset Weights</span>
          </button>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[700px]">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
              <th scope="col" className="py-3.5 px-6 w-[28%]">
                Criterion
              </th>
              <th scope="col" className="py-3.5 px-4 w-[132px]">
                Weight (1–5)
              </th>
              {options.map((opt) => {
                const total = weightedTotals.find((t) => t.optionId === opt.id)?.percentage ?? 0;
                const isLeader = total === maxScore && maxScore > 0;
                return (
                  <th key={opt.id} scope="col" className="py-3.5 px-5 align-top">
                    <div className="font-display font-semibold text-sm text-slate-900">
                      {opt.name}
                    </div>
                    <div className="mt-1 flex items-center gap-2 text-xs font-normal">
                      <span className="font-mono tabular-nums font-semibold text-slate-900">
                        {total}%
                      </span>
                      {isLeader && (
                        <span className="text-blue-700 font-medium">
                          {isTie ? 'Tied lead' : 'Leading'}
                        </span>
                      )}
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200">
            {criteria.map((crit) => (
              <tr key={crit.id} className="hover:bg-slate-50/60 transition-colors">
                <td className="py-4 px-6 align-top">
                  <div className="text-sm font-semibold text-slate-900">
                    {crit.name}
                  </div>
                  <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                    {crit.description}
                  </p>
                </td>
                <td className="py-4 px-4 align-top">
                  <div className="inline-flex items-center border border-slate-200 rounded-lg bg-white">
                    <button
                      type="button"
                      onClick={() => onWeightChange(crit.id, Math.max(1, crit.weight - 1))}
                      disabled={crit.weight <= 1}
                      aria-label={`Decrease weight for ${crit.name}`}
                      className="p-1.5 text-slate-500 hover:text-slate-900 disabled:opacity-35 transition-colors"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span
                      className="w-7 text-center font-mono text-xs font-semibold text-slate-900 tabular-nums"
                      aria-label={`Weight ${crit.weight} out of 5`}
                    >
                      {crit.weight}
                    </span>
                    <button
                      type="button"
                      onClick={() => onWeightChange(crit.id, Math.min(5, crit.weight + 1))}
                      disabled={crit.weight >= 5}
                      aria-label={`Increase weight for ${crit.name}`}
                      className="p-1.5 text-slate-500 hover:text-slate-900 disabled:opacity-35 transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
                {options.map((opt) => {
                  const cell = crit.scores.find((s) => s.optionId === opt.id);
                  const score = cell?.score ?? 0;
                  const barColor =
                    score >= 8
                      ? 'bg-emerald-600'
                      : score >= 5
                      ? 'bg-blue-600'
                      : 'bg-slate-400';

                  return (
                    <td key={opt.id} className="py-4 px-5 align-top">
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                          {score}/10
                        </span>
                        <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden max-w-[100px]">
                          <div
                            className={`h-full ${barColor} rounded-full transition-all`}
                            style={{ width: `${score * 10}%` }}
                          />
                        </div>
                      </div>
                      {cell?.assessment && (
                        <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                          {cell.assessment}
                        </p>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>

          <tfoot>
            <tr className="border-t border-slate-200 bg-slate-50/70">
              <td className="py-4 px-6 text-xs font-semibold text-slate-700">
                Weighted Fit Score
              </td>
              <td className="py-4 px-4 font-mono text-xs text-slate-500 tabular-nums">
                Sum: {totalWeight}
              </td>
              {options.map((opt) => {
                const total = weightedTotals.find((t) => t.optionId === opt.id)?.percentage ?? 0;
                const isLeader = total === maxScore && maxScore > 0;
                return (
                  <td key={opt.id} className="py-4 px-5">
                    <div className="flex items-baseline gap-2">
                      <span className="font-mono text-base font-semibold text-slate-900 tabular-nums">
                        {total}%
                      </span>
                      <span className={`text-xs ${isLeader ? 'text-blue-700 font-semibold' : 'text-slate-500'}`}>
                        {isLeader ? (isTie ? 'Tied winner' : 'Highest weighted fit') : 'Weighted total'}
                      </span>
                    </div>
                  </td>
                );
              })}
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
