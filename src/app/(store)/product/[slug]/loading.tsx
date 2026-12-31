export default function Loading() {
  return (
    <div className="shell grid gap-10 pt-16 pb-24 lg:grid-cols-[1.45fr_1fr]" role="status">
      <span className="sr-only">Loading product…</span>
      <div className="skeleton aspect-4/5" />
      <div className="space-y-4"><div className="skeleton h-10 w-3/4" /><div className="skeleton h-6 w-1/4" /><div className="skeleton h-32" /><div className="skeleton h-13" /></div>
    </div>
  );
}
