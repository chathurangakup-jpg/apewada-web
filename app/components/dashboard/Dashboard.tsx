"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { DashboardData, loadDashboardData } from "@/app/lib/api";
import {
  MOCK_AVATARS,
  MOCK_JOB_IMAGES,
  SRI_LANKA_DISTRICTS,
} from "@/app/lib/dashboardConstants";
import { DashboardFilters } from "./DashboardFilters";
import { MetricCard } from "./MetricCard";

function getWorkerName(name?: string) {
  return name?.trim() || "Unnamed worker";
}

function getJobName(job: DashboardData["recentJobs"][number]) {
  return job.title || job.name || "Untitled job";
}

function getCategoryName(
  category:
    | string
    | { nameEn?: string }
    | undefined,
) {
  return typeof category === "string" ? category : category?.nameEn;
}

const EMPTY_CATEGORIES: DashboardData["categories"] = [];
const EMPTY_WORKERS: DashboardData["topRatedWorkers"] = [];
const EMPTY_JOBS: DashboardData["recentJobs"] = [];

export function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedDistrict, setSelectedDistrict] = useState("All Districts");
  const [searchQuery, setSearchQuery] = useState("");

  const refreshDashboard = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await loadDashboardData();
      setData(result.data);
    } catch (caughtError) {
      const requestError = caughtError as Error;
      setError(requestError.message || "Unable to load dashboard data");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      void refreshDashboard();
    });

    return () => window.cancelAnimationFrame(frame);
  }, [refreshDashboard]);

  const categories = data?.categories ?? EMPTY_CATEGORIES;
  const workers = data?.topRatedWorkers ?? EMPTY_WORKERS;
  const jobs = data?.recentJobs ?? EMPTY_JOBS;
  const categoryOptions = useMemo(
    () =>
      Array.from(
        new Set(
          categories
            .map((category) => category.nameEn)
            .filter((category): category is string => Boolean(category)),
        ),
      ),
    [categories],
  );
  const normalizedSearch = searchQuery.trim().toLowerCase();
  const filteredWorkers = useMemo(
    () =>
      workers.filter((worker) => {
        const workerCategory =
          worker.categories?.map(
            (category) => category.nameEn || category.slug,
          ) || [worker.category, worker.profession];
        const workerDistrict =
          worker.district || worker.location?.district || "";
        const searchableText = [
          worker.name,
          worker.profession,
          workerDistrict,
          ...workerCategory,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        return (
          (selectedCategory === "All" ||
            workerCategory.some(
              (category) =>
                category?.toLowerCase() === selectedCategory.toLowerCase(),
            )) &&
          (selectedDistrict === "All Districts" ||
            workerDistrict.toLowerCase() === selectedDistrict.toLowerCase()) &&
          (!normalizedSearch || searchableText.includes(normalizedSearch))
        );
      }),
    [normalizedSearch, selectedCategory, selectedDistrict, workers],
  );
  const filteredJobs = useMemo(
    () =>
      jobs.filter((job) => {
        const jobCategory =
          getCategoryName(job.category) || job.categoryNameEn || "";
        const jobDistrict = job.district || job.location?.district || "";
        const searchableText = [
          getJobName(job),
          job.description,
          jobCategory,
          jobDistrict,
          job.city,
          job.location?.city,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        return (
          (selectedCategory === "All" ||
            jobCategory.toLowerCase() === selectedCategory.toLowerCase()) &&
          (selectedDistrict === "All Districts" ||
            jobDistrict.toLowerCase() === selectedDistrict.toLowerCase()) &&
          (!normalizedSearch || searchableText.includes(normalizedSearch))
        );
      }),
    [jobs, normalizedSearch, selectedCategory, selectedDistrict],
  );

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 lg:px-10 lg:py-12">
        <header className="flex flex-col justify-between gap-6 border-b border-slate-200 pb-8 md:flex-row md:items-end">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#FF6B35]">
              ApeWada platform
            </p>
            <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">
              Dashboard
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">
              Find trusted workers and active service requests from one place.
            </p>
          </div>
          <button
            className="rounded-xl bg-[#FF6B35] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#E85D2A] disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isLoading}
            onClick={() => void refreshDashboard()}
            type="button"
          >
            {isLoading ? "Refreshing..." : "Refresh data"}
          </button>
        </header>

        {error && (
          <div className="mt-8 flex flex-col gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-5 text-rose-800 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold">Dashboard data is unavailable</p>
              <p className="mt-1 text-sm">{error}</p>
            </div>
            <p className="text-xs text-rose-700">
              Set NEXT_PUBLIC_API_URL to your API server.
            </p>
          </div>
        )}

        <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <MetricCard
            accent="bg-[#FF6B35]"
            detail="Available service categories"
            label="Categories"
            value={categories.length}
          />
          <MetricCard
            accent="bg-emerald-500"
            detail="Highest-rated workers"
            label="Top workers"
            value={workers.length}
          />
          <MetricCard
            accent="bg-amber-400"
            detail="Recently posted requests"
            label="Recent jobs"
            value={jobs.length}
          />
        </section>

        <DashboardFilters
          categories={categoryOptions}
          districts={SRI_LANKA_DISTRICTS}
          onCategoryChange={setSelectedCategory}
          onClear={() => {
            setSelectedCategory("All");
            setSelectedDistrict("All Districts");
            setSearchQuery("");
          }}
          onDistrictChange={setSelectedDistrict}
          onSearchChange={setSearchQuery}
          searchQuery={searchQuery}
          selectedCategory={selectedCategory}
          selectedDistrict={selectedDistrict}
        />

        <div className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#FF6B35]">
                  Marketplace
                </p>
                <h2 className="mt-2 text-xl font-semibold">Service categories</h2>
              </div>
              <span className="rounded-full bg-[#FFF5F0] px-3 py-1 text-xs font-semibold text-[#E85D2A]">
                {categories.length} total
              </span>
            </div>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {categories.length === 0 && !isLoading ? (
                <p className="text-sm text-slate-500">No categories returned.</p>
              ) : (
                categories.slice(0, 8).map((category) => (
                  <div
                    className="rounded-xl border border-slate-100 bg-slate-50 p-4"
                    key={category.id}
                  >
                    <p className="font-semibold text-slate-900">
                      {category.nameEn}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {category.slug || "No slug provided"}
                    </p>
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-600">
              Recommended
            </p>
            <h2 className="mt-2 text-xl font-semibold">
              Top-rated workers{" "}
              <span className="text-sm font-normal text-slate-500">
                ({filteredWorkers.length})
              </span>
            </h2>
            <div className="mt-5 divide-y divide-slate-100">
              {filteredWorkers.length === 0 && !isLoading ? (
                <p className="py-3 text-sm text-slate-500">
                  No workers match the selected filters.
                </p>
              ) : (
                filteredWorkers.slice(0, 5).map((worker, index) => (
                  <div className="flex items-center justify-between gap-4 py-3" key={worker.id}>
                    <div
                      className="h-11 w-11 shrink-0 rounded-full bg-cover bg-center"
                      style={{
                        backgroundImage: `url(${worker.avatarPath || MOCK_AVATARS[index % MOCK_AVATARS.length]})`,
                      }}
                    />
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-slate-900">
                        {getWorkerName(worker.name)}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {worker.profession || worker.location?.city || "Service provider"}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                      ★ {worker.averageRating || worker.rating || "—"}
                    </span>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>

        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#FF6B35]">
                Activity
              </p>
              <h2 className="mt-2 text-xl font-semibold">Recent jobs</h2>
            </div>
            <span className="text-sm text-slate-500">
              {filteredJobs.length} matching
            </span>
          </div>
          <div className="mt-5 grid gap-3 md:grid-cols-3">
            {filteredJobs.length === 0 && !isLoading ? (
              <p className="text-sm text-slate-500">
                No jobs match the selected filters.
              </p>
            ) : (
              filteredJobs.slice(0, 6).map((job, index) => (
                <article className="overflow-hidden rounded-xl border border-slate-100 bg-slate-50" key={job.id}>
                  <div
                    className="h-28 bg-cover bg-center"
                    style={{
                      backgroundImage: `url(${job.image || job.images?.[0] || MOCK_JOB_IMAGES[index % MOCK_JOB_IMAGES.length]})`,
                    }}
                  />
                  <div className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-semibold text-slate-900">{getJobName(job)}</h3>
                    <span className="text-xs font-medium text-slate-500">
                      {job.status || "OPEN"}
                    </span>
                  </div>
                  <p className="mt-2 line-clamp-2 text-sm text-slate-600">
                    {job.description || "No description provided."}
                  </p>
                  <p className="mt-4 text-xs text-slate-500">
                    {job.location?.city || job.city || job.location?.district || job.district || "Location not provided"}
                  </p>
                  </div>
                </article>
              ))
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
