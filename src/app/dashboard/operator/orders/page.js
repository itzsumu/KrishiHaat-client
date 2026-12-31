
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Layers3,
  ShoppingBag,
  Search,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  Clock3,
  Package,
  UserRound,
  Mail,
  Phone,
  MapPin,
  CalendarDays,
  Banknote,
  Filter,
  ClipboardList,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const formatDate = (date) => {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsedDate);
};

const formatMoney = (amount) => {
  return `৳${Number(amount || 0).toLocaleString("en-BD")}`;
};

const getStatusStyle = (status) => {
  const styles = {
    pending: "border-amber-400/20 bg-amber-400/10 text-amber-300",
    confirmed: "border-blue-400/20 bg-blue-400/10 text-blue-300",
    dispatched: "border-purple-400/20 bg-purple-400/10 text-purple-300",
    delivered: "border-emerald-400/20 bg-emerald-400/10 text-emerald-300",
    cancelled: "border-red-400/20 bg-red-400/10 text-red-300",
  };

  return styles[status] || "border-white/10 bg-white/5 text-white/60";
};

const getPaymentStyle = (status) => {
  const styles = {
    paid: "border-emerald-400/20 bg-emerald-400/10 text-emerald-300",
    unpaid: "border-amber-400/20 bg-amber-400/10 text-amber-300",
    refund_pending:
      "border-orange-400/20 bg-orange-400/10 text-orange-300",
    refunded: "border-blue-400/20 bg-blue-400/10 text-blue-300",
  };

  return styles[status] || "border-white/10 bg-white/5 text-white/60";
};

