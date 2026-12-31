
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
  ArrowUpRight,
  Search,
  CalendarDays,
  MapPin,
  Package,
  Truck,
  CheckCircle2,
  Clock3,
  XCircle,
  LogOut,
  Menu,
  X,
  Loader2,
  RefreshCw,
  Wallet,
  ChevronRight,
  Filter,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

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

const glassCard =
  "border border-white/10 bg-white/[0.055] backdrop-blur-xl shadow-[0_12px_40px_rgba(0,0,0,0.12)]";

const statusStyles = {
  pending: "border-amber-400/20 bg-amber-400/10 text-amber-300",
  confirmed: "border-blue-400/20 bg-blue-400/10 text-blue-300",
  processing: "border-sky-400/20 bg-sky-400/10 text-sky-300",
  dispatched: "border-purple-400/20 bg-purple-400/10 text-purple-300",
  delivered: "border-emerald-400/20 bg-emerald-400/10 text-emerald-300",
  cancelled: "border-red-400/20 bg-red-400/10 text-red-300",
};

const paymentStyles = {
  paid: "border-emerald-400/20 bg-emerald-400/10 text-emerald-300",
  unpaid: "border-amber-400/20 bg-amber-400/10 text-amber-300",
  failed: "border-red-400/20 bg-red-400/10 text-red-300",
  refunded: "border-blue-400/20 bg-blue-400/10 text-blue-300",
  refund_pending:
    "border-purple-400/20 bg-purple-400/10 text-purple-300",
};

