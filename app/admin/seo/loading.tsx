export default function AdminSeoLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="space-y-6 py-4"
    >
      <div className="h-24 animate-pulse rounded-lg border border-[#171717]/10 bg-white p-5" />
      <div className="grid gap-4 md:grid-cols-3">
        <div className="h-28 animate-pulse rounded-lg border border-[#171717]/10 bg-white" />
        <div className="h-28 animate-pulse rounded-lg border border-[#171717]/10 bg-white" />
        <div className="h-28 animate-pulse rounded-lg border border-[#171717]/10 bg-white" />
      </div>
      <div className="h-64 animate-pulse rounded-lg border border-[#171717]/10 bg-white" />
      <span className="sr-only">Loading SEO Command Center workspace...</span>
    </div>
  );
}
