export default function Loading() {
  return (
    <div className="min-h-screen bg-[#101114] px-6 py-8">
      <div className="mx-auto max-w-7xl animate-pulse space-y-10">
        <div className="flex items-center justify-between border-b border-[#2A303A] pb-6">
          <div className="h-7 w-44 rounded bg-[#1C2027]" />
          <div className="hidden gap-6 md:flex">
            <div className="h-4 w-16 rounded bg-[#1C2027]" />
            <div className="h-4 w-16 rounded bg-[#1C2027]" />
            <div className="h-4 w-16 rounded bg-[#1C2027]" />
            <div className="h-9 w-32 rounded-lg bg-[#1677FF]/30" />
          </div>
        </div>
        <div className="space-y-4 pt-12">
          <div className="h-4 w-40 rounded bg-[#1C2027]" />
          <div className="h-14 w-3/4 max-w-2xl rounded bg-[#1C2027]" />
          <div className="h-6 w-1/2 max-w-lg rounded bg-[#1C2027]" />
          <div className="flex gap-3 pt-4">
            <div className="h-12 w-40 rounded-lg bg-[#1677FF]/30" />
            <div className="h-12 w-40 rounded-lg bg-[#1C2027]" />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-6 pt-8 md:grid-cols-3">
          <div className="h-72 rounded-xl border border-[#2A303A] bg-[#1C2027]/60" />
          <div className="h-72 rounded-xl border border-[#2A303A] bg-[#1C2027]/60" />
          <div className="h-72 rounded-xl border border-[#2A303A] bg-[#1C2027]/60" />
        </div>
      </div>
    </div>
  );
}
