
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Sprout,
  LayoutDashboard,
  Package,
  ShoppingBag,
  UserRound,
  Plus,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  Truck,
  Leaf,
  LogOut,
  Menu,
  X,
  Loader2,
  Wheat,
  Boxes,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const navigation = [
  { label: "Overview", href: "/dashboard/operator", icon: LayoutDashboard },
  { label: "My Batches", href: "/dashboard/operator/my-batches", icon: Package },
  { label: "Orders", href: "/dashboard/operator/orders", icon: ShoppingBag },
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

const statusStyle = {
  open: "border-emerald-300/20 bg-emerald-300/10 text-emerald-200",
  dispatched: "border-blue-300/20 bg-blue-300/10 text-blue-200",
  delivered: "border-purple-300/20 bg-purple-300/10 text-purple-200",
  cancelled: "border-red-300/20 bg-red-300/10 text-red-200",
};

export default function OperatorDashboard() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [batches, setBatches] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loadingData, setLoadingData] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      router.replace("/login");
      return;
    }

    if (session.user.role === "admin") {
      router.replace("/dashboard/admin");
      return;
    }

    if (session.user.role === "user") {
      router.replace("/dashboard/user");
      return;
    }

    const loadDashboard = async () => {
      try {
        setLoadingData(true);
        setError("");

        const [batchResponse, orderResponse] = await Promise.all([
          fetch(`${API_URL}/batches/my-batches`, {
            credentials: "include",
          }),
          fetch(`${API_URL}/orders/operator-orders`, {
            credentials: "include",
          }),
        ]);

        const batchData = await batchResponse.json();
        const orderData = await orderResponse.json();

        if (!batchResponse.ok) {
          throw new Error(
            batchData.message || "Could not load your harvest batches."
          );
        }

        if (!orderResponse.ok) {
          throw new Error(
            orderData.message || "Could not load customer orders."
          );
        }

        setBatches(batchData.batches || []);
        setOrders(orderData.orders || []);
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

  const openBatches = batches.filter(
    (batch) => batch.status === "open"
  );

  const dispatchedBatches = batches.filter(
    (batch) => batch.status === "dispatched"
  );

  const deliveredBatches = batches.filter(
    (batch) => batch.status === "delivered"
  );

  const totalStock = openBatches.reduce(
    (total, batch) => total + Number(batch.availableKg || 0),
    0
  );

  const recentBatches = [...batches]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  const recentOrders = [...orders]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  const stats = [
    {
      label: "Total Batches",
      value: batches.length,
      icon: Package,
      detail: "All your harvest batches",
      color: "bg-white/10 text-[#BDE5C8]",
    },
    {
      label: "Open Batches",
      value: openBatches.length,
      icon: CheckCircle2,
      detail: "Currently accepting orders",
      color: "bg-[#EAC47E]/15 text-[#EAC47E]",
    },
    {
      label: "Dispatched",
      value: dispatchedBatches.length,
      icon: Truck,
      detail: "Harvests on the way",
      color: "bg-white/10 text-[#AFCDF4]",
    },
    {
      label: "Available Stock",
      value: `${totalStock.toLocaleString("en-BD")} kg`,
      icon: Boxes,
      detail: "Stock in open batches",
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
              OPERATOR MENU
            </p>

            <nav className="space-y-2">
              {navigation.map((item) => {
                const Icon = item.icon;
                const active = item.href === "/dashboard/operator";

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
                    <Icon
                      size={17}
                      strokeWidth={active ? 2.3 : 1.8}
                    />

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

          {/* Sidebar Bottom */}
          <div className="mt-auto px-5">

            <div className={`relative overflow-hidden rounded-2xl p-5 ${glassCard}`}>
              <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full border border-white/10" />
              <div className="pointer-events-none absolute -right-3 -top-3 h-14 w-14 rounded-full border border-[#EAC47E]/15" />

              <div className="relative mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAC47E]/15 text-[#EAC47E]">
                <Wheat size={20} />
              </div>

              <p className="relative text-[13px] font-extrabold text-white">
                Your harvest matters
              </p>

              <p className="relative mt-2 text-[10px] leading-5 text-white/60">
                Bring fresh produce directly to homes across Bangladesh.
              </p>

              <Link
                href="/dashboard/operator/add-batch"
                onClick={() => setSidebarOpen(false)}
                className="relative mt-4 inline-flex items-center gap-2 text-[10px] font-extrabold text-[#EAC47E] transition hover:gap-3 hover:text-white"
              >
                Add a harvest <ArrowRight size={13} />
              </Link>
            </div>

            {/* Back to Website */}
            <Link
              href="/"
              onClick={() => setSidebarOpen(false)}
              className={`mt-4 flex w-full items-center gap-3 rounded-xl px-4 py-3.5 text-[11px] font-bold text-white/80 ${glassCard} ${glassHover}`}
            >
              <Sprout size={17} />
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
          <div className="mb-9 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-[10px] font-semibold tracking-wide text-white/45">
                Dashboard <span className="mx-1 text-[#EAC47E]">/</span> Overview
              </p>

              <h1 className="mt-2 text-2xl font-extrabold tracking-[-0.8px] text-white sm:text-3xl">
                Operator Dashboard
              </h1>

              <p className="mt-1 text-[11px] text-white/50">
                Your harvest and customer activity
              </p>
            </div>

            <div className="flex items-center gap-3">
              {user.isVerified === true && (
                <Link
                  href="/dashboard/operator/add-batch"
                  className="flex items-center gap-2 rounded-xl border border-white/20 bg-[#EAC47E] px-4 py-3 text-[10px] font-extrabold text-[#173D2B] shadow-lg transition hover:-translate-y-0.5 hover:bg-white sm:px-5"
                >
                  <Plus size={15} />
                  Add New Batch
                </Link>
              )}

              <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#EAC47E]/40 bg-white/10 text-sm font-extrabold text-[#EAC47E] shadow-lg backdrop-blur-xl">
                {user.name?.charAt(0)?.toUpperCase() || "O"}
              </div>
            </div>
          </div>

          {/* Welcome Banner with Operator-Specific Image */}
          <section className="relative isolate mb-9 min-h-[330px] overflow-hidden rounded-[28px] border border-white/20 bg-gradient-to-br from-[#18563B] via-[#12442F] to-[#092A1F] shadow-[0_20px_60px_rgba(0,0,0,0.25)]">

            {/* Operator Farm Image - Blended Background */}
            <div className="absolute inset-y-0 right-0 w-full overflow-hidden sm:w-[68%]">
              <img
                src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=90"
                alt="Lush green agricultural farmland"
                className="h-full w-full object-cover object-center opacity-80"
              />

              <div className="absolute inset-0 bg-gradient-to-r from-[#12442F] via-[#12442F]/80 via-35% to-[#092A1F]/10" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#092A1F]/45 via-transparent to-[#18563B]/20" />
            </div>

            {/* Glass Decorations */}
            <div className="pointer-events-none absolute -right-16 -top-28 h-80 w-80 rounded-full border border-white/10" />
            <div className="pointer-events-none absolute -right-5 -top-16 h-60 w-60 rounded-full border border-[#EAC47E]/15" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0B3023]/20 via-transparent to-white/[0.04]" />

            {/* Welcome Content */}
            <div className="relative z-10 flex min-h-[330px] items-center px-7 py-10 sm:px-10 lg:px-12">
              <div className="max-w-[620px]">

                <span className="inline-flex items-center gap-2 rounded-full border border-[#EAC47E]/30 bg-white/[0.08] px-3.5 py-2 text-[8px] font-bold tracking-[1.8px] text-[#EAC47E] shadow-lg backdrop-blur-xl">
                  <Leaf size={12} />
                  FARMER CONTROL CENTER
                </span>

                <h2 className="mt-7 text-3xl font-extrabold leading-tight tracking-[-1px] text-white sm:text-4xl lg:text-[42px]">
                  Welcome, {user.name?.split(" ")[0] || "Farmer"}!
                </h2>

                <p className="mt-4 max-w-[540px] text-[12px] leading-7 text-white/75 sm:text-[13px]">
                  Manage your harvest batches, keep track of customer orders
                  and bring your fresh produce closer to every home.
                </p>

                {user.isVerified === true ? (
                  <Link
                    href="/dashboard/operator/add-batch"
                    className="mt-7 inline-flex items-center gap-2 rounded-xl border border-white/20 bg-[#EAC47E] px-6 py-4 text-[10px] font-extrabold text-[#173D2B] shadow-[0_8px_25px_rgba(0,0,0,0.2)] transition duration-300 hover:-translate-y-1 hover:bg-white"
                  >
                    <Plus size={14} />
                    Create Harvest Batch
                    <ArrowRight size={14} />
                  </Link>
                ) : (
                  <span className="mt-7 inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-3.5 text-[10px] font-bold text-white/80 backdrop-blur-xl">
                    <Clock3 size={14} className="text-[#EAC47E]" />
                    Verification in progress
                  </span>
                )}

              </div>
            </div>
          </section>

          {/* Verification Notice */}
          {user.isVerified !== true && (
            <div className={`mb-8 flex items-start gap-4 rounded-2xl p-5 ${glassCard}`}>
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAC47E]/15 text-[#EAC47E]">
                <Clock3 size={20} />
              </div>

              <div>
                <p className="text-[12px] font-extrabold text-white">
                  Operator verification pending
                </p>

                <p className="mt-2 text-[10px] leading-6 text-white/60">
                  Your account needs admin verification before you can
                  create harvest batches. You can still review your account
                  information while waiting.
                </p>
              </div>
            </div>
          )}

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
                  Your harvest and order activity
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

                      <span className={`flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 ${stat.color}`}>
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

          {/* Secondary Statistics */}
          <section className="mt-5 grid gap-5 sm:grid-cols-2">

            <div className={`flex items-center justify-between rounded-2xl p-6 ${glassCard} ${glassHover}`}>
              <div>
                <p className="text-[10px] font-bold text-white/65">
                  Customer Orders
                </p>

                <p className="mt-3 text-2xl font-extrabold text-white">
                  {loadingData ? "—" : orders.length}
                </p>

                <p className="mt-2 text-[9px] text-white/50">
                  Orders across your batches
                </p>
              </div>

              <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/10 text-[#F0B5A6]">
                <ShoppingBag size={22} />
              </span>
            </div>

            <div className={`flex items-center justify-between rounded-2xl p-6 ${glassCard} ${glassHover}`}>
              <div>
                <p className="text-[10px] font-bold text-white/65">
                  Delivered Batches
                </p>

                <p className="mt-3 text-2xl font-extrabold text-white">
                  {loadingData ? "—" : deliveredBatches.length}
                </p>

                <p className="mt-2 text-[9px] text-white/50">
                  Successfully delivered
                </p>
              </div>

              <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/10 text-[#D8D0F3]">
                <Truck size={22} />
              </span>
            </div>

          </section>

          {/* My Harvest Batches */}
          <section className="mt-12">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="text-[17px] font-extrabold tracking-tight text-white">
                  My Harvest Batches
                </h3>

                <p className="mt-1 text-[10px] text-white/45">
                  Manage your latest harvest listings
                </p>
              </div>

              <Link
                href="/dashboard/operator/my-batches"
                className="flex items-center gap-1.5 text-[10px] font-extrabold text-[#EAC47E] transition hover:text-white"
              >
                View all <ArrowUpRight size={14} />
              </Link>
            </div>

            <div className={`overflow-hidden rounded-2xl ${glassCard}`}>
              {loadingData ? (
                <div className="flex items-center justify-center gap-3 p-12 text-[11px] text-white/55">
                  <Loader2 size={18} className="animate-spin" />
                  Loading your batches...
                </div>
              ) : recentBatches.length === 0 ? (
                <div className="px-5 py-16 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-[#EAC47E]">
                    <Wheat size={25} />
                  </div>

                  <h4 className="mt-5 text-[13px] font-extrabold text-white">
                    No harvest batches yet
                  </h4>

                  <p className="mt-2 text-[10px] text-white/50">
                    Your harvest listings will appear here once created.
                  </p>

                  {user.isVerified === true && (
                    <Link
                      href="/dashboard/operator/add-batch"
                      className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#EAC47E] px-5 py-3 text-[10px] font-bold text-[#173D2B] transition hover:bg-white"
                    >
                      <Plus size={14} />
                      Create First Batch
                    </Link>
                  )}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[700px] text-left">
                    <thead>
                      <tr className="border-b border-white/15 bg-white/[0.07] text-[9px] font-bold uppercase tracking-[1.2px] text-white/50">
                        <th className="px-7 py-5">Harvest</th>
                        <th className="px-7 py-5">Harvest Date</th>
                        <th className="px-7 py-5">Available</th>
                        <th className="px-7 py-5">Price / KG</th>
                        <th className="px-7 py-5">Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {recentBatches.map((batch) => (
                        <tr
                          key={batch._id}
                          className="border-b border-white/[0.08] transition last:border-0 hover:bg-white/[0.06]"
                        >
                          <td className="px-7 py-6">
                            <p className="text-[11px] font-extrabold text-white">
                              {batch.title}
                            </p>

                            <p className="mt-1.5 text-[9px] text-white/45">
                              {batch.cropName} · {batch.district}
                            </p>
                          </td>

                          <td className="px-7 py-6 text-[10px] font-medium text-white/70">
                            {formatDate(batch.harvestDate)}
                          </td>

                          <td className="px-7 py-6 text-[11px] font-semibold text-white/75">
                            {batch.availableKg} kg
                          </td>

                          <td className="px-7 py-6 text-[11px] font-extrabold text-white">
                            {formatCurrency(batch.pricePerKg)}
                          </td>

                          <td className="px-7 py-6">
                            <span className={`rounded-full border px-3 py-1.5 text-[9px] font-bold capitalize ${
                              statusStyle[batch.status] ||
                              "border-white/15 bg-white/[0.07] text-white/65"
                            }`}>
                              {batch.status}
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

          {/* Recent Customer Orders */}
          <section className="mt-12">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="text-[17px] font-extrabold tracking-tight text-white">
                  Recent Customer Orders
                </h3>

                <p className="mt-1 text-[10px] text-white/45">
                  Keep track of orders placed for your harvests
                </p>
              </div>

              <Link
                href="/dashboard/operator/orders"
                className="flex items-center gap-1.5 text-[10px] font-extrabold text-[#EAC47E] transition hover:text-white"
              >
                View all <ArrowUpRight size={14} />
              </Link>
            </div>

            <div className={`overflow-hidden rounded-2xl ${glassCard}`}>
              {loadingData ? (
                <div className="flex items-center justify-center gap-3 p-12 text-[11px] text-white/55">
                  <Loader2 size={18} className="animate-spin" />
                  Loading customer orders...
                </div>
              ) : recentOrders.length === 0 ? (
                <div className="px-5 py-14 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-[#EAC47E]">
                    <ShoppingBag size={25} />
                  </div>

                  <p className="mt-4 text-[13px] font-extrabold text-white">
                    No customer orders yet
                  </p>

                  <p className="mt-2 text-[10px] text-white/50">
                    Orders for your harvests will appear here.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[650px] text-left">
                    <thead>
                      <tr className="border-b border-white/15 bg-white/[0.07] text-[9px] font-bold uppercase tracking-[1.2px] text-white/50">
                        <th className="px-7 py-5">Buyer</th>
                        <th className="px-7 py-5">Harvest</th>
                        <th className="px-7 py-5">Quantity</th>
                        <th className="px-7 py-5">Amount</th>
                        <th className="px-7 py-5">Payment</th>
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
                              {order.buyerName}
                            </p>

                            <p className="mt-1.5 text-[9px] text-white/45">
                              {order.buyerEmail}
                            </p>
                          </td>

                          <td className="px-7 py-6 text-[11px] font-semibold text-white/80">
                            {order.cropName || order.batchTitle}
                          </td>

                          <td className="px-7 py-6 text-[11px] text-white/75">
                            {order.quantityKg} kg
                          </td>

                          <td className="px-7 py-6 text-[11px] font-extrabold text-white">
                            {formatCurrency(order.totalAmount)}
                          </td>

                          <td className="px-7 py-6">
                            <span className={`rounded-full border px-3 py-1.5 text-[9px] font-bold ${
                              order.paymentStatus === "paid"
                                ? "border-emerald-300/20 bg-emerald-300/10 text-emerald-200"
                                : "border-[#EAC47E]/20 bg-[#EAC47E]/10 text-[#EAC47E]"
                            }`}>
                              {order.paymentStatus || "unpaid"}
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
