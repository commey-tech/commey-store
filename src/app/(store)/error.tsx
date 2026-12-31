"use client";

export default function StoreError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="shell flex min-h-[60vh] flex-col items-start justify-center gap-6 py-24" role="alert">
      <h1 className="display text-5xl sm:text-7xl">That did not work.</h1>
      <p className="max-w-md text-lg text-ash">Something went wrong on our side. Your bag is safe. Please try again.</p>
      <button type="button" className="btn" onClick={reset}>Try again</button>
    </div>
  );
}
