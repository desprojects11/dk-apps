export function AnalysisSkeleton({ label }: { label?: string }) {
  return (
    <div className="space-y-6 animate-pulse" aria-busy="true" aria-label="Analyzing decision">
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div className="h-3.5 w-36 bg-slate-200 rounded" />
          <div className="h-3.5 w-24 bg-slate-100 rounded" />
        </div>
        <div className="h-7 w-2/3 bg-slate-200 rounded" />
        <div className="space-y-2">
          <div className="h-4 w-full bg-slate-100 rounded" />
          <div className="h-4 w-5/6 bg-slate-100 rounded" />
        </div>
        {label && (
          <p className="text-xs text-slate-500 pt-1">{label}</p>
        )}
      </div>

      <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
        <div className="h-9 w-28 bg-slate-200 rounded-lg" />
        <div className="h-9 w-36 bg-slate-100 rounded-lg" />
        <div className="h-9 w-32 bg-slate-100 rounded-lg" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[0, 1].map((col) => (
          <div key={col} className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div className="space-y-2 border-b border-slate-100 pb-4">
              <div className="h-5 w-44 bg-slate-200 rounded" />
              <div className="h-3.5 w-3/4 bg-slate-100 rounded" />
            </div>
            <div className="space-y-3">
              <div className="h-4 w-16 bg-emerald-100 rounded" />
              <div className="h-12 w-full bg-slate-50 border border-slate-100 rounded-lg" />
              <div className="h-12 w-full bg-slate-50 border border-slate-100 rounded-lg" />
              <div className="h-12 w-full bg-slate-50 border border-slate-100 rounded-lg" />
            </div>
            <div className="space-y-3 pt-2">
              <div className="h-4 w-16 bg-rose-100 rounded" />
              <div className="h-12 w-full bg-slate-50 border border-slate-100 rounded-lg" />
              <div className="h-12 w-full bg-slate-50 border border-slate-100 rounded-lg" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