function prettyStatus(value = "pending") {
  return String(value)
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatCurrency(value) {
  return `৳${Number(value || 0).toLocaleString("en-BD")}`;
}

function formatDate(value) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function getPaymentStatus(order) {
  return String(order?.paymentStatus || "unpaid").toLowerCase();
}

function getOrderStatus(order) {
  return String(order?.status || "pending").toLowerCase();
}

function getOrderTitle(order) {
  return (
    order?.batchTitle ||
    order?.title ||
    order?.cropName ||
    order?.batch?.title ||
    "Harvest Order"
  );
}

function getOrderImage(order) {
  return (
    order?.image ||
    order?.batchImage ||
    order?.batch?.image ||
    order?.crop?.image ||
    ""
  );
}

export default function BuyerOrdersPage() {
  const router = useRouter();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [paymentId, setPaymentId] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [currentYear, setCurrentYear] = useState("2026");

  const loadOrders = useCallback(async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await fetch(`${API_URL}/orders/my-orders`, {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load orders.");
      }

      setOrders(Array.isArray(data.orders) ? data.orders : []);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    setCurrentYear(String(new Date().getFullYear()));

    let active = true;

    const checkSession = async () => {
      try {
        const result = await authClient.getSession();
        const session = result?.data?.session;
        const user = result?.data?.user;

        if (!active) return;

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
          loadOrders();
        }
      } catch {
        if (active) {
          router.replace("/login");
        }
      }
    };

    checkSession();

    return () => {
      active = false;
    };
  }, [router, loadOrders]);

  const filteredOrders = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return orders.filter((order) => {
      const title = getOrderTitle(order).toLowerCase();
      const tranId = String(order?.tranId || "").toLowerCase();
      const district = String(
        order?.deliveryDistrict || order?.district || ""
      ).toLowerCase();

      const matchesSearch =
        !keyword ||
        title.includes(keyword) ||
        tranId.includes(keyword) ||
        district.includes(keyword);

      const status = getOrderStatus(order);
      const payment = getPaymentStatus(order);

      let matchesFilter = true;

      if (filter === "unpaid") {
        matchesFilter = payment === "unpaid" || payment === "failed";
      } else if (filter === "paid") {
        matchesFilter = payment === "paid";
      } else if (filter !== "all") {
        matchesFilter = status === filter;
      }

      return matchesSearch && matchesFilter;
    });
  }, [orders, search, filter]);

  const stats = useMemo(() => {
    return {
      total: orders.length,
      pending: orders.filter(
        (order) => getOrderStatus(order) === "pending"
      ).length,
      paid: orders.filter(
        (order) => getPaymentStatus(order) === "paid"
      ).length,
      unpaid: orders.filter((order) =>
        ["unpaid", "failed"].includes(getPaymentStatus(order))
      ).length,
      delivered: orders.filter(
        (order) => getOrderStatus(order) === "delivered"
      ).length,
    };
  }, [orders]);

  const handlePayment = async (orderId) => {
    if (!orderId) return;

    const confirmed = window.confirm(
      "Continue to payment for this order?"
    );

    if (!confirmed) return;

    try {
      setPaymentId(orderId);
      setError("");
      setSuccess("");

      const response = await fetch(`${API_URL}/payments/initiate`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ orderId }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Payment could not be initiated.");
      }

      if (!data.paymentUrl) {
        throw new Error("Payment URL was not returned by the server.");
      }

      window.location.href = data.paymentUrl;
    } catch (err) {
      setError(err.message || "Payment failed.");
      setPaymentId("");
    }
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
      label: "Total Orders",
      value: stats.total,
      icon: ShoppingBag,
      color: "text-[#EAC47E]",
    },
    {
      label: "Pending",
      value: stats.pending,
      icon: Clock3,
      color: "text-amber-300",
    },
    {
      label: "Paid Orders",
      value: stats.paid,
      icon: CheckCircle2,
      color: "text-emerald-300",
    },
    {
      label: "Unpaid",
      value: stats.unpaid,
      icon: Wallet,
      color: "text-orange-300",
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
                  item.href === "/dashboard/user/orders";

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
                <Sprout size={17} />
                <span className="text-sm font-semibold">
                  Farm to Home
                </span>
              </div>
              <p className="text-xs leading-5 text-white/45">
                Fresh harvest, directly from local farmers.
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
              © {currentYear} KrishiHaat
            </p>
          </div>
        </aside>

        {/* Mobile overlay */}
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
                  <ShoppingBag size={14} />
                  <span>Buyer Dashboard</span>
                  <ChevronRight size={13} />
                  <span className="text-white/50">My Orders</span>
                </div>

                <h1 className="text-2xl font-bold sm:text-3xl">
                  My Orders
                </h1>

                <p className="mt-1 text-sm text-white/45">
                  Track your harvest orders and payment status.
                </p>
              </div>

              <button
                onClick={() => loadOrders(true)}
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
                      <div>
                        <p className="text-xs text-white/45">
                          {stat.label}
                        </p>
                        <p className="mt-2 text-2xl font-bold">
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

            {/* Delivered Summary */}
            <div className={`${glassCard} mb-6 rounded-2xl p-4`}>
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-emerald-400/10 p-3">
                  <Truck className="text-emerald-300" size={20} />
                </div>

                <div>
                  <p className="text-sm font-semibold">
                    Successfully Delivered
                  </p>
                  <p className="text-xs text-white/45">
                    {stats.delivered} orders delivered to you.
                  </p>
                </div>

                <span className="ml-auto text-xl font-bold text-emerald-300">
                  {stats.delivered}
                </span>
              </div>
            </div>

            {/* Error / Success */}
            {error && (
              <div className="mb-5 flex items-center gap-2 rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-300">
                <XCircle size={17} />
                {error}
              </div>
            )}

            {success && (
              <div className="mb-5 rounded-xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-300">
                {success}
              </div>
            )}

            {/* Search and Filters */}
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
                    placeholder="Search by crop, order ID or district..."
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
                    <option value="all">All Orders</option>
                    <option value="unpaid">Unpaid</option>
                    <option value="paid">Paid</option>
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="processing">Processing</option>
                    <option value="dispatched">Dispatched</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Orders Header */}
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold">Your Orders</h2>
                <p className="mt-1 text-xs text-white/40">
                  Showing {filteredOrders.length} of {orders.length} orders
                </p>
              </div>
            </div>

            {/* Loading */}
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
                    Loading your orders...
                  </p>
                </div>
              </div>
            ) : filteredOrders.length === 0 ? (
              /* Empty State */
              <div
                className={`${glassCard} flex min-h-[260px] flex-col items-center justify-center rounded-2xl px-5 text-center`}
              >
                <div className="mb-4 rounded-2xl bg-[#EAC47E]/10 p-4">
                  <Package className="text-[#EAC47E]" size={30} />
                </div>

                <h3 className="text-lg font-semibold">
                  {orders.length === 0
                    ? "No Orders Yet"
                    : "No Matching Orders"}
                </h3>

                <p className="mt-2 max-w-sm text-sm text-white/45">
                  {orders.length === 0
                    ? "You haven't placed any harvest orders yet. Explore available crops and pre-order fresh harvest."
                    : "Try changing your search or filter to find your orders."}
                </p>

                {orders.length === 0 && (
                  <Link
                    href="/crops"
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#EAC47E] px-5 py-2.5 text-sm font-semibold text-[#173525] transition hover:bg-[#f2d69d]"
                  >
                    Explore Crops
                    <ArrowUpRight size={16} />
                  </Link>
                )}
              </div>
            ) : (
              /* Compact Orders Grid */
              <div className="mx-auto grid max-w-[1250px] gap-4 xl:grid-cols-3">
                {filteredOrders.map((order) => {
                  const orderStatus = getOrderStatus(order);
                  const paymentStatus = getPaymentStatus(order);
                  const image = getOrderImage(order);
                  const title = getOrderTitle(order);

                  const quantity =
                    order?.quantityKg ??
                    order?.quantity ??
                    order?.totalKg ??
                    0;

                  const total =
                    order?.totalAmount ??
                    order?.totalPrice ??
                    order?.total ??
                    0;

                  const unitPrice =
                    order?.pricePerKg ??
                    order?.batch?.pricePerKg ??
                    0;

                  const deliveryCharge =
                    order?.deliveryCharge ?? 0;

                  const district =
                    order?.deliveryDistrict ||
                    order?.district ||
                    "Not specified";

                  const orderDate =
                    order?.createdAt || order?.orderDate;

                  const orderId = order?._id;

                  return (
                    <article
                      key={orderId}
                      className={`${glassCard} overflow-hidden rounded-2xl transition duration-300 hover:-translate-y-1 hover:border-[#EAC47E]/25 hover:shadow-[0_15px_40px_rgba(0,0,0,0.2)]`}
                    >
                      {/* Card Header */}
                      <div className="flex items-center gap-3 border-b border-white/[0.08] p-3">
                        <div className="h-[100px] w-[112px] shrink-0 overflow-hidden rounded-xl border border-white/10 bg-white/[0.06] sm:h-[112px] sm:w-[130px]">
                          {image ? (
                            <img
                              src={image}
                              alt={title}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center">
                              <Sprout
                                size={32}
                                className="text-[#EAC47E]/70"
                              />
                            </div>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="mb-2 flex flex-wrap gap-1.5">
                            <span
                              className={`rounded-full border px-2 py-1 text-[10px] font-medium ${
                                statusStyles[orderStatus] ||
                                statusStyles.pending
                              }`}
                            >
                              {prettyStatus(orderStatus)}
                            </span>
                          </div>

                          <h3 className="line-clamp-2 text-sm font-semibold leading-5 text-white">
                            {title}
                          </h3>

                          <p className="mt-2 truncate text-[11px] text-white/40">
                            Order ID: {String(orderId || "").slice(-8)}
                          </p>
                        </div>
                      </div>

                      {/* Card Details */}
                      <div className="space-y-3 p-3">
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <p className="mb-1 flex items-center gap-1 text-[10px] text-white/40">
                              <Package size={12} />
                              Quantity
                            </p>
                            <p className="text-sm font-semibold">
                              {quantity} kg
                            </p>
                          </div>

                          <div>
                            <p className="mb-1 flex items-center gap-1 text-[10px] text-white/40">
                              <Wallet size={12} />
                              Total Amount
                            </p>
                            <p className="text-sm font-semibold text-[#EAC47E]">
                              {formatCurrency(total)}
                            </p>
                          </div>

                          <div>
                            <p className="mb-1 flex items-center gap-1 text-[10px] text-white/40">
                              <CalendarDays size={12} />
                              Order Date
                            </p>
                            <p className="text-xs font-medium">
                              {formatDate(orderDate)}
                            </p>
                          </div>

                          <div>
                            <p className="mb-1 flex items-center gap-1 text-[10px] text-white/40">
                              <MapPin size={12} />
                              District
                            </p>
                            <p className="truncate text-xs font-medium">
                              {district}
                            </p>
                          </div>
                        </div>

                        <div className="rounded-xl border border-white/[0.07] bg-black/[0.10] p-3">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-white/45">
                              Price per kg
                            </span>
                            <span>{formatCurrency(unitPrice)}</span>
                          </div>

                          <div className="mt-2 flex items-center justify-between text-xs">
                            <span className="text-white/45">
                              Delivery Charge
                            </span>
                            <span>{formatCurrency(deliveryCharge)}</span>
                          </div>
                        </div>

                        {/* Payment Status */}
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs text-white/45">
                            Payment Status
                          </span>

                          <span
                            className={`rounded-full border px-2.5 py-1 text-[10px] font-medium ${
                              paymentStyles[paymentStatus] ||
                              paymentStyles.unpaid
                            }`}
                          >
                            {prettyStatus(paymentStatus)}
                          </span>
                        </div>

                        {order?.tranId && (
                          <p className="truncate text-[10px] text-white/35">
                            Transaction ID: {order.tranId}
                          </p>
                        )}

                        {/* Actions */}
                        {paymentStatus !== "paid" &&
                          !["cancelled", "refunded"].includes(
                            orderStatus
                          ) && (
                            <button
                              onClick={() => handlePayment(orderId)}
                              disabled={paymentId === orderId}
                              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#EAC47E] px-4 py-2.5 text-xs font-bold text-[#173525] transition hover:bg-[#f2d69d] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              {paymentId === orderId ? (
                                <>
                                  <Loader2
                                    size={15}
                                    className="animate-spin"
                                  />
                                  Processing...
                                </>
                              ) : (
                                <>
                                  <CreditCard size={15} />
                                  Pay Now
                                  <ArrowUpRight size={14} />
                                </>
                              )}
                            </button>
                          )}

                        {paymentStatus === "paid" && (
                          <div className="flex items-center justify-center gap-2 rounded-xl border border-emerald-400/20 bg-emerald-400/[0.07] py-2.5 text-xs font-medium text-emerald-300">
                            <CheckCircle2 size={15} />
                            Payment Completed
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Bottom Note */}
            <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5 text-xs text-white/35">
              <p>Manage and track your harvest orders.</p>

              <Link
                href="/dashboard/user/payments"
                className="inline-flex items-center gap-1 text-[#EAC47E] transition hover:text-white"
              >
                View Payments
                <ArrowUpRight size={13} />
              </Link>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
