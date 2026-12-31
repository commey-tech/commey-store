export default function Loading() {
  return (
    <div className="shell pt-6 pb-24" role="status">
      <span className="sr-only">Loading products…</span>
      <div className="skeleton mt-10 h-20 w-2/3 max-w-xl" />
      <div className="mt-16 grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-3 lg:pl-64">
        {Array.from({ length: 6 }, (_, i) => <div key={i}><div className="skeleton aspect-4/5" /><div className="skeleton mt-3 h-4 w-2/3" /><div className="skeleton mt-2 h-4 w-1/3" /></div>)}
      </div>
    </div>
  );
}
