export const instant = false;

type SearchPageProps = {
  searchParams: Promise<{
    q?: string;
  }>;
};

export default async function SearchPage({
  searchParams,
}: SearchPageProps) {
  const { q } = await searchParams;
  const query = q?.trim() ?? "";

  return (
    <main className="min-h-screen bg-neutral-950 px-6 pb-20 pt-36 text-white">
      <section className="mx-auto max-w-4xl">
        <p className="text-sm font-medium uppercase tracking-[0.3em] text-emerald-400">
          Search
        </p>

        <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-6xl">
          Search results
        </h1>

        {query ? (
          <div className="mt-10 rounded-3xl border border-white/10 bg-white/5 p-8">
            <p className="text-lg text-neutral-300">
              No results found for{" "}
              <span className="font-semibold text-white">
                “{query}”
              </span>
              .
            </p>

            <p className="mt-3 text-sm text-neutral-500">
              Website search will be available later.
            </p>
          </div>
        ) : (
          <p className="mt-10 text-neutral-400">
            Enter something in the search bar to begin.
          </p>
        )}
      </section>
    </main>
  );
}