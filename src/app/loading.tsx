export default function Loading() {
  return (
    <div className="min-h-screen bg-bg-primary py-8">
      <div className="site-container animate-pulse space-y-10">
        <div className="flex items-center justify-between border-b border-hairline pb-6">
          <div className="h-7 w-44 rounded bg-surface-elevated" />
          <div className="hidden gap-6 md:flex">
            <div className="h-4 w-16 rounded bg-surface-elevated" />
            <div className="h-4 w-16 rounded bg-surface-elevated" />
            <div className="h-4 w-16 rounded bg-surface-elevated" />
            <div className="h-9 w-32 rounded-lg bg-accent-soft-strong" />
          </div>
        </div>
        <div className="space-y-4 pt-12">
          <div className="h-4 w-40 rounded bg-surface-elevated" />
          <div className="h-14 w-3/4 max-w-2xl rounded bg-surface-elevated" />
          <div className="h-6 w-1/2 max-w-lg rounded bg-surface-elevated" />
          <div className="flex flex-wrap gap-3 pt-4">
            <div className="h-12 w-40 rounded-lg bg-accent-soft-strong" />
            <div className="h-12 w-40 rounded-lg bg-surface-elevated" />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-6 pt-8 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          <div className="h-72 rounded-xl border border-hairline bg-surface" />
          <div className="h-72 rounded-xl border border-hairline bg-surface" />
          <div className="h-72 rounded-xl border border-hairline bg-surface" />
          <div className="hidden h-72 rounded-xl border border-hairline bg-surface 2xl:block" />
        </div>
      </div>
    </div>
  );
}
