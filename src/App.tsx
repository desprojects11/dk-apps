import { useState, useEffect } from 'react';
import {
  Check,
  Copy,
  LayoutGrid,
  ListChecks,
  Menu,
  PencilLine,
  Table2,
} from 'lucide-react';
import type {
  DecisionAnalysis,
  DecisionInput,
  FrameworkView,
  ImpactLevel,
} from './types/decision';
import { analysisToMarkdown, type DecisionPreset } from './data/presets';
import { DecisionSidebar } from './components/DecisionSidebar';
import { DecisionComposer } from './components/DecisionComposer';
import { TiebreakerBanner } from './components/TiebreakerBanner';
import { ProsConsView } from './components/ProsConsView';
import { ComparisonTableView } from './components/ComparisonTableView';
import { SwotView } from './components/SwotView';
import { AnalysisSkeleton } from './components/AnalysisSkeleton';

const STORAGE_KEY = 'the_tiebreaker_history_v1';

const FRAMEWORK_TABS: Array<{ id: FrameworkView; label: string; icon: typeof ListChecks }> = [
  { id: 'pros-cons', label: 'Pros & Cons', icon: ListChecks },
  { id: 'comparison', label: 'Comparison Table', icon: Table2 },
  { id: 'swot', label: 'SWOT Analysis', icon: LayoutGrid },
];

