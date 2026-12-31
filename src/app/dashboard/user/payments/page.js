
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Sprout,
  LayoutDashboard,
  ShoppingBag,
  CreditCard,
  UserRound,
  Wallet,
  Search,
  Filter,
  CalendarDays,
  CheckCircle2,
  Clock3,
  XCircle,
  RefreshCw,
  Loader2,
  LogOut,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  Receipt,
  ShieldCheck,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const glassCard =
  "border border-white/10 bg-white/[0.055] backdrop-blur-xl shadow-[0_12px_40px_rgba(0,0,0,0.12)]";

const navigation = [
  {
    label: "Overview",
    href: "/dashboard/user",
    icon: LayoutDashboard,
  },
  {
    label: "My Orders",
    href: "/dashboard/user/orders",
    icon: ShoppingBag,
  },
  {
    label: "Payments",
    href: "/dashboard/user/payments",
    icon: CreditCard,
  },
  {
    label: "My Profile",
    href: "/dashboard/profile",
    icon: UserRound,
  },
];

function formatCurrency(amount, currency = "BDT") {
  const value = Number(amount || 0);

  if (currency === "BDT") {
    return `৳${value.toLocaleString("en-BD")}`;
  }

  return `${currency} ${value.toLocaleString()}`;
}

function formatDate(value) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function getPaymentStyle(status) {
  const value = String(status || "").toUpperCase();

  if (["VALID", "PAID", "SUCCESS", "COMPLETED"].includes(value)) {
    return {
      label: "Successful",
      className:
        "border-emerald-400/20 bg-emerald-400/10 text-emerald-300",
      icon: CheckCircle2,
    };
  }

  if (["PENDING", "PROCESSING"].includes(value)) {
    return {
      label: "Pending",
      className:
        "border-amber-400/20 bg-amber-400/10 text-amber-300",
      icon: Clock3,
    };
  }

  if (["FAILED", "INVALID", "CANCELLED"].includes(value)) {
    return {
      label: "Failed",
      className: "border-red-400/20 bg-red-400/10 text-red-300",
      icon: XCircle,
    };
  }

  return {
    label: status || "Unknown",
    className: "border-white/10 bg-white/5 text-white/60",
    icon: Clock3,
  };
}

