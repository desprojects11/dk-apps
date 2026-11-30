import { useState, type FormEvent } from 'react';
import { RefreshCw, ArrowUpRight } from 'lucide-react';
import type { TiebreakerVerdict } from '../types/decision';

interface TiebreakerBannerProps {
  title: string;
  category: string;
  summary: string;
  createdAt: string;
  optionsCount: number;
  tiebreaker: TiebreakerVerdict;
  isRefining: boolean;
  refineError: string | null;
  onRefine: (prompt: string) => void;
}

export function TiebreakerBanner({
  title,
  category,
  summary,
  createdAt,
  optionsCount,
  tiebreaker,
  isRefining,
  refineError,
  onRefine,
}: TiebreakerBannerProps) {
  const [refineText, setRefineText] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!refineText.trim() || isRefining) return;
    onRefine(refineText.trim());
    setRefineText('');
  };

  const formattedDate = new Date(createdAt).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="p-6 sm:p-7 space-y-5">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>{category}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{optionsCount} options</span>
            <span aria-hidden="true">·</span>
            <span>{formattedDate}</span>
          </div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 tracking-tight [text-wrap:balance]">
            {title}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-3xl">
            {summary}
          </p>
        </div>

        <div className="border-t border-slate-200 pt-5 space-y-4">
          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-blue-700">
              Tiebreaker Verdict · {tiebreaker.recommendedOptionName}
            </div>
            <p className="text-sm text-slate-900 leading-relaxed max-w-3xl">
              {tiebreaker.rationale}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
            <div className="border border-slate-200 rounded-lg p-4 bg-slate-50/60">
              <div className="text-xs font-semibold text-slate-700">
                What flips the decision
              </div>
              <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                {tiebreaker.decidingFactor}
              </p>
            </div>
            <div className="border border-slate-200 rounded-lg p-4 bg-slate-50/60">
              <div className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                <span>Recommended next step</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
              </div>
              <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                {tiebreaker.nextStep}
              </p>
            </div>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center gap-2.5"
      >
        <label htmlFor="refine-input" className="sr-only">
          Refine this decision analysis
        </label>
        <input
          id="refine-input"
          type="text"
          value={refineText}
          onChange={(e) => setRefineText(e.target.value)}
          disabled={isRefining}
          placeholder="Test a constraint or priority shift (e.g. &ldquo;Prioritize low stress over compensation&rdquo;)..."
          className="flex-1 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={!refineText.trim() || isRefining}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-slate-700 hover:text-slate-900 bg-white border border-slate-300 hover:bg-slate-100 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 ${isRefining ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          <span>{isRefining ? 'Refining...' : 'Refine Analysis'}</span>
        </button>
      </form>

      {refineError && (
        <div
          role="alert"
          className="px-6 py-2.5 bg-red-50 border-t border-red-200 text-xs text-red-800"
        >
          {refineError}
        </div>
      )}
    </section>
  );
}
