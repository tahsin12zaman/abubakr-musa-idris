export default function Loading() {
  return (
    <main
      aria-label="Loading page"
      aria-busy="true"
      className="min-h-screen bg-neutral-950 px-6 pb-20 pt-32 text-white"
    >
      <section className="mx-auto max-w-5xl">
        <div className="skeleton h-4 w-28 rounded-full" />
        <div className="skeleton mt-6 h-14 max-w-xl rounded-2xl" />
        <div className="skeleton mt-5 h-5 max-w-2xl rounded-full" />
        <div className="skeleton mt-3 h-5 max-w-lg rounded-full" />

        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="skeleton h-64 rounded-[2rem] border border-white/5"
            />
          ))}
        </div>
      </section>
    </main>
  );
}
