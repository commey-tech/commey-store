export function InfoPage({ title, intro, children }: { title: string; intro?: string; children: React.ReactNode }) {
  return (
    <article className="shell max-w-5xl py-12 lg:py-20">
      <h1 className="display text-[clamp(2.6rem,7vw,5.5rem)]">{title}</h1>
      {intro && <p className="mt-6 max-w-2xl text-xl text-coal">{intro}</p>}
      <div className="mt-12 max-w-3xl space-y-5 text-[17px] text-coal [&_h2]:pt-6 [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:tracking-tight [&_h2]:text-ink">{children}</div>
    </article>
  );
}
