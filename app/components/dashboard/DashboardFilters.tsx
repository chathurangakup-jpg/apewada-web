interface DashboardFiltersProps {
  categories: string[];
  districts: readonly string[];
  selectedCategory: string;
  selectedDistrict: string;
  searchQuery: string;
  onCategoryChange: (value: string) => void;
  onDistrictChange: (value: string) => void;
  onSearchChange: (value: string) => void;
  onClear: () => void;
}

export function DashboardFilters({
  categories,
  districts,
  selectedCategory,
  selectedDistrict,
  searchQuery,
  onCategoryChange,
  onDistrictChange,
  onSearchChange,
  onClear,
}: DashboardFiltersProps) {
  const hasFilters =
    selectedCategory !== "All" ||
    selectedDistrict !== "All Districts" ||
    searchQuery.length > 0;

  return (
    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-1">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#FF6B35]">
          Find a service
        </p>
        <h2 className="text-xl font-semibold text-slate-900">
          Filter workers and jobs
        </h2>
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-[1.4fr_1fr_1fr_auto]">
        <label className="block">
          <span className="sr-only">Search workers and jobs</span>
          <input
            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-[#FF6B35] focus:ring-2 focus:ring-[#FFF5F0]"
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search workers or jobs"
            type="search"
            value={searchQuery}
          />
        </label>

        <label className="block">
          <span className="sr-only">Filter by district</span>
          <select
            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-700 outline-none focus:border-[#FF6B35] focus:ring-2 focus:ring-[#FFF5F0]"
            onChange={(event) => onDistrictChange(event.target.value)}
            value={selectedDistrict}
          >
            <option>All Districts</option>
            {districts.map((district) => (
              <option key={district}>{district}</option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="sr-only">Filter by category</span>
          <select
            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-700 outline-none focus:border-[#FF6B35] focus:ring-2 focus:ring-[#FFF5F0]"
            onChange={(event) => onCategoryChange(event.target.value)}
            value={selectedCategory}
          >
            <option>All</option>
            {categories.map((category) => (
              <option key={category}>{category}</option>
            ))}
          </select>
        </label>

        <button
          className="h-11 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-600 transition hover:border-[#FFB08F] hover:bg-[#FFF5F0] hover:text-[#E85D2A] disabled:cursor-not-allowed disabled:opacity-40"
          disabled={!hasFilters}
          onClick={onClear}
          type="button"
        >
          Clear
        </button>
      </div>
    </section>
  );
}
