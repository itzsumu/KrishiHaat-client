
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Sprout,
  LayoutDashboard,
  ShoppingBag,
  CreditCard,
  UserRound,
  Search,
  ArrowUpRight,
  ArrowRight,
  Package,
  Clock3,
  CheckCircle2,
  Leaf,
  LogOut,
  Menu,
  X,
  MapPin,
  Loader2,
  House,
  Crown,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const navigation = [
  { label: "Overview", href: "/dashboard/user", icon: LayoutDashboard },
  { label: "My Orders", href: "/dashboard/user/orders", icon: ShoppingBag },
  { label: "Payments", href: "/dashboard/user/payments", icon: CreditCard },
  { label: "My Profile", href: "/dashboard/profile", icon: UserRound },
];

const formatCurrency = (amount) =>
  `৳${Number(amount || 0).toLocaleString("en-BD")}`;

const formatDate = (date) => {
  if (!date) return "Not scheduled";

  return new Date(date).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const glassCard =
  "border border-white/20 bg-white/[0.10] shadow-[0_12px_35px_rgba(0,0,0,0.16)] backdrop-blur-2xl";

const glassHover =
  "transition-all duration-300 hover:-translate-y-1 hover:border-white/30 hover:bg-white/[0.15] hover:shadow-[0_18px_40px_rgba(0,0,0,0.22)]";

export default function BuyerDashboard() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [orders, setOrders] = useState([]);
  const [batches, setBatches] = useState([]);
  const [loadingData, setLoadingData] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      router.replace("/login");
      return;
    }

    if (session.user.role === "operator") {
      router.replace("/dashboard/operator");
      return;
    }

    if (session.user.role === "admin") {
      router.replace("/dashboard/admin");
      return;
    }

    const loadDashboard = async () => {
      try {
        setLoadingData(true);
        setError("");

        const [ordersResponse, batchesResponse] = await Promise.all([
          fetch(`${API_URL}/orders/my-orders`, {
            credentials: "include",
          }),
          fetch(`${API_URL}/batches`, {
            credentials: "include",
          }),
        ]);

        const ordersData = await ordersResponse.json();
        const batchesData = await batchesResponse.json();

        if (!ordersResponse.ok) {
          throw new Error(
            ordersData.message || "Could not load your orders."
          );
        }

        setOrders(ordersData.orders || []);
        setBatches(batchesData.batches || []);
      } catch (err) {
        setError(err.message || "Failed to load dashboard information.");
      } finally {
        setLoadingData(false);
      }
    };

    loadDashboard();
  }, [session, isPending, router]);

  const handleLogout = async () => {
    await authClient.signOut();
    router.replace("/login");
    router.refresh();
  };

  if (isPending || !session?.user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B3023]">
        <Loader2 className="animate-spin text-[#EAC47E]" size={32} />
      </div>
    );
  }

  const user = session.user;

  const paidOrders = orders.filter(
    (order) => order.paymentStatus === "paid"
  );

  const pendingOrders = orders.filter(
    (order) =>
      order.status === "pending" || order.paymentStatus === "unpaid"
  );

  const totalSpent = paidOrders.reduce(
    (total, order) => total + Number(order.totalAmount || 0),
    0
  );

  const recentOrders = [...orders]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  const stats = [
    {
      label: "Total Orders",
      value: orders.length,
      icon: ShoppingBag,
      detail: "Orders placed",
      color: "bg-white/10 text-[#BDE5C8]",
    },
    {
      label: "Paid Orders",
      value: paidOrders.length,
      icon: CheckCircle2,
      detail: "Successfully paid",
      color: "bg-[#EAC47E]/15 text-[#EAC47E]",
    },
    {
      label: "Pending Orders",
      value: pendingOrders.length,
      icon: Clock3,
      detail: "Awaiting payment",
      color: "bg-white/10 text-[#F2C6A8]",
    },
    {
      label: "Total Spent",
      value: formatCurrency(totalSpent),
      icon: CreditCard,
      detail: "Paid order value",
      color: "bg-white/10 text-[#D8D0F3]",
    },
  ];

  return (
    <div className="min-h-screen bg-[#0B3023] text-white">
      {/* Mobile Header */}
      <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-white/15 bg-[#092A1F]/90 px-5 shadow-lg backdrop-blur-2xl lg:hidden">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-[#EAC47E]">
            <Sprout size={22} />
          </span>

          <span className="text-lg font-extrabold tracking-tight">
            KrishiHaat<span className="text-[#EAC47E]">.</span>
          </span>
        </Link>

        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="rounded-xl border border-white/15 bg-white/10 p-2.5 text-white transition hover:bg-white/20"
          aria-label="Toggle navigation"
        >
          {sidebarOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
      </header>

      <div className="flex min-h-screen">
        {/* Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-40 flex w-[270px] flex-col border-r border-white/15 bg-[#092A1F]/95 shadow-[8px_0_35px_rgba(0,0,0,0.2)] backdrop-blur-2xl transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          {/* Brand */}
          <div className="flex h-[88px] items-center gap-3 border-b border-white/15 px-7">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-[#EAC47E] shadow-lg">
              <Sprout size={25} />
            </div>

            <div>
              <p className="text-xl font-extrabold tracking-tight text-white">
                KrishiHaat<span className="text-[#EAC47E]">.</span>
              </p>

              <p className="mt-0.5 text-[9px] font-bold tracking-[2.3px] text-white/45">
                FARM TO HOME
              </p>
            </div>
          </div>

          {/* Navigation */}
          <div className="px-5 pt-8">
            <p className="mb-4 px-3 text-[9px] font-extrabold tracking-[2.5px] text-white/40">
              YOUR WORKSPACE
            </p>

            <nav className="space-y-2">
              {navigation.map((item) => {
                const Icon = item.icon;
                const active = item.href === "/dashboard/user";

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`group relative flex items-center gap-3 rounded-xl border px-4 py-3.5 text-[12px] font-bold transition-all duration-300 ${
                      active
                        ? "border-white/20 bg-white/[0.15] text-white shadow-lg shadow-black/10"
                        : "border-transparent text-white/60 hover:border-white/10 hover:bg-white/[0.09] hover:text-white"
                    }`}
                  >
                    <Icon size={17} strokeWidth={active ? 2.3 : 1.8} />

                    {item.label}

                    {active && (
                      <ArrowUpRight
                        size={15}
                        className="ml-auto text-[#EAC47E]"
                      />
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Explore Card */}
          <div className="mt-auto px-5">
            <div className={`relative overflow-hidden rounded-2xl p-5 ${glassCard}`}>
              <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full border border-white/10" />
              <div className="pointer-events-none absolute -right-3 -top-3 h-14 w-14 rounded-full border border-[#EAC47E]/15" />

              <div className="relative mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAC47E]/15 text-[#EAC47E]">
                <Leaf size={20} />
              </div>

              <p className="relative text-[13px] font-extrabold tracking-tight text-white">
                Fresh from the farm
              </p>

              <p className="relative mt-2 text-[10px] leading-5 text-white/60">
                Discover seasonal harvests from local farmers.
              </p>

              <Link
                href="/batches"
                onClick={() => setSidebarOpen(false)}
                className="relative mt-4 inline-flex items-center gap-2 text-[10px] font-extrabold text-[#EAC47E] transition hover:gap-3 hover:text-white"
              >
                Explore harvests <ArrowRight size={13} />
              </Link>
            </div>

            {/* Back to Website */}
            <Link
              href="/"
              onClick={() => setSidebarOpen(false)}
              className={`mt-4 flex w-full items-center gap-3 rounded-xl px-4 py-3.5 text-[11px] font-bold text-white/80 ${glassCard} ${glassHover}`}
            >
              <House size={17} />
              Back to Website
              <ArrowUpRight size={14} className="ml-auto text-[#EAC47E]" />
            </Link>

            {/* Sign Out */}
            <button
              onClick={handleLogout}
              className="mb-5 mt-2 flex w-full items-center gap-3 rounded-xl border border-transparent px-4 py-3 text-[11px] font-bold text-[#F0B5A6] transition hover:border-white/10 hover:bg-white/10 hover:text-white"
            >
              <LogOut size={17} />
              Sign Out
            </button>
          </div>
        </aside>

        {/* Mobile Overlay */}
        {sidebarOpen && (
          <button
            className="fixed inset-0 z-30 bg-black/45 backdrop-blur-[3px] lg:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation"
          />
        )}

        {/* Main Content */}
        <main className="min-w-0 flex-1 px-5 py-7 sm:px-8 lg:px-10 lg:py-10">
          {/* Top Bar */}
          <div className="mb-9 flex items-center justify-between gap-4">
            <div>
              <p className="text-[10px] font-semibold tracking-wide text-white/45">
                Dashboard <span className="mx-1 text-[#EAC47E]">/</span> Overview
              </p>

              <h1 className="mt-2 text-2xl font-extrabold tracking-[-0.8px] text-white sm:text-3xl">
                Buyer Dashboard
              </h1>

              <p className="mt-1 text-[11px] text-white/50">
                Your personal harvest overview
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Link
                href="/batches"
                className="hidden items-center gap-2 rounded-xl border border-white/20 bg-white/[0.09] px-5 py-3 text-[10px] font-bold text-white shadow-md backdrop-blur-xl transition hover:-translate-y-0.5 hover:bg-white/[0.16] sm:flex"
              >
                <Search size={14} />
                Explore Harvests
              </Link>

              <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#EAC47E]/40 bg-white/10 text-sm font-extrabold text-[#EAC47E] shadow-lg backdrop-blur-xl">
                {user.name?.charAt(0)?.toUpperCase() || "U"}
              </div>
            </div>
          </div>

          {/* Welcome Banner - Blended Harvest Image */}
          <section className="relative isolate mb-9 min-h-[330px] overflow-hidden rounded-[28px] border border-white/20 bg-gradient-to-br from-[#18563B] via-[#12442F] to-[#092A1F] shadow-[0_20px_60px_rgba(0,0,0,0.25)] sm:min-h-[350px]">
            {/* Harvest Image */}
            <div className="absolute inset-y-0 right-0 w-full overflow-hidden sm:w-[68%]">
              <img
                src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=90"
                alt="Fresh vegetables from local farms"
                className="h-full w-full object-cover object-center opacity-80"
              />

              {/* Blend image into the green background */}
              <div className="absolute inset-0 bg-gradient-to-r from-[#12442F] via-[#12442F]/85 via-40% to-[#092A1F]/10" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#092A1F]/55 via-transparent to-[#18563B]/20" />
            </div>

            {/* Decorative glass circles */}
            <div className="pointer-events-none absolute -right-16 -top-28 h-80 w-80 rounded-full border border-white/10" />
            <div className="pointer-events-none absolute -right-5 -top-16 h-60 w-60 rounded-full border border-[#EAC47E]/15" />

            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0B3023]/20 via-transparent to-white/[0.04]" />

            {/* Welcome Content */}
            <div className="relative z-10 flex min-h-[330px] items-center px-7 py-10 sm:min-h-[350px] sm:px-10 lg:px-12">
              <div className="max-w-[620px]">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#EAC47E]/30 bg-white/[0.08] px-3.5 py-2 text-[8px] font-bold tracking-[1.8px] text-[#EAC47E] shadow-lg backdrop-blur-xl">
                  <Crown size={12} />
                  YOUR FARM-TO-HOME JOURNEY
                </span>

                <h2 className="mt-7 text-3xl font-extrabold leading-tight tracking-[-1px] text-white sm:text-4xl lg:text-[42px]">
                  Welcome back, {user.name?.split(" ")[0] || "there"}!
                </h2>

                <p className="mt-4 max-w-[540px] text-[12px] leading-7 text-white/75 sm:text-[13px]">
                  Your next fresh harvest is just around the corner. Discover
                  what local farmers are bringing to your table.
                </p>

                <Link
                  href="/batches"
                  className="mt-7 inline-flex items-center gap-2 rounded-xl border border-white/20 bg-[#EAC47E] px-6 py-4 text-[10px] font-extrabold text-[#173D2B] shadow-[0_8px_25px_rgba(0,0,0,0.2)] transition duration-300 hover:-translate-y-1 hover:bg-white"
                >
                  Explore Fresh Harvests
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </section>

          {/* Error */}
          {error && (
            <div className="mb-7 rounded-xl border border-red-300/20 bg-red-400/10 px-5 py-4 text-[11px] font-medium text-red-100 backdrop-blur-lg">
              {error}
            </div>
          )}

          {/* Statistics */}
          <section>
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="text-[17px] font-extrabold tracking-tight text-white">
                  Your Overview
                </h3>

                <p className="mt-1 text-[10px] text-white/45">
                  A quick look at your activity
                </p>
              </div>

              {loadingData && (
                <Loader2
                  size={17}
                  className="animate-spin text-[#EAC47E]"
                />
              )}
            </div>

            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {stats.map((stat) => {
                const Icon = stat.icon;

                return (
                  <div
                    key={stat.label}
                    className={`group rounded-2xl p-6 ${glassCard} ${glassHover}`}
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-[10px] font-bold tracking-wide text-white/65">
                        {stat.label}
                      </p>

                      <span
                        className={`flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 ${stat.color}`}
                      >
                        <Icon size={19} />
                      </span>
                    </div>

                    <p className="mt-6 break-words text-[23px] font-extrabold tracking-[-0.8px] text-white">
                      {loadingData ? "—" : stat.value}
                    </p>

                    <div className="mt-3 flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#EAC47E]" />
                      <p className="text-[9px] text-white/50">
                        {stat.detail}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Recent Orders */}
          <section className="mt-12">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="text-[17px] font-extrabold tracking-tight text-white">
                  Recent Orders
                </h3>

                <p className="mt-1 text-[10px] text-white/45">
                  Track your latest harvest pre-orders
                </p>
              </div>

              <Link
                href="/dashboard/user/orders"
                className="flex items-center gap-1.5 text-[10px] font-extrabold text-[#EAC47E] transition hover:text-white"
              >
                View all <ArrowUpRight size={14} />
              </Link>
            </div>

            <div className={`overflow-hidden rounded-2xl ${glassCard}`}>
              {loadingData ? (
                <div className="flex items-center justify-center gap-3 p-12 text-[11px] text-white/55">
                  <Loader2 size={18} className="animate-spin" />
                  Loading your orders...
                </div>
              ) : recentOrders.length === 0 ? (
                <div className="px-5 py-16 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-[#EAC47E]">
                    <Package size={24} />
                  </div>

                  <h4 className="mt-5 text-[13px] font-extrabold text-white">
                    No orders yet
                  </h4>

                  <p className="mt-2 text-[10px] text-white/50">
                    Your harvest pre-orders will appear here.
                  </p>

                  <Link
                    href="/batches"
                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#EAC47E] px-5 py-3 text-[10px] font-bold text-[#173D2B] transition hover:bg-white"
                  >
                    Browse Harvests <ArrowRight size={13} />
                  </Link>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[650px] text-left">
                    <thead>
                      <tr className="border-b border-white/15 bg-white/[0.07] text-[9px] font-bold uppercase tracking-[1.2px] text-white/50">
                        <th className="px-7 py-5">Harvest</th>
                        <th className="px-7 py-5">Quantity</th>
                        <th className="px-7 py-5">Total</th>
                        <th className="px-7 py-5">Payment</th>
                        <th className="px-7 py-5">Order Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {recentOrders.map((order) => (
                        <tr
                          key={order._id}
                          className="border-b border-white/[0.08] transition last:border-0 hover:bg-white/[0.06]"
                        >
                          <td className="px-7 py-6">
                            <p className="text-[11px] font-extrabold text-white">
                              {order.cropName || order.batchTitle}
                            </p>

                            <p className="mt-1.5 text-[9px] text-white/45">
                              {formatDate(order.createdAt)}
                            </p>
                          </td>

                          <td className="px-7 py-6 text-[11px] font-semibold text-white/75">
                            {order.quantityKg} kg
                          </td>

                          <td className="px-7 py-6 text-[11px] font-extrabold text-white">
                            {formatCurrency(order.totalAmount)}
                          </td>

                          <td className="px-7 py-6">
                            <span
                              className={`rounded-full border px-3 py-1.5 text-[9px] font-bold ${
                                order.paymentStatus === "paid"
                                  ? "border-emerald-300/20 bg-emerald-300/10 text-emerald-200"
                                  : order.paymentStatus === "refund_pending"
                                  ? "border-[#EAC47E]/20 bg-[#EAC47E]/10 text-[#EAC47E]"
                                  : "border-white/15 bg-white/[0.07] text-white/65"
                              }`}
                            >
                              {order.paymentStatus || "unpaid"}
                            </span>
                          </td>

                          <td className="px-7 py-6">
                            <span className="rounded-full border border-white/15 bg-white/[0.07] px-3 py-1.5 text-[9px] font-bold capitalize text-white/75">
                              {order.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>

          {/* Fresh Harvests */}
          <section className="mt-12">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="text-[17px] font-extrabold tracking-tight text-white">
                  Fresh Harvests
                </h3>

                <p className="mt-1 text-[10px] text-white/45">
                  Available harvests from local farmers
                </p>
              </div>

              <Link
                href="/batches"
                className="flex items-center gap-1.5 text-[10px] font-extrabold text-[#EAC47E] transition hover:text-white"
              >
                Explore all <ArrowUpRight size={14} />
              </Link>
            </div>

            {loadingData ? (
              <div
                className={`rounded-2xl p-10 text-center text-[11px] text-white/55 ${glassCard}`}
              >
                <Loader2
                  className="mx-auto mb-3 animate-spin text-[#EAC47E]"
                  size={20}
                />
                Loading fresh harvests...
              </div>
            ) : batches.length === 0 ? (
              <div className={`rounded-2xl p-10 text-center ${glassCard}`}>
                <Leaf className="mx-auto text-[#EAC47E]" size={27} />

                <p className="mt-4 text-[12px] font-extrabold text-white">
                  No harvests available right now
                </p>

                <p className="mt-2 text-[10px] text-white/50">
                  Please check back soon for fresh seasonal produce.
                </p>
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {batches.slice(0, 3).map((batch) => (
                  <Link
                    key={batch._id}
                    href={`/batches/${batch._id}`}
                    className={`group overflow-hidden rounded-2xl ${glassCard} ${glassHover}`}
                  >
                    <div className="relative h-40 overflow-hidden bg-[#174B35]">
                      {batch.image ? (
                        <img
                          src={batch.image}
                          alt={batch.cropName || "Fresh harvest"}
                          className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-[#EAC47E]">
                          <Sprout size={40} />
                        </div>
                      )}

                      <div className="absolute inset-0 bg-gradient-to-t from-[#092A1F]/65 to-transparent" />

                      <span className="absolute left-4 top-4 rounded-full border border-white/20 bg-[#0B3023]/80 px-3 py-1.5 text-[9px] font-bold text-white shadow-sm backdrop-blur-md">
                        {batch.category}
                      </span>
                    </div>

                    <div className="p-6">
                      <h4 className="text-[12px] font-extrabold text-white transition group-hover:text-[#EAC47E]">
                        {batch.title}
                      </h4>

                      <p className="mt-3 flex items-center gap-1.5 text-[10px] text-white/55">
                        <MapPin size={12} />
                        {batch.district}
                      </p>

                      <div className="mt-5 flex items-end justify-between border-t border-white/15 pt-5">
                        <div>
                          <p className="text-[19px] font-extrabold tracking-tight text-white">
                            {formatCurrency(batch.pricePerKg)}

                            <span className="ml-1 text-[10px] font-medium text-white/50">
                              / kg
                            </span>
                          </p>

                          <p className="mt-2 text-[9px] text-white/50">
                            {batch.availableKg} kg available
                          </p>
                        </div>

                        <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-[#EAC47E] backdrop-blur-lg transition duration-300 group-hover:border-[#EAC47E] group-hover:bg-[#EAC47E] group-hover:text-[#173D2B]">
                          <ArrowUpRight size={16} />
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>

          {/* Footer */}
          <footer className="mt-14 flex flex-col items-center justify-between gap-3 border-t border-white/15 pt-7 text-center text-[9px] text-white/40 sm:flex-row sm:text-left">
            <p>
              © {new Date().getFullYear()} KrishiHaat. All rights reserved.
            </p>

            <p className="font-medium tracking-wide">
              FRESHNESS BEGINS AT THE FARM.
            </p>
          </footer>
        </main>
      </div>
    </div>
  );
}