export default function BuyerPaymentsPage() {
  const router = useRouter();

  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0,
  });
  const [mobileMenu, setMobileMenu] = useState(false);

  const loadPayments = useCallback(
    async (currentPage = 1, showRefresh = false) => {
      try {
        if (showRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const response = await fetch(
          `${API_URL}/payments/my-payments?page=${currentPage}&limit=10`,
          {
            method: "GET",
            credentials: "include",
            cache: "no-store",
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load payments.");
        }

        setPayments(Array.isArray(data.payments) ? data.payments : []);

        setPagination(
          data.pagination || {
            total: 0,
            page: currentPage,
            limit: 10,
            totalPages: 0,
          }
        );
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    []
  );

  useEffect(() => {
    let active = true;

    const checkSession = async () => {
      try {
        const result = await authClient.getSession();
        const session = result?.data?.session;
        const user = result?.data?.user;

        if (!session || !user) {
          router.replace("/login");
          return;
        }

        if (user.role === "admin") {
          router.replace("/dashboard/admin");
          return;
        }

        if (user.role === "operator") {
          router.replace("/dashboard/operator");
          return;
        }

        if (active) {
          loadPayments(1);
        }
      } catch {
        router.replace("/login");
      }
    };

    checkSession();

    return () => {
      active = false;
    };
  }, [router, loadPayments]);

  const filteredPayments = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return payments.filter((payment) => {
      const cropName = String(payment.cropName || "").toLowerCase();
      const tranId = String(payment.tranId || "").toLowerCase();
      const cardType = String(payment.cardType || "").toLowerCase();
      const status = String(payment.status || "").toLowerCase();

      const matchesSearch =
        !keyword ||
        cropName.includes(keyword) ||
        tranId.includes(keyword) ||
        cardType.includes(keyword);

      let matchesFilter = true;

      if (filter === "successful") {
        matchesFilter = ["valid", "paid", "success", "completed"].includes(
          status
        );
      } else if (filter === "pending") {
        matchesFilter = ["pending", "processing"].includes(status);
      } else if (filter === "failed") {
        matchesFilter = ["failed", "invalid", "cancelled"].includes(status);
      }

      return matchesSearch && matchesFilter;
    });
  }, [payments, search, filter]);

  const stats = useMemo(() => {
    const successful = payments.filter((payment) =>
      ["VALID", "PAID", "SUCCESS", "COMPLETED"].includes(
        String(payment.status || "").toUpperCase()
      )
    );

    const pending = payments.filter((payment) =>
      ["PENDING", "PROCESSING"].includes(
        String(payment.status || "").toUpperCase()
      )
    );

    const failed = payments.filter((payment) =>
      ["FAILED", "INVALID", "CANCELLED"].includes(
        String(payment.status || "").toUpperCase()
      )
    );

    const totalPaid = successful.reduce(
      (sum, payment) => sum + Number(payment.amount || 0),
      0
    );

    return {
      total: pagination.total,
      successful: successful.length,
      pending: pending.length,
      failed: failed.length,
      totalPaid,
    };
  }, [payments, pagination.total]);

  const changePage = (nextPage) => {
    if (
      nextPage < 1 ||
      nextPage > pagination.totalPages ||
      nextPage === page
    ) {
      return;
    }

    setPage(nextPage);
    loadPayments(nextPage);
  };

  const handleLogout = async () => {
    try {
      await authClient.signOut();
    } finally {
      router.replace("/login");
    }
  };

  const statCards = [
    {
      label: "Total Payments",
      value: stats.total,
      icon: Receipt,
      color: "text-[#EAC47E]",
    },
    {
      label: "Successful",
      value: stats.successful,
      icon: CheckCircle2,
      color: "text-emerald-300",
    },
    {
      label: "Pending",
      value: stats.pending,
      icon: Clock3,
      color: "text-amber-300",
    },
    {
      label: "Total Paid",
      value: formatCurrency(stats.totalPaid),
      icon: Wallet,
      color: "text-[#EAC47E]",
    },
  ];

  return (
    <div className="min-h-screen bg-[#0B3023] text-white">
      {/* Mobile Header */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-white/10 bg-[#092A1F]/95 px-4 py-3 backdrop-blur-xl lg:hidden">
        <Link
          href="/dashboard/user"
          className="flex items-center gap-2 font-bold"
        >
          <Sprout className="text-[#EAC47E]" size={23} />
          <span>KrishiHaat</span>
        </Link>

        <button
          onClick={() => setMobileMenu(!mobileMenu)}
          className="rounded-lg border border-white/10 p-2"
          aria-label="Toggle navigation"
        >
          {mobileMenu ? <X size={20} /> : <Menu size={20} />}
        </button>
      </header>

      <div className="flex min-h-screen">
        {/* Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col border-r border-white/10 bg-[#092A1F] transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
            mobileMenu ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
            <Link
              href="/dashboard/user"
              className="flex items-center gap-3"
            >
              <div className="rounded-xl bg-[#EAC47E]/10 p-2">
                <Sprout className="text-[#EAC47E]" size={25} />
              </div>

              <div>
                <h2 className="text-lg font-bold">KrishiHaat</h2>
                <p className="text-xs text-white/45">Buyer Dashboard</p>
              </div>
            </Link>

            <button
              onClick={() => setMobileMenu(false)}
              className="rounded-lg p-2 text-white/60 hover:bg-white/10 lg:hidden"
              aria-label="Close navigation"
            >
              <X size={19} />
            </button>
          </div>

          <div className="px-5 py-6">
            <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[2px] text-white/35">
              Main Menu
            </p>

            <nav className="space-y-1.5">
              {navigation.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/dashboard/user/payments";

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenu(false)}
                    className={`flex items-center justify-between rounded-xl px-3 py-3 text-sm transition ${
                      active
                        ? "border border-[#EAC47E]/20 bg-[#EAC47E]/10 text-[#EAC47E]"
                        : "text-white/60 hover:bg-white/[0.06] hover:text-white"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon size={18} />
                      {item.label}
                    </span>

                    {active && <ChevronRight size={16} />}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="mt-auto border-t border-white/10 p-5">
            <div className="mb-4 rounded-xl border border-[#EAC47E]/15 bg-[#EAC47E]/[0.06] p-4">
              <div className="mb-2 flex items-center gap-2 text-[#EAC47E]">
                <ShieldCheck size={17} />
                <span className="text-sm font-semibold">
                  Secure Payments
                </span>
              </div>

              <p className="text-xs leading-5 text-white/45">
                Your payment history is available here.
              </p>
            </div>

            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-white/60 transition hover:bg-red-400/10 hover:text-red-300"
            >
              <LogOut size={18} />
              Sign Out
            </button>

            <p className="mt-5 text-center text-[10px] text-white/25">
              KrishiHaat
            </p>
          </div>
        </aside>

        {/* Mobile Overlay */}
        {mobileMenu && (
          <button
            onClick={() => setMobileMenu(false)}
            className="fixed inset-0 z-40 bg-black/60 lg:hidden"
            aria-label="Close menu overlay"
          />
        )}

        {/* Main Content */}
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto max-w-[1250px]">
            {/* Page Header */}
            <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="mb-2 flex items-center gap-2 text-xs text-[#EAC47E]">
                  <CreditCard size={14} />
                  <span>Buyer Dashboard</span>
                  <ChevronRight size={13} />
                  <span className="text-white/50">Payments</span>
                </div>

                <h1 className="text-2xl font-bold sm:text-3xl">
                  Payment History
                </h1>

                <p className="mt-1 text-sm text-white/45">
                  View and track all your harvest payments.
                </p>
              </div>

              <button
                onClick={() => loadPayments(page, true)}
                disabled={refreshing || loading}
                className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-4 py-2.5 text-sm text-white/75 backdrop-blur-xl transition hover:border-[#EAC47E]/30 hover:text-[#EAC47E] disabled:opacity-50"
              >
                <RefreshCw
                  size={15}
                  className={refreshing ? "animate-spin" : ""}
                />
                Refresh
              </button>
            </div>

            {/* Stats */}
            <div className="mb-7 grid grid-cols-2 gap-3 xl:grid-cols-4">
              {statCards.map((stat) => {
                const Icon = stat.icon;

                return (
                  <div
                    key={stat.label}
                    className={`${glassCard} rounded-2xl p-4`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs text-white/45">
                          {stat.label}
                        </p>
                        <p className="mt-2 truncate text-xl font-bold sm:text-2xl">
                          {stat.value}
                        </p>
                      </div>

                      <div className="rounded-xl bg-white/[0.06] p-3">
                        <Icon className={stat.color} size={20} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Security Note */}
            <div className={`${glassCard} mb-6 rounded-2xl p-4`}>
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-emerald-400/10 p-3">
                  <ShieldCheck
                    className="text-emerald-300"
                    size={20}
                  />
                </div>

                <div>
                  <p className="text-sm font-semibold">
                    Payment Records
                  </p>
                  <p className="text-xs text-white/45">
                    Your completed transactions are listed below.
                  </p>
                </div>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="mb-5 flex items-center gap-2 rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-300">
                <XCircle size={17} />
                {error}
              </div>
            )}

            {/* Search and Filter */}
            <div className={`${glassCard} mb-6 rounded-2xl p-4`}>
              <div className="flex flex-col gap-3 md:flex-row">
                <div className="relative flex-1">
                  <Search
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-white/35"
                  />

                  <input
                    type="text"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search crop or transaction ID..."
                    className="w-full rounded-xl border border-white/10 bg-black/10 py-3 pl-10 pr-4 text-sm text-white outline-none placeholder:text-white/30 focus:border-[#EAC47E]/40"
                  />
                </div>

                <div className="relative md:w-[210px]">
                  <Filter
                    size={16}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/40"
                  />

                  <select
                    value={filter}
                    onChange={(event) => setFilter(event.target.value)}
                    className="w-full appearance-none rounded-xl border border-white/10 bg-[#103B2B] py-3 pl-9 pr-4 text-sm text-white outline-none focus:border-[#EAC47E]/40"
                  >
                    <option value="all">All Payments</option>
                    <option value="successful">Successful</option>
                    <option value="pending">Pending</option>
                    <option value="failed">Failed</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Payments Heading */}
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold">
                  Transactions
                </h2>
                <p className="mt-1 text-xs text-white/40">
                  {pagination.total} payment records found
                </p>
              </div>
            </div>

            {/* Payment List */}
            {loading ? (
              <div
                className={`${glassCard} flex min-h-[220px] items-center justify-center rounded-2xl`}
              >
                <div className="text-center">
                  <Loader2
                    className="mx-auto animate-spin text-[#EAC47E]"
                    size={30}
                  />
                  <p className="mt-3 text-sm text-white/50">
                    Loading payment history...
                  </p>
                </div>
              </div>
            ) : filteredPayments.length === 0 ? (
              <div
                className={`${glassCard} flex min-h-[260px] flex-col items-center justify-center rounded-2xl px-5 text-center`}
              >
                <div className="mb-4 rounded-2xl bg-[#EAC47E]/10 p-4">
                  <Wallet className="text-[#EAC47E]" size={30} />
                </div>

                <h3 className="text-lg font-semibold">
                  {payments.length === 0
                    ? "No Payments Yet"
                    : "No Matching Payments"}
                </h3>

                <p className="mt-2 max-w-sm text-sm text-white/45">
                  {payments.length === 0
                    ? "Your completed payment transactions will appear here."
                    : "Try another search keyword or payment filter."}
                </p>

                {payments.length === 0 && (
                  <Link
                    href="/dashboard/user/orders"
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#EAC47E] px-5 py-2.5 text-sm font-semibold text-[#173525] transition hover:bg-[#f2d69d]"
                  >
                    View My Orders
                    <ArrowUpRight size={16} />
                  </Link>
                )}
              </div>
            ) : (
              <div className="mx-auto grid max-w-[1250px] gap-4 xl:grid-cols-3">
                {filteredPayments.map((payment) => {
                  const paymentStyle = getPaymentStyle(payment.status);
                  const StatusIcon = paymentStyle.icon;

                  return (
                    <article
                      key={payment._id || payment.tranId}
                      className={`${glassCard} rounded-2xl p-4 transition duration-300 hover:-translate-y-1 hover:border-[#EAC47E]/25`}
                    >
                      {/* Card Top */}
                      <div className="mb-4 flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="rounded-xl border border-[#EAC47E]/15 bg-[#EAC47E]/10 p-3">
                            <Receipt
                              className="text-[#EAC47E]"
                              size={21}
                            />
                          </div>

                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold">
                              {payment.cropName || "Harvest Payment"}
                            </p>
                            <p className="mt-1 truncate text-[10px] text-white/40">
                              {payment.tranId || "Transaction ID unavailable"}
                            </p>
                          </div>
                        </div>

                        <span
                          className={`shrink-0 rounded-full border px-2 py-1 text-[10px] font-medium ${paymentStyle.className}`}
                        >
                          {paymentStyle.label}
                        </span>
                      </div>

                      {/* Amount */}
                      <div className="mb-4 rounded-xl border border-white/[0.07] bg-black/[0.10] p-3">
                        <p className="text-[10px] text-white/40">
                          Payment Amount
                        </p>

                        <p className="mt-1 text-2xl font-bold text-[#EAC47E]">
                          {formatCurrency(
                            payment.amount,
                            payment.currency
                          )}
                        </p>
                      </div>

                      {/* Details */}
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs text-white/40">
                            Payment Method
                          </span>
                          <span className="max-w-[55%] truncate text-right text-xs font-medium">
                            {payment.cardType || "Online Payment"}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <span className="flex items-center gap-1.5 text-xs text-white/40">
                            <CalendarDays size={13} />
                            Date
                          </span>
                          <span className="text-right text-xs">
                            {formatDate(payment.createdAt)}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs text-white/40">
                            Order Reference
                          </span>
                          <span className="max-w-[55%] truncate text-right text-xs">
                            {payment.orderId
                              ? String(payment.orderId).slice(-8)
                              : "Not available"}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs text-white/40">
                            Transaction Status
                          </span>

                          <span className="flex items-center gap-1 text-xs text-emerald-300">
                            <StatusIcon size={13} />
                            {paymentStyle.label}
                          </span>
                        </div>
                      </div>

                      <div className="mt-4 border-t border-white/[0.08] pt-3">
                        <p className="text-[10px] text-white/35">
                          Transaction reference
                        </p>
                        <p className="mt-1 break-all text-[11px] text-white/60">
                          {payment.tranId || "Not available"}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Pagination */}
            {!loading && pagination.totalPages > 1 && (
              <div className={`${glassCard} mt-5 flex items-center justify-between gap-3 rounded-2xl p-3`}>
                <button
                  onClick={() => changePage(page - 1)}
                  disabled={page <= 1}
                  className="flex items-center gap-1 rounded-lg border border-white/10 px-3 py-2 text-xs text-white/70 transition hover:border-[#EAC47E]/30 hover:text-[#EAC47E] disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <ChevronLeft size={15} />
                  Previous
                </button>

                <p className="text-xs text-white/50">
                  Page <span className="font-semibold text-white">{page}</span>{" "}
                  of{" "}
                  <span className="font-semibold text-white">
                    {pagination.totalPages}
                  </span>
                </p>

                <button
                  onClick={() => changePage(page + 1)}
                  disabled={page >= pagination.totalPages}
                  className="flex items-center gap-1 rounded-lg border border-white/10 px-3 py-2 text-xs text-white/70 transition hover:border-[#EAC47E]/30 hover:text-[#EAC47E] disabled:cursor-not-allowed disabled:opacity-30"
                >
                  Next
                  <ChevronRight size={15} />
                </button>
              </div>
            )}

            {/* Footer */}
            <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5 text-xs text-white/35">
              <p>KrishiHaat · Buyer Payment History</p>

              <Link
                href="/dashboard/user/orders"
                className="inline-flex items-center gap-1 text-[#EAC47E] transition hover:text-white"
              >
                View Orders
                <ArrowUpRight size={13} />
              </Link>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
