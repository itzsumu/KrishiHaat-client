
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CreditCard,
  Search,
  RefreshCw,
  Loader2,
  TrendingUp,
  CheckCircle2,
  XCircle,
  Wallet,
  CalendarDays,
  ArrowUpRight,
  Filter,
  Receipt,
  AlertCircle,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const glassCard =
  "rounded-2xl border border-white/15 bg-white/[0.08] shadow-[0_12px_35px_rgba(0,0,0,0.16)] backdrop-blur-2xl";

const currency = (value) =>
  `৳${Number(value || 0).toLocaleString("en-BD")}`;

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default function AdminTransactionsPage() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);

  const fetchPayments = async (pageNumber = 1, refresh = false) => {
    try {
      if (refresh) setRefreshing(true);
      else setLoading(true);

      setError("");

      const response = await fetch(
        `${API_URL}/payments/admin-payments?page=${pageNumber}&limit=10`,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Could not load transactions."
        );
      }

      const records = Array.isArray(data.payments)
        ? data.payments
        : Array.isArray(data.data)
          ? data.data
          : [];

      setPayments(records);
      setTotalPages(
        Math.max(1, Number(data.totalPages || data.pagination?.totalPages || 1))
      );
      setTotalRecords(
        Number(data.total || data.totalRecords || data.pagination?.total || records.length)
      );
      setPage(pageNumber);
    } catch (err) {
      console.error("Admin Transactions Error:", err);
      setError(err.message || "Unable to load payment records.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchPayments(1);
  }, []);

  const stats = useMemo(() => {
    const successful = payments.filter(
      (payment) => payment.status === "VALID"
    );

    const failed = payments.filter(
      (payment) =>
        payment.status === "FAILED" ||
        payment.status === "CANCELLED"
    );

    const revenue = successful.reduce(
      (sum, payment) => sum + Number(payment.amount || 0),
      0
    );

    return {
      total: totalRecords || payments.length,
      successful: successful.length,
      failed: failed.length,
      revenue,
    };
  }, [payments, totalRecords]);

  const filteredPayments = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return payments.filter((payment) => {
      const matchesSearch =
        !keyword ||
        [
          payment.tranId,
          payment.buyerEmail,
          payment.operatorEmail,
          payment.cropName,
          payment.cardType,
        ]
          .filter(Boolean)
          .some((value) =>
            String(value).toLowerCase().includes(keyword)
          );

      const matchesStatus =
        statusFilter === "all" ||
        payment.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [payments, search, statusFilter]);

  const changePage = (nextPage) => {
    if (nextPage < 1 || nextPage > totalPages) return;
    fetchPayments(nextPage);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#0B2F22] via-[#10412E] to-[#08271D] px-4 py-7 text-white sm:px-6 lg:px-9 lg:py-9">
      <div className="mx-auto max-w-[1500px]">

        {/* HEADING */}
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#EAC47E]/25 bg-white/[0.07] px-3.5 py-2 text-[10px] font-bold tracking-[1.8px] text-[#EAC47E]">
              <CreditCard size={13} />
              FINANCIAL OVERVIEW
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Transactions
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-white/55">
              Monitor payments, transaction records and
              platform revenue.
            </p>
          </div>

          <button
            onClick={() => fetchPayments(page, true)}
            disabled={refreshing}
            className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-white/15 bg-white/[0.08] px-4 py-3 text-xs font-bold transition hover:bg-white/[0.14] disabled:opacity-50 sm:self-auto"
          >
            <RefreshCw
              size={15}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* STATS */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Transactions"
            value={stats.total}
            description="Payment records"
            icon={Receipt}
          />

          <StatCard
            title="Successful Payments"
            value={stats.successful}
            description="Valid payments on this page"
            icon={CheckCircle2}
            highlight
          />

          <StatCard
            title="Failed / Cancelled"
            value={stats.failed}
            description="Unsuccessful payments on this page"
            icon={XCircle}
          />

          <StatCard
            title="Revenue"
            value={currency(stats.revenue)}
            description="Successful payments on this page"
            icon={TrendingUp}
            highlight
          />
        </div>

        {/* FILTERS */}
        <section className={`${glassCard} mb-7 p-5 sm:p-6`}>
          <div className="mb-5 flex items-center gap-2">
            <Filter size={17} className="text-[#EAC47E]" />
            <h2 className="text-sm font-bold">
              Search Transactions
            </h2>
          </div>

          <div className="grid gap-3 md:grid-cols-[1.5fr_1fr]">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40"
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search transaction ID, email or crop..."
                className="h-[48px] w-full rounded-xl border border-white/15 bg-[#0B3325] pl-10 pr-4 text-xs text-white outline-none placeholder:text-white/35 focus:border-[#EAC47E]/60"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-[48px] rounded-xl border border-white/15 bg-[#0B3325] px-4 text-xs text-white outline-none focus:border-[#EAC47E]/60"
            >
              <option value="all">All Payment Statuses</option>
              <option value="VALID">Successful</option>
              <option value="FAILED">Failed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>

          <p className="mt-4 border-t border-white/10 pt-4 text-[11px] text-white/45">
            Showing{" "}
            <span className="font-bold text-white">
              {filteredPayments.length}
            </span>{" "}
            records on this page
          </p>
        </section>

        {/* ERROR */}
        {!loading && error && (
          <div className={`${glassCard} px-6 py-16 text-center`}>
            <AlertCircle
              size={35}
              className="mx-auto text-red-200"
            />
            <h3 className="mt-5 text-lg font-bold">
              Unable to load transactions
            </h3>
            <p className="mt-2 text-xs text-white/50">
              {error}
            </p>
            <button
              onClick={() => fetchPayments(page)}
              className="mt-6 rounded-xl bg-[#EAC47E] px-5 py-3 text-xs font-extrabold text-[#173D2B] hover:bg-white"
            >
              Try Again
            </button>
          </div>
        )}

        {/* LOADING */}
        {loading && (
          <div className={`${glassCard} flex min-h-[300px] flex-col items-center justify-center gap-3`}>
            <Loader2
              size={32}
              className="animate-spin text-[#EAC47E]"
            />
            <p className="text-sm text-white/50">
              Loading payment records...
            </p>
          </div>
        )}

        {/* EMPTY */}
        {!loading && !error && filteredPayments.length === 0 && (
          <div className={`${glassCard} px-6 py-20 text-center`}>
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.06]">
              <Wallet size={30} className="text-[#EAC47E]" />
            </div>

            <h3 className="mt-6 text-xl font-bold">
              No transactions found
            </h3>

            <p className="mt-3 text-xs text-white/45">
              Payment records will appear here after transactions
              are processed.
            </p>
          </div>
        )}

        {/* TRANSACTION TABLE */}
        {!loading && !error && filteredPayments.length > 0 && (
          <section className={`${glassCard} overflow-hidden`}>
            <div className="flex flex-col gap-2 border-b border-white/10 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div>
                <h2 className="text-lg font-bold">
                  Payment History
                </h2>
                <p className="mt-1 text-xs text-white/45">
                  Recent payment activity across KrishiHaat.
                </p>
              </div>

              <span className="w-fit rounded-full border border-emerald-300/20 bg-emerald-300/10 px-3 py-1.5 text-[10px] font-bold text-emerald-200">
                {totalRecords} RECORDS
              </span>
            </div>

            {/* DESKTOP TABLE */}
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full min-w-[950px] text-left">
                <thead className="bg-white/[0.05]">
                  <tr className="text-[10px] font-bold uppercase tracking-[1.2px] text-white/40">
                    <th className="px-6 py-4">Transaction</th>
                    <th className="px-5 py-4">Buyer</th>
                    <th className="px-5 py-4">Crop</th>
                    <th className="px-5 py-4">Amount</th>
                    <th className="px-5 py-4">Payment Method</th>
                    <th className="px-5 py-4">Date</th>
                    <th className="px-6 py-4">Status</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredPayments.map((payment) => (
                    <tr
                      key={payment._id}
                      className="border-t border-white/[0.08] transition hover:bg-white/[0.045]"
                    >
                      <td className="px-6 py-4">
                        <p className="max-w-[180px] truncate text-xs font-bold text-white">
                          {payment.tranId || "—"}
                        </p>
                        <p className="mt-1 text-[10px] text-white/40">
                          ID: {String(payment._id || "").slice(-8)}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="max-w-[180px] truncate text-xs text-white/80">
                          {payment.buyerEmail || "—"}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-xs text-white/70">
                        {payment.cropName || "—"}
                      </td>

                      <td className="px-5 py-4 text-xs font-extrabold text-[#EAC47E]">
                        {currency(payment.amount)}
                      </td>

                      <td className="px-5 py-4 text-xs text-white/60">
                        {payment.cardType || "—"}
                      </td>

                      <td className="px-5 py-4 text-xs text-white/55">
                        {formatDate(payment.createdAt)}
                      </td>

                      <td className="px-6 py-4">
                        <PaymentStatus status={payment.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* MOBILE CARDS */}
            <div className="grid gap-3 p-4 sm:p-5 lg:hidden">
              {filteredPayments.map((payment) => (
                <article
                  key={payment._id}
                  className="rounded-xl border border-white/10 bg-white/[0.045] p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold text-[#EAC47E]">
                        TRANSACTION
                      </p>
                      <h3 className="mt-1 break-all text-xs font-bold">
                        {payment.tranId || "—"}
                      </h3>
                    </div>
                    <PaymentStatus status={payment.status} />
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-4 border-t border-white/10 pt-3">
                    <InfoItem
                      label="BUYER"
                      value={payment.buyerEmail || "—"}
                    />
                    <InfoItem
                      label="CROP"
                      value={payment.cropName || "—"}
                    />
                    <InfoItem
                      label="AMOUNT"
                      value={currency(payment.amount)}
                      gold
                    />
                    <InfoItem
                      label="PAYMENT METHOD"
                      value={payment.cardType || "—"}
                    />
                    <div className="col-span-2">
                      <InfoItem
                        label="DATE"
                        value={formatDate(payment.createdAt)}
                      />
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* PAGINATION */}
            <div className="flex flex-col gap-3 border-t border-white/10 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[10px] text-white/40">
                Page {page} of {totalPages}
              </p>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => changePage(page - 1)}
                  disabled={page <= 1 || loading}
                  className="rounded-lg border border-white/15 bg-white/[0.06] px-4 py-2 text-xs font-bold text-white/75 transition hover:bg-white/[0.12] disabled:cursor-not-allowed disabled:opacity-30"
                >
                  Previous
                </button>

                <button
                  onClick={() => changePage(page + 1)}
                  disabled={page >= totalPages || loading}
                  className="rounded-lg border border-[#EAC47E]/30 bg-[#EAC47E] px-4 py-2 text-xs font-extrabold text-[#173D2B] transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-30"
                >
                  Next
                </button>
              </div>
            </div>
          </section>
        )}

        <p className="mt-6 text-center text-[10px] text-white/30">
          KrishiHaat Admin Panel · Transaction Management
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
          <p className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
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

function PaymentStatus({ status }) {
  const styles = {
    VALID: "border-emerald-300/20 bg-emerald-300/10 text-emerald-200",
    FAILED: "border-red-300/20 bg-red-300/10 text-red-200",
    CANCELLED: "border-amber-300/20 bg-amber-300/10 text-amber-200",
  };

  const labels = {
    VALID: "SUCCESSFUL",
    FAILED: "FAILED",
    CANCELLED: "CANCELLED",
  };

  return (
    <span
      className={`inline-flex shrink-0 rounded-full border px-2.5 py-1 text-[9px] font-bold ${
        styles[status] ||
        "border-white/15 bg-white/10 text-white/65"
      }`}
    >
      {labels[status] || status || "UNKNOWN"}
    </span>
  );
}

function InfoItem({ label, value, gold }) {
  return (
    <div className="min-w-0">
      <p className="mb-1 text-[9px] font-bold tracking-wide text-white/35">
        {label}
      </p>
      <p
        className={`break-words text-xs font-semibold ${
          gold ? "text-[#EAC47E]" : "text-white/75"
        }`}
      >
        {value}
      </p>
    </div>
  );
}
