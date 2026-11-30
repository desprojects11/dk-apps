import { useState, type FormEvent } from 'react';
import { Check, Minus, Plus, X } from 'lucide-react';
import type { DecisionOption, ImpactLevel, OptionProsCons } from '../types/decision';

interface ProsConsViewProps {
  options: DecisionOption[];
  prosCons: OptionProsCons[];
  recommendedOptionId: string;
  onAddItem: (optionId: string, kind: 'pros' | 'cons', text: string, impact: ImpactLevel) => void;
  onRemoveItem: (optionId: string, kind: 'pros' | 'cons', itemId: string) => void;
}

const IMPACT_LABEL: Record<ImpactLevel, string> = {
  high: 'High impact',
  medium: 'Medium impact',
  low: 'Low impact',
};

const IMPACT_TEXT_CLASS: Record<ImpactLevel, string> = {
  high: 'text-slate-900 font-semibold',
  medium: 'text-slate-600 font-medium',
  low: 'text-slate-500',
};

export function ProsConsView({
  options,
  prosCons,
  recommendedOptionId,
  onAddItem,
  onRemoveItem,
}: ProsConsViewProps) {
  const [drafts, setDrafts] = useState<Record<string, { text: string; kind: 'pros' | 'cons'; impact: ImpactLevel }>>({});

  const getDraft = (optionId: string) =>
    drafts[optionId] || { text: '', kind: 'pros' as const, impact: 'medium' as const };

  const updateDraft = (
    optionId: string,
    patch: Partial<{ text: string; kind: 'pros' | 'cons'; impact: ImpactLevel }>
  ) => {
    setDrafts((prev) => ({
      ...prev,
      [optionId]: { ...getDraft(optionId), ...patch },
    }));
  };

  const handleSubmitDraft = (e: FormEvent, optionId: string) => {
    e.preventDefault();
    const draft = getDraft(optionId);
    if (!draft.text.trim()) return;
    onAddItem(optionId, draft.kind, draft.text.trim(), draft.impact);
    updateDraft(optionId, { text: '' });
  };

  const gridColsClass =
    prosCons.length === 1
      ? 'grid-cols-1'
      : prosCons.length === 3
      ? 'grid-cols-1 xl:grid-cols-3'
      : 'grid-cols-1 lg:grid-cols-2';

  return (
    <div className={`grid ${gridColsClass} gap-6 items-start`}>
      {prosCons.map((group) => {
        const optionMeta = options.find((o) => o.id === group.optionId);
        const isRecommended = group.optionId === recommendedOptionId;
        const draft = getDraft(group.optionId);

        return (
          <section
            key={group.optionId}
            className="bg-white border border-slate-200 rounded-xl flex flex-col"
          >
            <div className="px-6 py-5 border-b border-slate-200">
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="font-display font-semibold text-lg text-slate-900">
                  {group.optionName}
                </h3>
                <span className="text-xs text-slate-500 tabular-nums whitespace-nowrap shrink-0">
                  {isRecommended ? 'Recommended · ' : ''}
                  {group.pros.length} pros · {group.cons.length} cons
                </span>
              </div>
              {optionMeta?.summary && (
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                  {optionMeta.summary}
                </p>
              )}
            </div>

            <div className="divide-y divide-slate-200">
              {/* Pros Section */}
              <div className="px-6 py-5 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800">
                  <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" aria-hidden="true" />
                  <span>Pros</span>
                </div>
                {group.pros.length === 0 ? (
                  <p className="text-xs text-slate-400">No pros listed yet.</p>
                ) : (
                  <ul className="divide-y divide-slate-100">
                    {group.pros.map((item) => (
                      <li key={item.id} className="group py-2.5 first:pt-0 last:pb-0 flex items-start justify-between gap-3">
                        <div className="space-y-1 min-w-0">
                          <div className="text-sm text-slate-900 leading-snug">
                            {item.text}
                          </div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                            <span className={IMPACT_TEXT_CLASS[item.impact]}>
                              {IMPACT_LABEL[item.impact]}
                            </span>
                            {item.note && (
                              <>
                                <span className="text-slate-300" aria-hidden="true">·</span>
                                <span className="text-slate-500">{item.note}</span>
                              </>
                            )}
                            {item.isUserAdded && (
                              <>
                                <span className="text-slate-300" aria-hidden="true">·</span>
                                <span className="text-blue-700">Added by you</span>
                              </>
                            )}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(group.optionId, 'pros', item.id)}
                          aria-label={`Remove pro: ${item.text}`}
                          className="opacity-0 group-hover:opacity-100 focus:opacity-100 p-1 text-slate-400 hover:text-red-700 rounded transition-opacity shrink-0"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Cons Section */}
              <div className="px-6 py-5 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-red-800">
                  <Minus className="w-3.5 h-3.5 text-red-700 shrink-0" aria-hidden="true" />
                  <span>Cons</span>
                </div>
                {group.cons.length === 0 ? (
                  <p className="text-xs text-slate-400">No cons listed yet.</p>
                ) : (
                  <ul className="divide-y divide-slate-100">
                    {group.cons.map((item) => (
                      <li key={item.id} className="group py-2.5 first:pt-0 last:pb-0 flex items-start justify-between gap-3">
                        <div className="space-y-1 min-w-0">
                          <div className="text-sm text-slate-900 leading-snug">
                            {item.text}
                          </div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                            <span className={IMPACT_TEXT_CLASS[item.impact]}>
                              {IMPACT_LABEL[item.impact]}
                            </span>
                            {item.note && (
                              <>
                                <span className="text-slate-300" aria-hidden="true">·</span>
                                <span className="text-slate-500">{item.note}</span>
                              </>
                            )}
                            {item.isUserAdded && (
                              <>
                                <span className="text-slate-300" aria-hidden="true">·</span>
                                <span className="text-blue-700">Added by you</span>
                              </>
                            )}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(group.optionId, 'cons', item.id)}
                          aria-label={`Remove con: ${item.text}`}
                          className="opacity-0 group-hover:opacity-100 focus:opacity-100 p-1 text-slate-400 hover:text-red-700 rounded transition-opacity shrink-0"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Add custom pro or con */}
              <form
                onSubmit={(e) => handleSubmitDraft(e, group.optionId)}
                className="px-6 py-4 bg-slate-50/70 rounded-b-xl flex flex-wrap sm:flex-nowrap items-center gap-2"
              >
                <select
                  aria-label="Entry type"
                  value={draft.kind}
                  onChange={(e) =>
                    updateDraft(group.optionId, { kind: e.target.value as 'pros' | 'cons' })
                  }
                  className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none"
                >
                  <option value="pros">Pro</option>
                  <option value="cons">Con</option>
                </select>
                <select
                  aria-label="Impact level"
                  value={draft.impact}
                  onChange={(e) =>
                    updateDraft(group.optionId, { impact: e.target.value as ImpactLevel })
                  }
                  className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-blue-600 focus:outline-none"
                >
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
                <input
                  type="text"
                  value={draft.text}
                  onChange={(e) => updateDraft(group.optionId, { text: e.target.value })}
                  placeholder={`Add a factor for ${group.optionName}...`}
                  className="flex-1 min-w-[140px] rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!draft.text.trim()}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 disabled:opacity-50 rounded-md transition-colors whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Add</span>
                </button>
              </form>
            </div>
          </section>
        );
      })}
    </div>
  );
}
