export function SiteSearch() {
  return (
    <form action="/search" method="get" role="search">
      <div className="flex items-center rounded-full border border-white/10 bg-white/5 px-4 transition focus-within:border-emerald-400/50">
        <span aria-hidden="true" className="text-neutral-500">
          ⌕
        </span>

        <input
          type="search"
          name="q"
          placeholder="Search..."
          aria-label="Search website"
          className="w-36 bg-transparent px-3 py-2 text-sm text-white outline-none placeholder:text-neutral-500 sm:w-44"
        />
      </div>
    </form>
  );
}