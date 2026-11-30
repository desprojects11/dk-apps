import { Plus, Scale, Trash2, X } from 'lucide-react';
import type { DecisionAnalysis } from '../types/decision';
import { DECISION_PRESETS, type DecisionPreset } from '../data/presets';

interface DecisionSidebarProps {
  history: DecisionAnalysis[];
  activeId: string | null;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  onNewDecision: () => void;
  onSelectDecision: (id: string) => void;
  onDeleteDecision: (id: string) => void;
  onSelectPreset: (preset: DecisionPreset) => void;
}

function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function DecisionSidebar({
  history,
  activeId,
  isOpenMobile,
  onCloseMobile,
  onNewDecision,
  onSelectDecision,
  onDeleteDecision,
  onSelectPreset,
}: DecisionSidebarProps) {
  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200 w-[264px]">
      <div className="h-14 px-5 flex items-center justify-between border-b border-slate-200 shrink-0">
        <button
          type="button"
          onClick={() => {
            onNewDecision();
            onCloseMobile();
          }}
          className="flex items-center gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
        >
          <Scale className="w-4 h-4 text-blue-700 shrink-0" aria-hidden="true" />
          <span className="font-display font-bold text-base tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            The Tiebreaker
          </span>
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 text-slate-500 hover:text-slate-900 rounded-md"
          aria-label="Close navigation"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-4 border-b border-slate-200 shrink-0">
        <button
          type="button"
          onClick={() => {
            onNewDecision();
            onCloseMobile();
          }}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
        >
          <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>New Decision</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        <div>
          <h2 className="px-2 text-xs font-semibold text-slate-500 mb-2">
            Saved Decisions
          </h2>
          {history.length === 0 ? (
            <p className="px-2 text-xs text-slate-400 leading-relaxed">
              Decisions you analyze will appear here so you can revisit and adjust weights anytime.
            </p>
          ) : (
            <ul className="space-y-1">
              {history.map((item) => {
                const isActive = item.id === activeId;
                return (
                  <li key={item.id} className="group relative">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectDecision(item.id);
                        onCloseMobile();
                      }}
                      className={`w-full text-left px-2.5 py-2 pr-8 rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                        isActive
                          ? 'bg-slate-100 text-slate-900'
                          : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <div className="text-sm font-medium truncate">
                        {item.title}
                      </div>
                      <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500 truncate">
                        <span>{item.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{item.options.length} options</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatShortDate(item.createdAt)}</span>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteDecision(item.id);
                      }}
                      aria-label={`Delete ${item.title}`}
                      className="opacity-0 group-hover:opacity-100 focus:opacity-100 absolute right-1.5 top-2.5 p-1 text-slate-400 hover:text-red-700 rounded transition-opacity"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="border-t border-slate-200 pt-4">
          <h2 className="px-2 text-xs font-semibold text-slate-500 mb-2">
            Example Prompts
          </h2>
          <ul className="space-y-1">
            {DECISION_PRESETS.map((preset) => (
              <li key={preset.id}>
                <button
                  type="button"
                  onClick={() => {
                    onSelectPreset(preset);
                    onCloseMobile();
                  }}
                  className="w-full text-left px-2.5 py-2 rounded-lg text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  <div className="text-xs font-medium text-slate-800 line-clamp-1">
                    {preset.label}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    {preset.category}
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="hidden lg:block shrink-0">{sidebarContent}</aside>

      {/* Mobile slide-over drawer */}
      {isOpenMobile && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/30"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-50 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
