
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Package,
  Search,
  RefreshCw,
  Loader2,
  Sprout,
  MapPin,
  CalendarDays,
  ArrowUpRight,
  Filter,
  Boxes,
  CheckCircle2,
  Clock3,
  AlertCircle,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const categories = [
  "All Categories",
  "Fruit",
  "Vegetable",
  "Rice & Grain",
  "Fish",
  "Honey & Dairy",
  "Spice",
];

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatCurrency = (amount) =>
  `৳${Number(amount || 0).toLocaleString("en-BD")}`;

const glassCard =
  "rounded-2xl border border-white/15 bg-white/[0.08] shadow-[0_12px_35px_rgba(0,0,0,0.16)] backdrop-blur-2xl";

export default function AdminBatchesPage() {
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Categories");
  const [status, setStatus] = useState("all");

  const fetchBatches = async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      setError("");

      const response = await fetch(`${API_URL}/batches/admin/all?page=1&limit=9`, {
        method: "GET",
        cache: "no-store",
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to load harvest batches."
        );
      }

      setBatches(Array.isArray(data.batches) ? data.batches : []);
    } catch (err) {
      console.error("Admin Batches Error:", err);
      setError(
        err.message || "We couldn't connect to the batch service."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchBatches();
  }, []);

  const stats = useMemo(() => {
    const open = batches.filter(
      (batch) => batch.status === "open"
    ).length;

    const dispatched = batches.filter(
      (batch) => batch.status === "dispatched"
    ).length;

    const delivered = batches.filter(
      (batch) => batch.status === "delivered"
    ).length;

    const totalStock = batches.reduce(
      (sum, batch) => sum + Number(batch.availableKg || 0),
      0
    );

    return {
      total: batches.length,
      open,
      dispatched,
      delivered,
      totalStock,
    };
  }, [batches]);

  const filteredBatches = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return batches.filter((batch) => {
      const matchesSearch =
        !keyword ||
        [
          batch.title,
          batch.cropName,
          batch.farmName,
          batch.operatorName,
          batch.operatorEmail,
          batch.district,
        ]
          .filter(Boolean)
          .some((value) =>
            String(value).toLowerCase().includes(keyword)
          );

      const matchesCategory =
        category === "All Categories" ||
        batch.category === category;

      const matchesStatus =
        status === "all" || batch.status === status;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesStatus
      );
    });
  }, [batches, search, category, status]);

  const clearFilters = () => {
    setSearch("");
    setCategory("All Categories");
    setStatus("all");
  };

  const hasFilters =
    search !== "" ||
    category !== "All Categories" ||
    status !== "all";

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#0B2F22] via-[#10412E] to-[#08271D] px-4 py-7 text-white sm:px-6 lg:px-9 lg:py-9">
      <div className="mx-auto max-w-[1500px]">

        {/* PAGE HEADING */}
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#EAC47E]/25 bg-white/[0.07] px-3.5 py-2 text-[10px] font-bold tracking-[1.8px] text-[#EAC47E]">
              <Package size={13} />
              ADMINISTRATION
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Manage Batches
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-white/55">
              Monitor harvest batches, available stock and
              farmer listings across KrishiHaat.
            </p>
          </div>

          <button
            onClick={() => fetchBatches(true)}
            disabled={refreshing}
            className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-white/15 bg-white/[0.08] px-4 py-3 text-xs font-bold text-white transition hover:bg-white/[0.14] disabled:opacity-50 sm:self-auto"
          >
            <RefreshCw
              size={15}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh Batches
          </button>
        </div>

        {/* STATISTICS */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Batches"
            value={stats.total}
            description="Currently returned by API"
            icon={Boxes}
          />

          <StatCard
            title="Open Batches"
            value={stats.open}
            description="Available for pre-order"
            icon={CheckCircle2}
            highlight
          />

          <StatCard
            title="Dispatched"
            value={stats.dispatched}
            description="Currently in delivery"
            icon={Clock3}
          />

          <StatCard
            title="Available Stock"
            value={`${stats.totalStock.toLocaleString("en-BD")} kg`}
            description="Combined available quantity"
            icon={Sprout}
          />
        </div>

        {/* FILTERS */}
        <section className={`${glassCard} mb-7 p-5 sm:p-6`}>
          <div className="mb-5 flex items-center gap-2">
            <Filter size={17} className="text-[#EAC47E]" />
            <h2 className="text-sm font-bold">Search & Filter Batches</h2>
          </div>

          <div className="grid gap-3 md:grid-cols-[1.5fr_1fr_1fr]">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search crop, farm, operator..."
                className="h-[48px] w-full rounded-xl border border-white/15 bg-[#0B3325] pl-10 pr-4 text-xs text-white outline-none placeholder:text-white/35 focus:border-[#EAC47E]/60"
              />
            </div>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="h-[48px] rounded-xl border border-white/15 bg-[#0B3325] px-4 text-xs text-white outline-none focus:border-[#EAC47E]/60"
            >
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="h-[48px] rounded-xl border border-white/15 bg-[#0B3325] px-4 text-xs text-white outline-none focus:border-[#EAC47E]/60"
            >
              <option value="all">All Statuses</option>
              <option value="open">Open</option>
              <option value="dispatched">Dispatched</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
            <p className="text-[11px] text-white/45">
              Showing{" "}
              <span className="font-bold text-white">
                {filteredBatches.length}
              </span>{" "}
              of {batches.length} batches
            </p>

            {hasFilters && (
              <button
                onClick={clearFilters}
                className="text-xs font-bold text-[#EAC47E] transition hover:text-white"
              >
                Clear filters
              </button>
            )}
          </div>
        </section>

        {/* API LIMITATION NOTE */}
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-[#EAC47E]/20 bg-[#EAC47E]/[0.07] p-4">
          <AlertCircle
            size={17}
            className="mt-0.5 shrink-0 text-[#EAC47E]"
          />
          <p className="text-[11px] leading-5 text-white/65">
            This page currently displays batches returned by the
            public batches API. The current API returns open,
            available harvests only. To manage cancelled,
            delivered and other batches, an admin-only backend
            endpoint is still required.
          </p>
        </div>

        {/* LOADING */}
        {loading && (
          <div className={`${glassCard} flex min-h-[300px] flex-col items-center justify-center gap-3`}>
            <Loader2
              size={32}
              className="animate-spin text-[#EAC47E]"
            />
            <p className="text-sm text-white/50">
              Loading harvest batches...
            </p>
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className={`${glassCard} px-6 py-16 text-center`}>
            <Package
              size={35}
              className="mx-auto text-red-200"
            />

            <h3 className="mt-5 text-lg font-bold">
              Unable to load batches
            </h3>

            <p className="mt-2 text-xs text-white/50">
              {error}
            </p>

            <button
              onClick={() => fetchBatches()}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#EAC47E] px-5 py-3 text-xs font-extrabold text-[#173D2B] transition hover:bg-white"
            >
              <RefreshCw size={14} />
              Try Again
            </button>
          </div>
        )}

        {/* EMPTY */}
        {!loading && !error && filteredBatches.length === 0 && (
          <div className={`${glassCard} px-6 py-20 text-center`}>
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.06]">
              <Sprout size={30} className="text-[#EAC47E]" />
            </div>

            <h3 className="mt-6 text-xl font-bold">
              No batches found
            </h3>

            <p className="mx-auto mt-3 max-w-sm text-xs leading-6 text-white/45">
              There are no batches matching your search or
              selected filters.
            </p>

            <button
              onClick={clearFilters}
              className="mt-6 rounded-xl bg-[#EAC47E] px-5 py-3 text-xs font-extrabold text-[#173D2B] transition hover:bg-white"
            >
              Clear Filters
            </button>
          </div>
        )}

        {/* BATCH TABLE */}
        {!loading && !error && filteredBatches.length > 0 && (
          <section className={`${glassCard} overflow-hidden`}>
            <div className="flex flex-col gap-2 border-b border-white/10 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div>
                <h2 className="text-lg font-bold">
                  Harvest Listings
                </h2>
                <p className="mt-1 text-xs text-white/45">
                  Review available harvest information.
                </p>
              </div>

              <span className="w-fit rounded-full border border-emerald-300/20 bg-emerald-300/10 px-3 py-1.5 text-[10px] font-bold text-emerald-200">
                {filteredBatches.length} LISTINGS
              </span>
            </div>

            {/* DESKTOP TABLE */}
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full min-w-[950px] text-left">
                <thead className="bg-white/[0.05]">
                  <tr className="text-[10px] font-bold uppercase tracking-[1.2px] text-white/40">
                    <th className="px-6 py-4">Batch</th>
                    <th className="px-5 py-4">Operator</th>
                    <th className="px-5 py-4">Location</th>
                    <th className="px-5 py-4">Price / Kg</th>
                    <th className="px-5 py-4">Available</th>
                    <th className="px-5 py-4">Harvest Date</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Details</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredBatches.map((batch) => (
                    <tr
                      key={batch._id}
                      className="border-t border-white/[0.08] transition hover:bg-white/[0.045]"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <BatchImage batch={batch} />

                          <div className="min-w-0">
                            <p className="max-w-[190px] truncate text-xs font-bold text-white">
                              {batch.title}
                            </p>
                            <p className="mt-1 text-[10px] text-white/40">
                              {batch.cropName} · {batch.category}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <p className="max-w-[150px] truncate text-xs font-semibold text-white/80">
                          {batch.farmName || batch.operatorName || "—"}
                        </p>
                        <p className="mt-1 max-w-[150px] truncate text-[10px] text-white/40">
                          {batch.operatorEmail || ""}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <span className="flex items-center gap-1.5 text-xs text-white/65">
                          <MapPin size={13} className="text-white/35" />
                          {batch.district || "—"}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-xs font-bold text-[#EAC47E]">
                        {formatCurrency(batch.pricePerKg)}
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-xs font-bold text-white">
                          {Number(batch.availableKg || 0).toLocaleString("en-BD")} kg
                        </p>
                        <p className="mt-1 text-[10px] text-white/40">
                          of {batch.totalKg || 0} kg
                        </p>
                      </td>

                      <td className="px-5 py-4 text-xs text-white/60">
                        {formatDate(batch.harvestDate)}
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge status={batch.status} />
                      </td>

                      <td className="px-6 py-4 text-right">
                        <Link
                          href={`/batches/${batch._id}`}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] px-3 py-2 text-[10px] font-bold text-white/75 transition hover:border-[#EAC47E]/40 hover:text-[#EAC47E]"
                        >
                          View
                          <ArrowUpRight size={13} />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* MOBILE CARDS */}
            <div className="grid grid-cols-1 gap-3 p-4 sm:p-5 lg:hidden">
              {filteredBatches.map((batch) => (
                <article
                  key={batch._id}
                  className="rounded-xl border border-white/10 bg-white/[0.045] p-4"
                >
                  <div className="flex items-start gap-3">
                    <BatchImage batch={batch} large />

                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-bold tracking-wide text-[#EAC47E]">
                        {batch.category || "HARVEST"}
                      </p>

                      <h3 className="mt-1 line-clamp-2 text-sm font-bold">
                        {batch.title}
                      </h3>

                      <p className="mt-1 truncate text-[10px] text-white/45">
                        {batch.farmName || batch.operatorName || "Local farmer"}
                      </p>

                      <div className="mt-2">
                        <StatusBadge status={batch.status} />
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/10 pt-3">
                    <InfoItem
                      label="PRICE / KG"
                      value={formatCurrency(batch.pricePerKg)}
                      gold
                    />

                    <InfoItem
                      label="AVAILABLE STOCK"
                      value={`${batch.availableKg || 0} kg`}
                    />

                    <InfoItem
                      label="LOCATION"
                      value={batch.district || "—"}
                    />

                    <InfoItem
                      label="HARVEST DATE"
                      value={formatDate(batch.harvestDate)}
                    />
                  </div>

                  <Link
                    href={`/batches/${batch._id}`}
                    className="mt-4 flex items-center justify-between rounded-lg border border-white/15 bg-white/[0.06] px-4 py-3 text-xs font-bold text-white/80 transition hover:border-[#EAC47E]/40 hover:text-[#EAC47E]"
                  >
                    View Batch Details
                    <ArrowUpRight size={15} />
                  </Link>
                </article>
              ))}
            </div>
          </section>
        )}

        <p className="mt-6 text-center text-[10px] text-white/30">
          KrishiHaat Admin Panel · Batch Management
        </p>
      </div>
    </main>
  );
}

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  highlight,
}) {
  return (
    <div className={`${glassCard} group relative overflow-hidden p-5 transition duration-300 hover:-translate-y-1 hover:border-white/25 hover:bg-white/[0.12]`}>
      <div className="absolute -right-7 -top-7 h-24 w-24 rounded-full border border-white/[0.06]" />

      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-white/55">
            {title}
          </p>

          <p className="mt-3 text-3xl font-extrabold tracking-tight">
            {value}
          </p>

          <p className="mt-2 text-[10px] text-white/40">
            {description}
          </p>
        </div>

        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
            highlight
              ? "border-[#EAC47E]/25 bg-[#EAC47E]/10 text-[#EAC47E]"
              : "border-white/10 bg-white/[0.08] text-white/80"
          }`}
        >
          <Icon size={20} />
        </div>
      </div>
    </div>
  );
}

function BatchImage({ batch, large = false }) {
  return (
    <div
      className={`shrink-0 overflow-hidden rounded-xl border border-white/10 bg-[#174B35] ${
        large ? "h-[82px] w-[82px]" : "h-11 w-11"
      }`}
    >
      {batch.image ? (
        <img
          src={batch.image}
          alt={batch.cropName || "Harvest"}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-[#EAC47E]">
          <Sprout size={large ? 28 : 20} />
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    open: "border-emerald-300/20 bg-emerald-300/10 text-emerald-200",
    dispatched: "border-sky-300/20 bg-sky-300/10 text-sky-200",
    delivered: "border-blue-300/20 bg-blue-300/10 text-blue-200",
    cancelled: "border-red-300/20 bg-red-300/10 text-red-200",
  };

  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-bold ${
        styles[status] ||
        "border-white/15 bg-white/10 text-white/65"
      }`}
    >
      {(status || "unknown").toUpperCase()}
    </span>
  );
}

function InfoItem({ label, value, gold }) {
  return (
    <div>
      <p className="mb-1 text-[9px] font-bold tracking-wide text-white/35">
        {label}
      </p>

      <p
        className={`text-xs font-semibold ${
          gold ? "text-[#EAC47E]" : "text-white/75"
        }`}
      >
        {value}
      </p>
    </div>
  );
}