export default function OperatorOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [currentYear, setCurrentYear] = useState("2026");

  const fetchOrders = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await fetch(
        `${API_URL}/orders/operator-orders`,
        {
          credentials: "include",
          cache: "no-store",
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Could not load customer orders."
        );
      }

      const sortedOrders = (data.orders || []).sort(
        (a, b) =>
          new Date(b.createdAt || 0) -
          new Date(a.createdAt || 0)
      );

      setOrders(sortedOrders);
    } catch (err) {
      setError(
        err.message || "Something went wrong while loading orders."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    setCurrentYear(String(new Date().getFullYear()));
    fetchOrders();
  }, []);

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();

    return orders.filter((order) => {
      const matchesSearch =
        !query ||
        [
          order.buyerName,
          order.buyerEmail,
          order.buyerPhone,
          order.batchTitle,
          order.cropName,
          order.tranId,
          order.deliveryDistrict,
        ]
          .filter(Boolean)
          .some((value) =>
            String(value).toLowerCase().includes(query)
          );

      const matchesStatus =
        statusFilter === "all" ||
        order.status === statusFilter;

      const matchesPayment =
        paymentFilter === "all" ||
        order.paymentStatus === paymentFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesPayment
      );
    });
  }, [orders, search, statusFilter, paymentFilter]);

  const totalOrders = orders.length;

  const paidOrders = orders.filter(
    (order) => order.paymentStatus === "paid"
  ).length;

  const pendingOrders = orders.filter(
    (order) => order.status === "pending"
  ).length;

  const totalRevenue = orders
    .filter((order) => order.paymentStatus === "paid")
    .reduce(
      (total, order) =>
        total + Number(order.totalAmount || 0),
      0
    );

  return (
    <main className="min-h-screen bg-[#0B3023] text-white">

      {/* Operator Orders Header */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0B3023]/95 backdrop-blur-xl">
        <div className="flex min-h-[90px] items-center justify-between gap-3 px-5 sm:px-8 lg:px-10">

          <div className="flex min-w-0 items-center gap-3 sm:gap-4">

            <Link
              href="/dashboard/operator"
              aria-label="Back to Operator Dashboard"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 text-white transition hover:border-[#D6B56D] hover:bg-white/5 hover:text-[#D6B56D]"
            >
              <ArrowLeft size={21} />
            </Link>

            <div className="min-w-0">
              <p className="mb-1 text-xs font-medium text-white/40">
                Operator / Workspace
              </p>

              <h1 className="truncate text-lg font-bold tracking-tight sm:text-2xl">
                Customer Orders
              </h1>
            </div>

          </div>

          <Link
            href="/dashboard/operator/my-batches"
            className="flex shrink-0 items-center gap-2 rounded-xl border border-white/10 px-3 py-3 text-xs font-semibold text-white transition hover:border-[#D6B56D] hover:bg-white/5 hover:text-[#D6B56D] sm:px-5 sm:text-sm"
          >
            <Layers3 size={19} />
            <span>My Batches</span>
          </Link>

        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-9 sm:px-8 lg:px-10 lg:py-12">

        {/* Introduction */}
        <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-[#D6B56D]">
              Order Management
            </p>

            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Your Customer Orders
            </h2>

            <p className="mt-3 max-w-2xl text-sm leading-7 text-white/55">
              Keep track of customer purchases, payment information
              and harvest order progress in one place.
            </p>
          </div>

          <button
            type="button"
            onClick={() => fetchOrders(true)}
            disabled={refreshing || loading}
            className="flex w-fit items-center justify-center gap-2 rounded-xl border border-white/10 px-5 py-3 text-sm font-medium text-white/75 transition hover:border-[#D6B56D] hover:text-[#D6B56D] disabled:opacity-50"
          >
            {refreshing ? (
              <LoaderCircle size={17} className="animate-spin" />
            ) : (
              <RefreshCw size={17} />
            )}
            Refresh Orders
          </button>

        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-400/20 bg-red-500/10 p-4 text-sm text-red-200">
            <AlertCircle size={20} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Summary Cards */}
        <section className="mb-9 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

          <div className="rounded-2xl border border-white/10 bg-white/[0.045] p-5 shadow-xl shadow-black/5 backdrop-blur-xl">
            <div className="flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#D6B56D]/10 text-[#D6B56D]">
                <ShoppingBag size={21} />
              </div>
              <span className="text-xs text-white/35">All time</span>
            </div>

            <p className="mt-5 text-3xl font-bold">
              {loading ? "—" : totalOrders}
            </p>

            <p className="mt-1 text-sm text-white/45">
              Total Orders
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.045] p-5 shadow-xl shadow-black/5 backdrop-blur-xl">
            <div className="flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-300">
                <CheckCircle2 size={21} />
              </div>
              <span className="text-xs text-white/35">Payments</span>
            </div>

            <p className="mt-5 text-3xl font-bold">
              {loading ? "—" : paidOrders}
            </p>

            <p className="mt-1 text-sm text-white/45">
              Paid Orders
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.045] p-5 shadow-xl shadow-black/5 backdrop-blur-xl">
            <div className="flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-400/10 text-amber-300">
                <Clock3 size={21} />
              </div>
              <span className="text-xs text-white/35">Awaiting action</span>
            </div>

            <p className="mt-5 text-3xl font-bold">
              {loading ? "—" : pendingOrders}
            </p>

            <p className="mt-1 text-sm text-white/45">
              Pending Orders
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.045] p-5 shadow-xl shadow-black/5 backdrop-blur-xl">
            <div className="flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-400/10 text-blue-300">
                <Banknote size={21} />
              </div>
              <span className="text-xs text-white/35">Paid orders only</span>
            </div>

            <p className="mt-5 text-2xl font-bold">
              {loading ? "—" : formatMoney(totalRevenue)}
            </p>

            <p className="mt-1 text-sm text-white/45">
              Paid Order Value
            </p>
          </div>

        </section>

        {/* Search and Filters */}
        <section className="mb-6 rounded-2xl border border-white/10 bg-white/[0.035] p-4 sm:p-5">

          <div className="flex flex-col gap-4 lg:flex-row lg:items-center">

            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-white/35"
              />

              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search customer, batch, email or transaction..."
                className="w-full rounded-xl border border-white/10 bg-[#061F17] py-3.5 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-[#D6B56D]"
              />
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">

              <div className="relative">
                <Filter
                  size={16}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/40"
                />

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full appearance-none rounded-xl border border-white/10 bg-[#061F17] py-3.5 pl-9 pr-8 text-sm text-white outline-none focus:border-[#D6B56D] sm:min-w-[155px]"
                >
                  <option value="all">All Order Status</option>
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="dispatched">Dispatched</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <select
                value={paymentFilter}
                onChange={(e) => setPaymentFilter(e.target.value)}
                className="rounded-xl border border-white/10 bg-[#061F17] px-4 py-3.5 text-sm text-white outline-none focus:border-[#D6B56D] sm:min-w-[145px]"
              >
                <option value="all">All Payments</option>
                <option value="paid">Paid</option>
                <option value="unpaid">Unpaid</option>
                <option value="refund_pending">Refund Pending</option>
                <option value="refunded">Refunded</option>
              </select>

            </div>

          </div>

          <p className="mt-3 text-xs text-white/35">
            Showing {filteredOrders.length} of {orders.length} orders
          </p>

        </section>

        {/* Orders List */}
        <section>

          <div className="mb-5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D6B56D]/10 text-[#D6B56D]">
                <ClipboardList size={21} />
              </div>

              <div>
                <h3 className="font-semibold">
                  Order Records
                </h3>
                <p className="mt-1 text-xs text-white/40">
                  Latest customer orders appear first.
                </p>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-white/10 bg-white/[0.035]">
              <LoaderCircle
                size={35}
                className="animate-spin text-[#D6B56D]"
              />
              <p className="mt-4 text-sm text-white/50">
                Loading customer orders...
              </p>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-white/10 bg-white/[0.035] px-5 text-center">

              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#D6B56D]/10 text-[#D6B56D]">
                <ShoppingBag size={28} />
              </div>

              <h3 className="mt-5 text-lg font-semibold">
                {orders.length === 0
                  ? "No Customer Orders Yet"
                  : "No Matching Orders"}
              </h3>

              <p className="mt-2 max-w-md text-sm leading-6 text-white/45">
                {orders.length === 0
                  ? "When customers place orders for your harvest batches, they will appear here."
                  : "Try changing your search keyword or filters to find the orders."}
              </p>

              {(search ||
                statusFilter !== "all" ||
                paymentFilter !== "all") && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setStatusFilter("all");
                    setPaymentFilter("all");
                  }}
                  className="mt-5 rounded-xl border border-[#D6B56D]/30 px-5 py-2.5 text-sm font-medium text-[#D6B56D] transition hover:bg-[#D6B56D]/10"
                >
                  Clear Filters
                </button>
              )}

            </div>
          ) : (
            <div className="space-y-4">

              {filteredOrders.map((order) => (
                <article
                  key={order._id}
                  className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.045] shadow-xl shadow-black/5 backdrop-blur-xl transition hover:border-[#D6B56D]/25"
                >

                  {/* Order Header */}
                  <div className="flex flex-col justify-between gap-3 border-b border-white/10 px-5 py-4 sm:flex-row sm:items-center sm:px-6">

                    <div>
                      <p className="text-xs text-white/40">
                        Order Reference
                      </p>

                      <p className="mt-1 break-all text-sm font-semibold text-[#E8CB8D]">
                        #{order._id}
                      </p>

                      <p className="mt-1 text-xs text-white/35">
                        Placed on {formatDate(order.createdAt)}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">

                      <span
                        className={`rounded-full border px-3 py-1.5 text-xs font-semibold capitalize ${getStatusStyle(order.status)}`}
                      >
                        {String(order.status || "pending").replaceAll("_", " ")}
                      </span>

                      <span
                        className={`rounded-full border px-3 py-1.5 text-xs font-semibold capitalize ${getPaymentStyle(order.paymentStatus)}`}
                      >
                        {String(order.paymentStatus || "unpaid").replaceAll("_", " ")}
                      </span>

                    </div>

                  </div>

                  <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-[1.15fr_1fr_0.9fr]">

                    {/* Customer Information */}
                    <div>

                      <p className="mb-4 text-xs font-semibold uppercase tracking-[0.15em] text-white/40">
                        Customer Information
                      </p>

                      <div className="flex items-center gap-3">

                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#D6B56D]/20 bg-[#D6B56D]/10 text-[#D6B56D]">
                          <UserRound size={20} />
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold">
                            {order.buyerName || "Customer"}
                          </p>
                          <p className="mt-1 truncate text-xs text-white/40">
                            Buyer
                          </p>
                        </div>

                      </div>

                      <div className="mt-4 space-y-3">

                        <div className="flex items-start gap-2.5 text-xs text-white/55">
                          <Mail size={15} className="mt-0.5 shrink-0 text-[#D6B56D]" />
                          <span className="break-all">
                            {order.buyerEmail || "No email provided"}
                          </span>
                        </div>

                        {order.buyerPhone && (
                          <div className="flex items-center gap-2.5 text-xs text-white/55">
                            <Phone size={15} className="shrink-0 text-[#D6B56D]" />
                            {order.buyerPhone}
                          </div>
                        )}

                        {(order.deliveryAddress || order.deliveryDistrict) && (
                          <div className="flex items-start gap-2.5 text-xs leading-5 text-white/55">
                            <MapPin size={15} className="mt-0.5 shrink-0 text-[#D6B56D]" />
                            <span>
                              {[order.deliveryAddress, order.deliveryDistrict]
                                .filter(Boolean)
                                .join(", ")}
                            </span>
                          </div>
                        )}

                      </div>

                    </div>

                    {/* Harvest Information */}
                    <div className="border-t border-white/10 pt-5 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">

                      <p className="mb-4 text-xs font-semibold uppercase tracking-[0.15em] text-white/40">
                        Harvest Information
                      </p>

                      <div className="flex items-center gap-3">

                        <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[#061F17]">
                          {order.image ? (
                            <img
                              src={order.image}
                              alt={order.cropName || "Harvest"}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <Package
                              size={21}
                              className="text-[#D6B56D]"
                            />
                          )}
                        </div>

                        <div className="min-w-0">
                          <p className="text-sm font-semibold">
                            {order.cropName || "Harvest Crop"}
                          </p>
                          <p className="mt-1 line-clamp-2 text-xs text-white/45">
                            {order.batchTitle || "Harvest Batch"}
                          </p>
                        </div>

                      </div>

                      <div className="mt-4 space-y-3">

                        <div className="flex items-center gap-2.5 text-xs text-white/55">
                          <Package size={15} className="text-[#D6B56D]" />
                          Quantity:{" "}
                          <span className="font-semibold text-white">
                            {order.quantityKg || 0} KG
                          </span>
                        </div>

                        <div className="flex items-center gap-2.5 text-xs text-white/55">
                          <Banknote size={15} className="text-[#D6B56D]" />
                          Price:{" "}
                          <span className="font-semibold text-white">
                            {formatMoney(order.pricePerKg)} / KG
                          </span>
                        </div>

                        {order.harvestDate && (
                          <div className="flex items-center gap-2.5 text-xs text-white/55">
                            <CalendarDays size={15} className="text-[#D6B56D]" />
                            Harvest: {formatDate(order.harvestDate)}
                          </div>
                        )}

                      </div>

                    </div>

                    {/* Payment Information */}
                    <div className="border-t border-white/10 pt-5 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">

                      <p className="mb-4 text-xs font-semibold uppercase tracking-[0.15em] text-white/40">
                        Payment Summary
                      </p>

                      <div className="space-y-3">

                        <div className="flex justify-between gap-3 text-xs text-white/50">
                          <span>Product Amount</span>
                          <span className="text-white">
                            {formatMoney(
                              Number(order.quantityKg || 0) *
                              Number(order.pricePerKg || 0)
                            )}
                          </span>
                        </div>

                        <div className="flex justify-between gap-3 text-xs text-white/50">
                          <span>Delivery Charge</span>
                          <span className="text-white">
                            {formatMoney(order.deliveryCharge)}
                          </span>
                        </div>

                        <div className="border-t border-white/10 pt-3">
                          <div className="flex items-center justify-between gap-3">
                            <span className="text-sm font-semibold">
                              Total Amount
                            </span>
                            <span className="text-xl font-bold text-[#E8CB8D]">
                              {formatMoney(order.totalAmount)}
                            </span>
                          </div>
                        </div>

                      </div>

                      {order.tranId && (
                        <div className="mt-5 rounded-xl border border-white/10 bg-[#061F17] p-3">
                          <p className="text-[10px] uppercase tracking-wider text-white/35">
                            Transaction ID
                          </p>
                          <p className="mt-1 break-all text-xs font-medium text-white/65">
                            {order.tranId}
                          </p>
                        </div>
                      )}

                    </div>

                  </div>

                </article>
              ))}

            </div>
          )}

        </section>

        {/* Footer */}
        <footer className="mt-12 border-t border-white/10 py-6 text-center text-xs text-white/35">
          © {currentYear} KrishiHaat. Growing together, delivering freshness.
        </footer>

      </div>
    </main>
  );
}
