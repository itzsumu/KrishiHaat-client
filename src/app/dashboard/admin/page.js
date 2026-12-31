
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Sprout,
  Users,
  Wheat,
  Package,
  CreditCard,
  ArrowUpRight,
  ArrowRight,
  RefreshCw,
  Loader2,
  MapPin,
  CalendarDays,
  TrendingUp,
  CheckCircle2,
  Clock3,
  AlertCircle,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const glass =
  "rounded-2xl border border-white/15 bg-white/[0.08] shadow-[0_12px_35px_rgba(0,0,0,0.16)] backdrop-blur-2xl";

const money = (amount) =>
  `৳${Number(amount || 0).toLocaleString("en-BD")}`;

const dateFormat = (date) => {
  if (!date) return "—";
  return new Date(date).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export default function AdminDashboard() {
  const [crops, setCrops] = useState([]);
  const [batches, setBatches] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchDashboard = async (refresh = false) => {
    try {
      if (refresh) setRefreshing(true);
      else setLoading(true);

      setError("");

      const endpoints = [
        `${API_URL}/crops/admin/all`,
        `${API_URL}/batches`,
        `${API_URL}/payments/admin-payments?page=1&limit=5`,
      ];

      const responses = await Promise.all(
        endpoints.map((url) =>
          fetch(url, {
            credentials: "include",
            cache: "no-store",
          })
        )
      );

      const results = await Promise.all(
        responses.map(async (response) => {
          const data = await response.json();

          if (!response.ok || !data.success) {
            throw new Error(
              data.message || "Unable to load dashboard data."
            );
          }

          return data;
        })
      );

      setCrops(
        Array.isArray(results[0].crops)
          ? results[0].crops
          : []
      );

      setBatches(
        Array.isArray(results[1].batches)
          ? results[1].batches
          : []
      );

      setPayments(
        Array.isArray(results[2].payments)
          ? results[2].payments
          : Array.isArray(results[2].data)
            ? results[2].data
            : []
      );
    } catch (err) {
      console.error("Admin Dashboard:", err);
      setError(err.message || "Could not load dashboard.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const openBatches = batches.filter(
    (batch) => batch.status === "open"
  );

  const deliveredBatches = batches.filter(
    (batch) => batch.status === "delivered"
  );

  const successfulPayments = payments.filter(
    (payment) => payment.status === "VALID"
  );

  const recentBatches = [...batches]
    .sort(
      (a, b) =>
        new Date(b.createdAt || 0) -
        new Date(a.createdAt || 0)
    )
    .slice(0, 5);

  const recentPayments = [...payments]
    .sort(
      (a, b) =>
        new Date(b.createdAt || 0) -
        new Date(a.createdAt || 0)
    )
    .slice(0, 5);

  const revenue = successfulPayments.reduce(
    (sum, payment) => sum + Number(payment.amount || 0),
    0
  );

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#0B2F22] via-[#10412E] to-[#08271D] px-4 py-7 text-white sm:px-6 lg:px-9 lg:py-9">
      <div className="mx-auto max-w-[1500px]">

        {/* WELCOME BANNER */}
        <section className="relative isolate mb-9 min-h-[330px] overflow-hidden rounded-[28px] border border-white/20 bg-gradient-to-br from-[#18563B] via-[#12442F] to-[#092A1F] shadow-[0_20px_60px_rgba(0,0,0,0.25)]">
          <div className="absolute inset-y-0 right-0 w-full overflow-hidden sm:w-[58%]">
            <img
              src="https://images.unsplash.com/photo-1488459716781-31db52582fe9?auto=format&fit=crop&w=1200&q=90"
              alt="Fresh produce at a farmers market"
              className="h-full w-full object-cover object-center opacity-80"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#12442F] via-[#12442F]/80 via-35% to-[#092A1F]/10" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#092A1F]/45 via-transparent to-[#18563B]/20" />
          </div>

          <div className="pointer-events-none absolute -right-16 -top-28 h-80 w-80 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-5 -top-16 h-60 w-60 rounded-full border border-[#EAC47E]/15" />

          <div className="relative z-10 flex min-h-[330px] items-center px-7 py-10 sm:px-10 lg:px-12">
            <div className="max-w-[620px]">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#EAC47E]/30 bg-white/[0.08] px-3.5 py-2 text-[9px] font-bold tracking-[1.8px] text-[#EAC47E] backdrop-blur-xl">
                <Sprout size={13} />
                KRISHIHAAT ADMINISTRATION
              </span>

              <h1 className="mt-7 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-[42px]">
                Welcome to Admin Dashboard!
              </h1>

              <p className="mt-4 max-w-[510px] text-[12px] leading-7 text-white/75 sm:text-[13px]">
                Manage your platform, monitor harvest activities
                and keep the farm-to-home journey running smoothly.
              </p>

              <Link
                href="/dashboard/admin/batches"
                className="mt-7 inline-flex items-center gap-2 rounded-xl border border-white/20 bg-[#EAC47E] px-6 py-4 text-[10px] font-extrabold text-[#173D2B] shadow-lg transition duration-300 hover:-translate-y-1 hover:bg-white"
              >
                Manage Harvest Batches
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </section>

        {/* PAGE HEADING */}
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-extrabold sm:text-2xl">
              Platform Overview
            </h2>
            <p className="mt-1 text-xs text-white/45">
              Here's what's happening on KrishiHaat.
            </p>
          </div>

          <button
            onClick={() => fetchDashboard(true)}
            disabled={refreshing}
            className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-white/15 bg-white/[0.08] px-4 py-3 text-xs font-bold transition hover:bg-white/[0.14] disabled:opacity-50 sm:self-auto"
          >
            <RefreshCw
              size={14}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh Data
          </button>
        </div>

        {/* ERROR */}
        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-300/20 bg-red-300/[0.08] p-4">
            <AlertCircle size={18} className="mt-0.5 text-red-200" />
            <div className="flex-1">
              <p className="text-xs font-bold text-red-100">
                Dashboard data could not be loaded
              </p>
              <p className="mt-1 text-[11px] text-white/55">
                {error}
              </p>
            </div>
            <button
              onClick={() => fetchDashboard()}
              className="text-xs font-bold text-[#EAC47E]"
            >
              Retry
            </button>
          </div>
        )}

        {/* STATS */}
        <div className="mb-9 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Crops"
            value={crops.length}
            description="Crop master list"
            icon={Wheat}
            loading={loading}
          />

          <StatCard
            title="Harvest Batches"
            value={batches.length}
            description="Batches returned by API"
            icon={Package}
            loading={loading}
          />

          <StatCard
            title="Open Batches"
            value={openBatches.length}
            description="Currently available"
            icon={CheckCircle2}
            highlight
            loading={loading}
          />

          <StatCard
            title="Successful Payments"
            value={successfulPayments.length}
            description="Loaded payment records"
            icon={CreditCard}
            loading={loading}
          />
        </div>

        {/* SECONDARY OVERVIEW */}
        <div className="mb-9 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className={`${glass} p-5`}>
            <div className="flex items-center justify-between">
              <p className="text-xs text-white/55">
                Delivered Batches
              </p>
              <TrendingUp size={18} className="text-[#EAC47E]" />
            </div>
            <p className="mt-3 text-2xl font-extrabold">
              {loading ? "—" : deliveredBatches.length}
            </p>
          </div>

          <div className={`${glass} p-5`}>
            <div className="flex items-center justify-between">
              <p className="text-xs text-white/55">
                Payment Revenue
              </p>
              <CreditCard size={18} className="text-[#EAC47E]" />
            </div>
            <p className="mt-3 text-2xl font-extrabold text-[#EAC47E]">
              {loading ? "—" : money(revenue)}
            </p>
            <p className="mt-1 text-[10px] text-white/35">
              From loaded payment records only
            </p>
          </div>

          <div className={`${glass} p-5`}>
            <div className="flex items-center justify-between">
              <p className="text-xs text-white/55">
                Payment Records
              </p>
              <WalletIcon />
            </div>
            <p className="mt-3 text-2xl font-extrabold">
              {loading ? "—" : payments.length}
            </p>
          </div>
        </div>

        {/* QUICK ACTIONS */}
        <section className="mb-9">
          <div className="mb-5">
            <h2 className="text-xl font-extrabold">
              Quick Actions
            </h2>
            <p className="mt-1 text-xs text-white/45">
              Navigate to your management sections.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <ActionCard
              href="/dashboard/admin/users"
              icon={Users}
              title="Manage Users"
              description="Review buyers and verify operators."
            />

            <ActionCard
              href="/dashboard/admin/crops"
              icon={Wheat}
              title="Manage Crops"
              description="Add and update the crop catalog."
            />

            <ActionCard
              href="/dashboard/admin/batches"
              icon={Package}
              title="Manage Batches"
              description="Monitor harvest listings and stock."
            />

            <ActionCard
              href="/dashboard/admin/transactions"
              icon={CreditCard}
              title="Transactions"
              description="Review payment records and revenue."
            />
          </div>
        </section>

        {/* RECENT BATCHES */}
        <section className={`${glass} mb-8 overflow-hidden`}>
          <div className="flex items-center justify-between gap-3 border-b border-white/10 p-5 sm:p-6">
            <div>
              <h2 className="text-lg font-bold">
                Recent Harvest Batches
              </h2>
              <p className="mt-1 text-[11px] text-white/45">
                Latest batches returned by the batches API.
              </p>
            </div>

            <Link
              href="/dashboard/admin/batches"
              className="inline-flex items-center gap-1 text-[10px] font-bold text-[#EAC47E] hover:text-white"
            >
              View All <ArrowUpRight size={13} />
            </Link>
          </div>

          {loading ? (
            <LoadingState />
          ) : recentBatches.length === 0 ? (
            <EmptyState message="No harvest batches available yet." />
          ) : (
            <div className="divide-y divide-white/[0.08]">
              {recentBatches.map((batch) => (
                <div
                  key={batch._id}
                  className="flex flex-col gap-3 px-5 py-4 transition hover:bg-white/[0.035] sm:flex-row sm:items-center sm:justify-between sm:px-6"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-white/[0.07]">
                      {batch.image ? (
                        <img
                          src={batch.image}
                          alt={batch.cropName || "Crop"}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Sprout
                          size={20}
                          className="text-[#EAC47E]"
                        />
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold">
                        {batch.title}
                      </p>
                      <p className="mt-1 truncate text-[10px] text-white/45">
                        {batch.cropName} · {batch.farmName || batch.operatorName || "Farmer"}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-[10px] text-white/55 sm:justify-end">
                    <span className="flex items-center gap-1">
                      <MapPin size={12} />
                      {batch.district || "—"}
                    </span>
                    <span className="flex items-center gap-1">
                      <CalendarDays size={12} />
                      {dateFormat(batch.harvestDate)}
                    </span>
                    <Status status={batch.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* RECENT PAYMENTS */}
        <section className={`${glass} overflow-hidden`}>
          <div className="flex items-center justify-between gap-3 border-b border-white/10 p-5 sm:p-6">
            <div>
              <h2 className="text-lg font-bold">
                Recent Transactions
              </h2>
              <p className="mt-1 text-[11px] text-white/45">
                Latest payment records.
              </p>
            </div>

            <Link
              href="/dashboard/admin/transactions"
              className="inline-flex items-center gap-1 text-[10px] font-bold text-[#EAC47E] hover:text-white"
            >
              View All <ArrowUpRight size={13} />
            </Link>
          </div>

          {loading ? (
            <LoadingState />
          ) : recentPayments.length === 0 ? (
            <EmptyState message="No payment transactions found yet." />
          ) : (
            <div className="divide-y divide-white/[0.08]">
              {recentPayments.map((payment) => (
                <div
                  key={payment._id}
                  className="flex flex-col gap-3 px-5 py-4 transition hover:bg-white/[0.035] sm:flex-row sm:items-center sm:justify-between sm:px-6"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold">
                      {payment.tranId || "Transaction"}
                    </p>
                    <p className="mt-1 truncate text-[10px] text-white/45">
                      {payment.buyerEmail || "Buyer unavailable"} · {payment.cropName || "Crop"}
                    </p>
                  </div>

                  <div className="flex items-center gap-4 sm:justify-end">
                    <span className="text-xs font-extrabold text-[#EAC47E]">
                      {money(payment.amount)}
                    </span>
                    <Status status={payment.status} payment />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <p className="mt-7 text-center text-[10px] text-white/30">
          KrishiHaat · Admin Dashboard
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
  loading,
}) {
  return (
    <div className={`${glass} group relative overflow-hidden p-5 transition duration-300 hover:-translate-y-1 hover:border-white/25 hover:bg-white/[0.12]`}>
      <div className="absolute -right-7 -top-7 h-24 w-24 rounded-full border border-white/[0.06]" />

      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-white/55">
            {title}
          </p>
          <p className="mt-3 text-3xl font-extrabold">
            {loading ? "—" : value}
          </p>
          <p className="mt-2 text-[10px] text-white/40">
            {description}
          </p>
        </div>

        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
          highlight
            ? "border-[#EAC47E]/25 bg-[#EAC47E]/10 text-[#EAC47E]"
            : "border-white/10 bg-white/[0.08] text-white/80"
        }`}>
          <Icon size={20} />
        </div>
      </div>
    </div>
  );
}

function ActionCard({ href, icon: Icon, title, description }) {
  return (
    <Link
      href={href}
      className={`${glass} group flex items-start gap-4 p-5 transition duration-300 hover:-translate-y-1 hover:border-[#EAC47E]/35 hover:bg-white/[0.13]`}
    >
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#EAC47E]/20 bg-[#EAC47E]/10 text-[#EAC47E]">
        <Icon size={20} />
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="text-sm font-bold">{title}</h3>
        <p className="mt-2 text-[10px] leading-5 text-white/45">
          {description}
        </p>
        <span className="mt-3 inline-flex items-center gap-1 text-[10px] font-bold text-[#EAC47E]">
          Open Section
          <ArrowUpRight
            size={12}
            className="transition group-hover:translate-x-1 group-hover:-translate-y-1"
          />
        </span>
      </div>
    </Link>
  );
}

function Status({ status, payment = false }) {
  const value = String(status || "unknown").toLowerCase();

  let style =
    "border-white/15 bg-white/10 text-white/65";

  if (value === "open" || value === "valid") {
    style =
      "border-emerald-300/20 bg-emerald-300/10 text-emerald-200";
  } else if (value === "dispatched") {
    style =
      "border-sky-300/20 bg-sky-300/10 text-sky-200";
  } else if (value === "delivered") {
    style =
      "border-blue-300/20 bg-blue-300/10 text-blue-200";
  } else if (
    value === "cancelled" ||
    value === "failed"
  ) {
    style =
      "border-red-300/20 bg-red-300/10 text-red-200";
  }

  return (
    <span className={`inline-flex shrink-0 rounded-full border px-2.5 py-1 text-[9px] font-bold ${style}`}>
      {payment && value === "valid"
        ? "SUCCESSFUL"
        : value.toUpperCase()}
    </span>
  );
}

function LoadingState() {
  return (
    <div className="flex min-h-[140px] items-center justify-center gap-3 text-xs text-white/45">
      <Loader2 size={20} className="animate-spin text-[#EAC47E]" />
      Loading records...
    </div>
  );
}

function EmptyState({ message }) {
  return (
    <div className="flex min-h-[140px] items-center justify-center px-5 text-center text-xs text-white/40">
      {message}
    </div>
  );
}

function WalletIcon() {
  return <CreditCard size={18} className="text-[#EAC47E]" />;
}