export default function App() {
  const [history, setHistory] = useState<DecisionAnalysis[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [activeId, setActiveId] = useState<string | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return null;
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) && parsed.length > 0 ? parsed[0].id : null;
    } catch {
      return null;
    }
  });

  const [activeFramework, setActiveFramework] = useState<FrameworkView>('pros-cons');
  const [composerInitialInput, setComposerInitialInput] = useState<DecisionInput | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isRefining, setIsRefining] = useState(false);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);
  const [refineError, setRefineError] = useState<string | null>(null);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [originalWeightsByDecision, setOriginalWeightsByDecision] = useState<
    Record<string, Record<string, number>>
  >({});

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage quota errors
    }
  }, [history]);

  const activeAnalysis = history.find((item) => item.id === activeId) || null;

  const recordOriginalWeights = (analysis: DecisionAnalysis) => {
    const map: Record<string, number> = {};
    for (const c of analysis.comparison.criteria) {
      map[c.id] = c.weight;
    }
    setOriginalWeightsByDecision((prev) => ({
      ...prev,
      [analysis.id]: map,
    }));
  };

  const handleAnalyzeDecision = async (input: DecisionInput) => {
    setIsAnalyzing(true);
    setAnalyzeError(null);
    setRefineError(null);

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not analyze this decision.');
      }

      const analysis = data as DecisionAnalysis;
      recordOriginalWeights(analysis);
      setHistory((prev) => [analysis, ...prev]);
      setActiveId(analysis.id);
      setActiveFramework(input.preferredFramework || 'pros-cons');
    } catch (err) {
      setAnalyzeError(err instanceof Error ? err.message : 'Failed to analyze decision.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleRefineDecision = async (refinementPrompt: string) => {
    if (!activeAnalysis) return;
    setIsRefining(true);
    setRefineError(null);

    try {
      const res = await fetch('/api/refine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentAnalysis: activeAnalysis,
          refinementPrompt,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not refine this analysis.');
      }

      const refined = data as DecisionAnalysis;
      recordOriginalWeights(refined);
      setHistory((prev) => [refined, ...prev.filter((item) => item.id !== activeAnalysis.id)]);
      setActiveId(refined.id);
    } catch (err) {
      setRefineError(err instanceof Error ? err.message : 'Failed to refine analysis.');
    } finally {
      setIsRefining(false);
    }
  };

  const handleNewDecision = () => {
    setActiveId(null);
    setComposerInitialInput(null);
    setAnalyzeError(null);
    setRefineError(null);
  };

  const handleEditCurrentInput = () => {
    if (!activeAnalysis) return;
    setComposerInitialInput({
      ...activeAnalysis.input,
      preferredFramework: activeFramework,
    });
    setActiveId(null);
    setAnalyzeError(null);
    setRefineError(null);
  };

  const handleSelectPreset = (preset: DecisionPreset) => {
    setComposerInitialInput(preset.input);
    setActiveId(null);
    setAnalyzeError(null);
    setRefineError(null);
  };

  const handleDeleteDecision = (id: string) => {
    setHistory((prev) => {
      const remaining = prev.filter((item) => item.id !== id);
      if (activeId === id) {
        setActiveId(remaining[0]?.id || null);
      }
      return remaining;
    });
  };

  const handleAddProCon = (
    optionId: string,
    kind: 'pros' | 'cons',
    text: string,
    impact: ImpactLevel
  ) => {
    if (!activeAnalysis) return;
    const newItem = {
      id: `user_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      text,
      impact,
      isUserAdded: true,
    };

    setHistory((prev) =>
      prev.map((item) => {
        if (item.id !== activeAnalysis.id) return item;
        return {
          ...item,
          prosCons: item.prosCons.map((pc) =>
            pc.optionId === optionId
              ? { ...pc, [kind]: [...pc[kind], newItem] }
              : pc
          ),
        };
      })
    );
  };

  const handleRemoveProCon = (optionId: string, kind: 'pros' | 'cons', itemId: string) => {
    if (!activeAnalysis) return;
    setHistory((prev) =>
      prev.map((item) => {
        if (item.id !== activeAnalysis.id) return item;
        return {
          ...item,
          prosCons: item.prosCons.map((pc) =>
            pc.optionId === optionId
              ? { ...pc, [kind]: pc[kind].filter((entry) => entry.id !== itemId) }
              : pc
          ),
        };
      })
    );
  };

  const handleWeightChange = (criterionId: string, nextWeight: number) => {
    if (!activeAnalysis) return;
    setHistory((prev) =>
      prev.map((item) => {
        if (item.id !== activeAnalysis.id) return item;
        return {
          ...item,
          comparison: {
            criteria: item.comparison.criteria.map((c) =>
              c.id === criterionId ? { ...c, weight: nextWeight } : c
            ),
          },
        };
      })
    );
  };

  const handleResetWeights = () => {
    if (!activeAnalysis) return;
    const originals = originalWeightsByDecision[activeAnalysis.id];
    if (!originals) return;
    setHistory((prev) =>
      prev.map((item) => {
        if (item.id !== activeAnalysis.id) return item;
        return {
          ...item,
          comparison: {
            criteria: item.comparison.criteria.map((c) => ({
              ...c,
              weight: originals[c.id] ?? c.weight,
            })),
          },
        };
      })
    );
  };

  const hasCustomWeights = (() => {
    if (!activeAnalysis) return false;
    const originals = originalWeightsByDecision[activeAnalysis.id];
    if (!originals) return false;
    return activeAnalysis.comparison.criteria.some(
      (c) => originals[c.id] !== undefined && originals[c.id] !== c.weight
    );
  })();

  const handleCopyMarkdown = async () => {
    if (!activeAnalysis) return;
    try {
      await navigator.clipboard.writeText(analysisToMarkdown(activeAnalysis));
      setCopiedId(activeAnalysis.id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Clipboard write unavailable
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      <DecisionSidebar
        history={history}
        activeId={activeId}
        isOpenMobile={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        onNewDecision={handleNewDecision}
        onSelectDecision={(id) => {
          setActiveId(id);
          setAnalyzeError(null);
          setRefineError(null);
        }}
        onDeleteDecision={handleDeleteDecision}
        onSelectPreset={handleSelectPreset}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-14 bg-white border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setIsMobileSidebarOpen(true)}
              aria-label="Open decision history"
              className="lg:hidden p-1.5 -ml-1.5 text-slate-600 hover:text-slate-900 rounded-md"
            >
              <Menu className="w-5 h-5" />
            </button>
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm min-w-0">
              <button
                type="button"
                onClick={handleNewDecision}
                className="text-slate-500 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
              >
                Decisions
              </button>
              <span className="text-slate-300 shrink-0" aria-hidden="true">
                /
              </span>
              <span className="font-medium text-slate-900 truncate">
                {isAnalyzing
                  ? 'Analyzing Decision...'
                  : activeAnalysis
                  ? activeAnalysis.title
                  : 'New Decision'}
              </span>
            </nav>
          </div>

          {activeAnalysis && !isAnalyzing && (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleEditCurrentInput}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <PencilLine className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Edit Prompt</span>
              </button>
              <button
                type="button"
                onClick={handleCopyMarkdown}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                {copiedId === activeAnalysis.id ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">Copy Markdown</span>
                  </>
                )}
              </button>
            </div>
          )}
        </header>

        <main className="flex-1 px-4 sm:px-8 py-8 max-w-6xl w-full mx-auto">
          {isAnalyzing ? (
            <AnalysisSkeleton label="Evaluating trade-offs across Pros & Cons, Comparison Table, and SWOT Analysis..." />
          ) : activeAnalysis ? (
            <div className="space-y-6">
              <TiebreakerBanner
                title={activeAnalysis.title}
                category={activeAnalysis.category}
                summary={activeAnalysis.summary}
                createdAt={activeAnalysis.createdAt}
                optionsCount={activeAnalysis.options.length}
                tiebreaker={activeAnalysis.tiebreaker}
                isRefining={isRefining}
                refineError={refineError}
                onRefine={handleRefineDecision}
              />

              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
                <div
                  role="tablist"
                  aria-label="Decision analysis frameworks"
                  className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg"
                >
                  {FRAMEWORK_TABS.map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeFramework === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => setActiveFramework(tab.id)}
                        className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                          isActive
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                <span className="text-xs text-slate-500">
                  {activeFramework === 'pros-cons' &&
                    'Add or remove factors to customize each option.'}
                  {activeFramework === 'comparison' &&
                    'Tune weights (1–5) to recalculate the leading choice.'}
                  {activeFramework === 'swot' &&
                    'Inspect internal strengths/weaknesses and external opportunities/threats.'}
                </span>
              </div>

              {activeFramework === 'pros-cons' && (
                <ProsConsView
                  options={activeAnalysis.options}
                  prosCons={activeAnalysis.prosCons}
                  recommendedOptionId={activeAnalysis.tiebreaker.recommendedOptionId}
                  onAddItem={handleAddProCon}
                  onRemoveItem={handleRemoveProCon}
                />
              )}

              {activeFramework === 'comparison' && (
                <ComparisonTableView
                  options={activeAnalysis.options}
                  criteria={activeAnalysis.comparison.criteria}
                  onWeightChange={handleWeightChange}
                  onResetWeights={handleResetWeights}
                  hasCustomWeights={hasCustomWeights}
                />
              )}

              {activeFramework === 'swot' && (
                <SwotView
                  swotList={activeAnalysis.swot}
                  recommendedOptionId={activeAnalysis.tiebreaker.recommendedOptionId}
                />
              )}
            </div>
          ) : (
            <DecisionComposer
              initialInput={composerInitialInput}
              isSubmitting={isAnalyzing}
              error={analyzeError}
              onSubmit={handleAnalyzeDecision}
            />
          )}
        </main>
      </div>
    </div>
  );
}
