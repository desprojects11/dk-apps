import { useState, useEffect, type FormEvent } from 'react';
import { ArrowRight, Plus, X, ListChecks, Table2, LayoutGrid } from 'lucide-react';
import type { DecisionInput, FrameworkView } from '../types/decision';
import { DECISION_PRESETS, type DecisionPreset } from '../data/presets';

interface DecisionComposerProps {
  initialInput?: DecisionInput | null;
  isSubmitting: boolean;
  error: string | null;
  onSubmit: (input: DecisionInput) => void;
}

const FRAMEWORK_CHOICES: Array<{ id: FrameworkView; label: string; icon: typeof ListChecks }> = [
  { id: 'pros-cons', label: 'Pros & Cons', icon: ListChecks },
  { id: 'comparison', label: 'Comparison Table', icon: Table2 },
  { id: 'swot', label: 'SWOT Analysis', icon: LayoutGrid },
];

export function DecisionComposer({
  initialInput,
  isSubmitting,
  error,
  onSubmit,
}: DecisionComposerProps) {
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState<string[]>(['', '']);
  const [context, setContext] = useState('');
  const [preferredFramework, setPreferredFramework] = useState<FrameworkView>('pros-cons');

  useEffect(() => {
    if (initialInput) {
      setQuestion(initialInput.question);
      setOptions(initialInput.options.length >= 2 ? initialInput.options : [initialInput.options[0] || '', '']);
      setContext(initialInput.context);
      setPreferredFramework(initialInput.preferredFramework || 'pros-cons');
    }
  }, [initialInput]);

  const handleOptionChange = (index: number, value: string) => {
    setOptions((prev) => prev.map((opt, idx) => (idx === index ? value : opt)));
  };

  const handleAddOption = () => {
    if (options.length < 4) {
      setOptions((prev) => [...prev, '']);
    }
  };

  const handleRemoveOption = (index: number) => {
    if (options.length > 2) {
      setOptions((prev) => prev.filter((_, idx) => idx !== index));
    }
  };

  const handleApplyPreset = (preset: DecisionPreset) => {
    setQuestion(preset.input.question);
    setOptions(preset.input.options);
    setContext(preset.input.context);
    setPreferredFramework(preset.input.preferredFramework || 'pros-cons');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!question.trim() || isSubmitting) return;
    onSubmit({
      question: question.trim(),
      options: options.map((o) => o.trim()).filter(Boolean),
      context: context.trim(),
      preferredFramework,
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="space-y-2.5">
        <h1 className="font-display font-bold text-slate-900 tracking-tight leading-tight text-2xl sm:text-4xl [text-wrap:balance]">
          Break the deadlock on your next decision.
        </h1>
        <p className="text-slate-600 text-base max-w-2xl leading-relaxed">
          Describe the choice you are weighing. The Tiebreaker builds a structured pros and cons breakdown, a weighted comparison table, and a SWOT analysis side-by-side.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6"
      >
        <div className="space-y-2">
          <label htmlFor="decision-question" className="block text-sm font-semibold text-slate-900">
            What decision are you trying to make?
          </label>
          <textarea
            id="decision-question"
            rows={3}
            required
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="e.g. Should I accept the leadership offer at a smaller startup or stay on my current career track?"
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 transition-colors"
          />
        </div>

        <div className="border-t border-slate-100 pt-5 space-y-3">
          <div className="flex items-center justify-between gap-4">
            <div>
              <span className="block text-sm font-semibold text-slate-900">
                Options to compare
              </span>
              <span className="text-xs text-slate-500">
                Optional — leave blank and AI will identify the natural paths from your question.
              </span>
            </div>
            {options.length < 4 && (
              <button
                type="button"
                onClick={handleAddOption}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200/70 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add Option</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {options.map((opt, idx) => (
              <div key={idx} className="relative flex items-center">
                <input
                  type="text"
                  value={opt}
                  onChange={(e) => handleOptionChange(idx, e.target.value)}
                  placeholder={`Option ${idx + 1} (e.g. ${idx === 0 ? 'Take the new role' : 'Stay in current role'})`}
                  aria-label={`Option ${idx + 1}`}
                  className="w-full rounded-lg border border-slate-300 bg-white pl-3.5 pr-9 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 transition-colors"
                />
                {options.length > 2 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveOption(idx)}
                    aria-label={`Remove option ${idx + 1}`}
                    className="absolute right-2 p-1 text-slate-400 hover:text-slate-700 rounded"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-slate-100 pt-5 space-y-2">
          <label htmlFor="decision-context" className="block text-sm font-semibold text-slate-900">
            Priorities, constraints, or context
            <span className="ml-1.5 font-normal text-slate-500">(optional)</span>
          </label>
          <textarea
            id="decision-context"
            rows={2}
            value={context}
            onChange={(e) => setContext(e.target.value)}
            placeholder="e.g. Timeline is 6 months, cash flow stability matters most right now, low appetite for relocation."
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 transition-colors"
          />
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {error}
          </div>
        )}

        <div className="border-t border-slate-100 pt-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-slate-500">
              Start viewing with
            </span>
            <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {FRAMEWORK_CHOICES.map((fw) => {
                const Icon = fw.icon;
                const active = preferredFramework === fw.id;
                return (
                  <button
                    key={fw.id}
                    type="button"
                    onClick={() => setPreferredFramework(fw.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{fw.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={!question.trim() || isSubmitting}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:bg-slate-300 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            <span>{isSubmitting ? 'Analyzing...' : 'Analyze Decision'}</span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </form>

      <div className="space-y-3">
        <h2 className="text-xs font-semibold text-slate-500">
          Or load an example scenario
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {DECISION_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleApplyPreset(preset)}
              className="text-left bg-white border border-slate-200 hover:border-slate-300 rounded-xl p-4 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <div className="text-xs text-slate-500 mb-1">
                {preset.category}
                <span aria-hidden="true"> · </span>
                <span>{preset.input.options.length} options</span>
              </div>
              <div className="text-sm font-semibold text-slate-900">
                {preset.label}
              </div>
              <p className="mt-1 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                {preset.input.question}
              </p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
