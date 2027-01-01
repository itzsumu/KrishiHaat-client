
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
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
  Search,
  Filter,
  CalendarDays,
  MapPin,
  Boxes,
  Truck,
  CheckCircle2,
  Clock3,
  Wheat,
  LogOut,
  Menu,
  X,
  Loader2,
  RefreshCw,
  Ban,
  Pencil,
  Save,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const navigation = [
  {
    label: "Overview",
    href: "/dashboard/operator",
    icon: LayoutDashboard,
  },
  {
    label: "My Batches",
    href: "/dashboard/operator/my-batches",
    icon: Package,
  },
  {
    label: "Orders",
    href: "/dashboard/operator/orders",
    icon: ShoppingBag,
  },
  {
    label: "My Profile",
    href: "/dashboard/profile",
    icon: UserRound,
  },
];

const glassCard =
  "border border-white/20 bg-white/[0.10] shadow-[0_12px_35px_rgba(0,0,0,0.16)] backdrop-blur-2xl";

const glassHover =
  "transition-all duration-300 hover:-translate-y-1 hover:border-white/30 hover:bg-white/[0.15] hover:shadow-[0_18px_40px_rgba(0,0,0,0.22)]";

const statusStyles = {
  open: "border-emerald-300/20 bg-emerald-300/10 text-emerald-200",
  dispatched: "border-blue-300/20 bg-blue-300/10 text-blue-200",
  delivered: "border-purple-300/20 bg-purple-300/10 text-purple-200",
  cancelled: "border-red-300/20 bg-red-300/10 text-red-200",
};

const formatCurrency = (amount) =>
  `৳${Number(amount || 0).toLocaleString("en-BD")}`;

const formatDate = (date) => {
  if (!date) return "Not scheduled";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not scheduled";
  }

  return parsedDate.toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export default function OperatorMyBatchesPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Edit Batch States
  const [editingBatch, setEditingBatch] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [savingEdit, setSavingEdit] = useState(false);

  const loadBatches = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/batches/my-batches`, {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Could not load your harvest batches."
        );
      }

      setBatches(data.batches || []);
    } catch (err) {
      setError(err.message || "Failed to load batches.");
    } finally {
      setLoading(false);
    }
  }, []);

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

    loadBatches();
  }, [session, isPending, router, loadBatches]);

  const handleLogout = async () => {
    await authClient.signOut();
    router.replace("/login");
    router.refresh();
  };

  const updateBatchStatus = async (batch, nextStatus) => {
    const actionText =
      nextStatus === "dispatched"
        ? "mark this batch as dispatched"
        : "mark this batch as delivered";

    if (!window.confirm(`Are you sure you want to ${actionText}?`)) {
      return;
    }

    try {
      setActionId(batch._id);
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_URL}/batches/${batch._id}/status`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status: nextStatus }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Could not update batch status."
        );
      }

      setSuccess(data.message || "Batch status updated successfully.");
      await loadBatches();
    } catch (err) {
      setError(err.message || "Failed to update batch status.");
    } finally {
      setActionId("");
    }
  };

  const cancelBatch = async (batch) => {
    if (
      !window.confirm(
        `Are you sure you want to cancel "${batch.title}"?`
      )
    ) {
      return;
    }

    try {
      setActionId(batch._id);
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_URL}/batches/${batch._id}/cancel`,
        {
          method: "PATCH",
          credentials: "include",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Could not cancel this batch."
        );
      }

      setSuccess(data.message || "Batch cancelled successfully.");
      await loadBatches();
    } catch (err) {
      setError(err.message || "Failed to cancel batch.");
    } finally {
      setActionId("");
    }
  };

  // Open Edit Modal
  const openEditModal = (batch) => {
    setError("");
    setSuccess("");

    setEditingBatch(batch);

    setEditForm({
      title: batch.title || "",
      description: batch.description || "",
      image: batch.image || "",
      district: batch.district || "",
      harvestDate: batch.harvestDate
        ? String(batch.harvestDate).slice(0, 10)
        : "",
      totalKg: batch.totalKg ?? "",
      pricePerKg: batch.pricePerKg ?? "",
      minOrderKg: batch.minOrderKg ?? "",
      deliveryCharge: batch.deliveryCharge ?? 0,
    });
  };

  // Close Edit Modal
  const closeEditModal = () => {
    if (savingEdit) return;

    setEditingBatch(null);
    setEditForm({});
  };

  // Handle Edit Form Changes
  const handleEditChange = (e) => {
    const { name, value } = e.target;

    setEditForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Save Batch Changes
  const saveBatchChanges = async (e) => {
    e.preventDefault();

    if (!editingBatch) return;

    const totalKg = Number(editForm.totalKg);
    const pricePerKg = Number(editForm.pricePerKg);
    const minOrderKg = Number(editForm.minOrderKg);
    const deliveryCharge = Number(editForm.deliveryCharge);

    const soldKg =
      Number(editingBatch.totalKg || 0) -
      Number(editingBatch.availableKg || 0);

    if (
      !editForm.title.trim() ||
      !editForm.district.trim() ||
      !editForm.harvestDate
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    if (
      !Number.isInteger(totalKg) ||
      !Number.isInteger(minOrderKg) ||
      totalKg < soldKg + minOrderKg ||
      minOrderKg < 1 ||
      !Number.isFinite(pricePerKg) ||
      pricePerKg <= 0 ||
      !Number.isFinite(deliveryCharge) ||
      deliveryCharge < 0
    ) {
      setError(
        "Please enter valid quantity and pricing information. Total quantity must include already sold quantity."
      );
      return;
    }

    try {
      setSavingEdit(true);
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_URL}/batches/${editingBatch._id}`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...editForm,
            totalKg,
            pricePerKg,
            minOrderKg,
            deliveryCharge,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not update batch.");
      }

      setEditingBatch(null);
      setEditForm({});

      setSuccess(data.message || "Batch updated successfully.");

      await loadBatches();
    } catch (err) {
      setError(err.message || "Failed to update batch.");
    } finally {
      setSavingEdit(false);
    }
  };

  const filteredBatches = useMemo(() => {
    return batches.filter((batch) => {
      const searchText = search.trim().toLowerCase();

      const matchesSearch =
        !searchText ||
        batch.title?.toLowerCase().includes(searchText) ||
        batch.cropName?.toLowerCase().includes(searchText) ||
        batch.district?.toLowerCase().includes(searchText);

      const matchesFilter =
        activeFilter === "all" || batch.status === activeFilter;

      return matchesSearch && matchesFilter;
    });
  }, [batches, search, activeFilter]);

  const counts = {
    all: batches.length,
    open: batches.filter((batch) => batch.status === "open").length,
    dispatched: batches.filter(
      (batch) => batch.status === "dispatched"
    ).length,
    delivered: batches.filter(
      (batch) => batch.status === "delivered"
    ).length,
    cancelled: batches.filter(
      (batch) => batch.status === "cancelled"
    ).length,
  };

  if (isPending || !session?.user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B3023]">
        <Loader2 className="animate-spin text-[#EAC47E]" size={32} />
      </div>
    );
  }

  const user = session.user;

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

          <div className="px-5 pt-8">
            <p className="mb-4 px-3 text-[9px] font-extrabold tracking-[2.5px] text-white/40">
              OPERATOR MENU
            </p>

            <nav className="space-y-2">
              {navigation.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/dashboard/operator/my-batches";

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

            <Link
              href="/"
              onClick={() => setSidebarOpen(false)}
              className={`mt-4 flex w-full items-center gap-3 rounded-xl px-4 py-3.5 text-[11px] font-bold text-white/80 ${glassCard} ${glassHover}`}
            >
              <Sprout size={17} />
              Back to Website
              <ArrowUpRight size={14} className="ml-auto text-[#EAC47E]" />
            </Link>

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
                Dashboard <span className="mx-1 text-[#EAC47E]">/</span>
                My Batches
              </p>

              <h1 className="mt-2 text-2xl font-extrabold tracking-[-0.8px] text-white sm:text-3xl">
                My Harvest Batches
              </h1>

              <p className="mt-1 text-[11px] text-white/50">
                Manage and track all your harvest listings.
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

          {/* Welcome Banner */}
          <section className="relative isolate mb-9 overflow-hidden rounded-[28px] border border-white/20 bg-gradient-to-br from-[#18563B] via-[#12442F] to-[#092A1F] p-7 shadow-[0_20px_60px_rgba(0,0,0,0.25)] sm:p-10">
            <div className="pointer-events-none absolute -right-16 -top-28 h-80 w-80 rounded-full border border-white/10" />
            <div className="pointer-events-none absolute -right-5 -top-16 h-60 w-60 rounded-full border border-[#EAC47E]/15" />

            <div className="relative z-10 max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#EAC47E]/30 bg-white/[0.08] px-3.5 py-2 text-[8px] font-bold tracking-[1.8px] text-[#EAC47E] shadow-lg backdrop-blur-xl">
                <Wheat size={12} />
                HARVEST MANAGEMENT
              </span>

              <h2 className="mt-6 text-3xl font-extrabold leading-tight tracking-[-1px] text-white sm:text-4xl">
                Every harvest,{" "}
                <span className="font-serif italic text-[#EAC47E]">
                  in one place.
                </span>
              </h2>

              <p className="mt-4 max-w-xl text-[12px] leading-7 text-white/70 sm:text-[13px]">
                Keep track of your available produce, monitor harvest
                progress and manage the journey from farm to home.
              </p>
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
                  create or manage harvest listings.
                </p>
              </div>
            </div>
          )}

          {/* Statistics */}
          <section className="mb-9 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                label: "Total Batches",
                value: counts.all,
                icon: Package,
                color: "text-[#BDE5C8] bg-white/10",
              },
              {
                label: "Open Batches",
                value: counts.open,
                icon: CheckCircle2,
                color: "text-[#EAC47E] bg-[#EAC47E]/15",
              },
              {
                label: "Dispatched",
                value: counts.dispatched,
                icon: Truck,
                color: "text-[#AFCDF4] bg-white/10",
              },
              {
                label: "Delivered",
                value: counts.delivered,
                icon: Boxes,
                color: "text-[#D8D0F3] bg-white/10",
              },
            ].map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.label}
                  className={`rounded-2xl p-5 ${glassCard} ${glassHover}`}
                >
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] font-bold text-white/65">
                      {stat.label}
                    </p>

                    <span className={`flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 ${stat.color}`}>
                      <Icon size={18} />
                    </span>
                  </div>

                  <p className="mt-5 text-3xl font-extrabold text-white">
                    {loading ? "—" : stat.value}
                  </p>
                </div>
              );
            })}
          </section>

          {/* Search and Filters */}
          <section className={`mb-7 rounded-2xl p-5 sm:p-6 ${glassCard}`}>
            <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
              <div>
                <h3 className="text-[14px] font-extrabold text-white">
                  All Harvest Listings
                </h3>

                <p className="mt-1 text-[10px] text-white/45">
                  Search and filter your batches by status.
                </p>
              </div>

              <div className="flex w-full flex-col gap-3 sm:flex-row xl:max-w-[570px]">
                <div className="relative flex-1">
                  <Search
                    size={16}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40"
                  />

                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search crop, batch or district..."
                    className="h-11 w-full rounded-xl border border-white/15 bg-white/[0.07] pl-11 pr-4 text-[11px] text-white outline-none transition placeholder:text-white/35 focus:border-[#EAC47E]/50 focus:bg-white/10"
                  />
                </div>

                <div className="relative sm:w-[170px]">
                  <Filter
                    size={15}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/45"
                  />

                  <select
                    value={activeFilter}
                    onChange={(e) => setActiveFilter(e.target.value)}
                    className="h-11 w-full appearance-none rounded-xl border border-white/15 bg-[#174532] pl-9 pr-3 text-[11px] font-semibold text-white outline-none focus:border-[#EAC47E]/50"
                  >
                    <option value="all">All Status</option>
                    <option value="open">Open</option>
                    <option value="dispatched">Dispatched</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {[
                ["all", "All", counts.all],
                ["open", "Open", counts.open],
                ["dispatched", "Dispatched", counts.dispatched],
                ["delivered", "Delivered", counts.delivered],
                ["cancelled", "Cancelled", counts.cancelled],
              ].map(([value, label, count]) => (
                <button
                  key={value}
                  onClick={() => setActiveFilter(value)}
                  className={`rounded-lg border px-3 py-2 text-[9px] font-bold transition ${
                    activeFilter === value
                      ? "border-[#EAC47E]/40 bg-[#EAC47E]/15 text-[#EAC47E]"
                      : "border-white/10 bg-white/[0.05] text-white/55 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {label} ({count})
                </button>
              ))}
            </div>
          </section>

          {/* Messages */}
          {error && (
            <div className="mb-6 flex items-start justify-between gap-3 rounded-xl border border-red-300/20 bg-red-400/10 px-5 py-4 text-[11px] font-medium text-red-100">
              <span>{error}</span>
              <button
                onClick={() => setError("")}
                className="shrink-0 text-white/70 hover:text-white"
                aria-label="Dismiss error"
              >
                <X size={16} />
              </button>
            </div>
          )}

          {success && (
            <div className="mb-6 flex items-start justify-between gap-3 rounded-xl border border-emerald-300/20 bg-emerald-400/10 px-5 py-4 text-[11px] font-medium text-emerald-100">
              <span>{success}</span>
              <button
                onClick={() => setSuccess("")}
                className="shrink-0 text-white/70 hover:text-white"
                aria-label="Dismiss success"
              >
                <X size={16} />
              </button>
            </div>
          )}

          {/* Batch List */}
          <section>
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h3 className="text-[16px] font-extrabold text-white">
                  Your Batches
                </h3>

                <p className="mt-1 text-[10px] text-white/45">
                  Showing {filteredBatches.length} of {batches.length} batches
                </p>
              </div>

              <button
                onClick={loadBatches}
                disabled={loading}
                className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.08] px-4 py-2.5 text-[10px] font-bold text-white/75 transition hover:bg-white/15 hover:text-white disabled:opacity-50"
              >
                <RefreshCw
                  size={13}
                  className={loading ? "animate-spin" : ""}
                />
                Refresh
              </button>
            </div>

            {loading ? (
              <div className={`flex min-h-[250px] flex-col items-center justify-center rounded-2xl ${glassCard}`}>
                <Loader2
                  size={28}
                  className="animate-spin text-[#EAC47E]"
                />
                <p className="mt-4 text-[11px] text-white/55">
                  Loading your harvest batches...
                </p>
              </div>
            ) : filteredBatches.length === 0 ? (
              <div className={`rounded-2xl px-5 py-16 text-center ${glassCard}`}>
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-[#EAC47E]">
                  <Wheat size={28} />
                </div>

                <h4 className="mt-5 text-[14px] font-extrabold text-white">
                  {batches.length === 0
                    ? "No harvest batches yet"
                    : "No matching batches found"}
                </h4>

                <p className="mx-auto mt-2 max-w-sm text-[10px] leading-6 text-white/50">
                  {batches.length === 0
                    ? "Your harvest listings will appear here after you create your first batch."
                    : "Try another search term or choose a different status filter."}
                </p>

                {batches.length === 0 && user.isVerified === true && (
                  <Link
                    href="/dashboard/operator/add-batch"
                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#EAC47E] px-5 py-3 text-[10px] font-extrabold text-[#173D2B] transition hover:bg-white"
                  >
                    <Plus size={14} />
                    Create First Batch
                  </Link>
                )}
              </div>
            ) : (
              <div className="mx-auto grid max-w-[1250px] gap-4 xl:grid-cols-3">
                {filteredBatches.map((batch) => (
                  <article
                    key={batch._id}
                    className={`group overflow-hidden rounded-xl ${glassCard} transition-all duration-300 hover:border-white/30 hover:bg-white/[0.13]`}
                  >
                    {/* Compact Batch Header */}
                    <div className="flex gap-3 border-b border-white/10 p-3">
                      <div className="relative h-[100px] w-[112px] shrink-0 overflow-hidden rounded-lg bg-[#174532] sm:h-[112px] sm:w-[130px]">
                        {batch.image ? (
                          <img
                            src={batch.image}
                            alt={batch.title || batch.cropName || "Harvest"}
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center bg-gradient-to-br from-[#18563B] to-[#092A1F] text-[#EAC47E]">
                            <Wheat size={34} strokeWidth={1.2} />
                          </div>
                        )}
                      </div>

                      <div className="flex min-w-0 flex-1 flex-col justify-between py-1">
                        <div>
                          <p className="text-[9px] font-bold uppercase tracking-[1.3px] text-[#EAC47E]">
                            {batch.cropName || "Harvest"}
                          </p>

                          <h4 className="mt-1 line-clamp-2 text-sm font-extrabold leading-5 text-white sm:text-base">
                            {batch.title || "Untitled Batch"}
                          </h4>

                          <p className="mt-1 line-clamp-1 text-[10px] text-white/50">
                            {batch.description ||
                              "Fresh harvest directly from the farm."}
                          </p>
                        </div>

                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full border px-2.5 py-1 text-[8px] font-extrabold capitalize ${
                              statusStyles[batch.status] ||
                              "border-white/15 bg-black/30 text-white"
                            }`}
                          >
                            {batch.status || "Unknown"}
                          </span>

                          <span className="flex items-center gap-1 text-[9px] text-white/50">
                            <MapPin size={11} />
                            {batch.district || "Not specified"}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Compact Batch Details */}
                    <div className="p-3 sm:p-4">
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                        <div className="rounded-lg border border-white/10 bg-white/[0.045] p-2.5">
                          <div className="flex items-center gap-1.5 text-white/45">
                            <CalendarDays size={11} />
                            <span className="text-[8px] font-semibold">
                              Harvest Date
                            </span>
                          </div>

                          <p className="mt-1.5 text-[10px] font-bold text-white">
                            {formatDate(batch.harvestDate)}
                          </p>
                        </div>

                        <div className="rounded-lg border border-white/10 bg-white/[0.045] p-2.5">
                          <div className="flex items-center gap-1.5 text-white/45">
                            <Boxes size={11} />
                            <span className="text-[8px] font-semibold">
                              Available
                            </span>
                          </div>

                          <p className="mt-1.5 text-[11px] font-extrabold text-[#BDE5C8]">
                            {Number(batch.availableKg || 0).toLocaleString("en-BD")} kg
                          </p>

                          <p className="mt-0.5 text-[8px] text-white/40">
                            Total: {batch.totalKg || 0} kg
                          </p>
                        </div>

                        <div className="rounded-lg border border-white/10 bg-white/[0.045] p-2.5">
                          <div className="flex items-center gap-1.5 text-white/45">
                            <Sprout size={11} />
                            <span className="text-[8px] font-semibold">
                              Price / KG
                            </span>
                          </div>

                          <p className="mt-1.5 text-[11px] font-extrabold text-[#EAC47E]">
                            {formatCurrency(batch.pricePerKg)}
                          </p>
                        </div>

                        <div className="rounded-lg border border-white/10 bg-white/[0.045] p-2.5">
                          <div className="flex items-center gap-1.5 text-white/45">
                            <Package size={11} />
                            <span className="text-[8px] font-semibold">
                              Min. Order
                            </span>
                          </div>

                          <p className="mt-1.5 text-[11px] font-extrabold text-white">
                            {batch.minOrderKg || 1} kg
                          </p>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="mt-3 flex flex-wrap items-center justify-end gap-2 border-t border-white/10 pt-3">
                        {batch.status === "open" && (
                          <>
                            {/* Edit Button */}
                            <button
                              onClick={() => openEditModal(batch)}
                              disabled={actionId === batch._id || savingEdit}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-[#EAC47E]/30 bg-[#EAC47E]/10 px-3 py-2 text-[9px] font-bold text-[#EAC47E] transition hover:bg-[#EAC47E]/20 disabled:opacity-50"
                            >
                              <Pencil size={11} />
                              Edit
                            </button>

                            <button
                              onClick={() => cancelBatch(batch)}
                              disabled={actionId === batch._id}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-red-300/20 bg-red-300/10 px-3 py-2 text-[9px] font-bold text-red-200 transition hover:bg-red-300/20 disabled:opacity-50"
                            >
                              {actionId === batch._id ? (
                                <Loader2 size={11} className="animate-spin" />
                              ) : (
                                <Ban size={11} />
                              )}
                              Cancel
                            </button>

                            <button
                              onClick={() =>
                                updateBatchStatus(batch, "dispatched")
                              }
                              disabled={actionId === batch._id}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-[#EAC47E] px-3 py-2 text-[9px] font-extrabold text-[#173D2B] transition hover:bg-white disabled:opacity-50"
                            >
                              {actionId === batch._id ? (
                                <Loader2 size={11} className="animate-spin" />
                              ) : (
                                <Truck size={11} />
                              )}
                              Mark Dispatched
                            </button>
                          </>
                        )}

                        {batch.status === "dispatched" && (
                          <button
                            onClick={() =>
                              updateBatchStatus(batch, "delivered")
                            }
                            disabled={actionId === batch._id}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#EAC47E] px-3 py-2 text-[9px] font-extrabold text-[#173D2B] transition hover:bg-white disabled:opacity-50"
                          >
                            {actionId === batch._id ? (
                              <Loader2 size={11} className="animate-spin" />
                            ) : (
                              <CheckCircle2 size={11} />
                            )}
                            Mark Delivered
                          </button>
                        )}

                        {batch.status === "delivered" && (
                          <span className="inline-flex items-center gap-1.5 rounded-lg border border-purple-300/20 bg-purple-300/10 px-3 py-2 text-[9px] font-bold text-purple-200">
                            <CheckCircle2 size={11} />
                            Completed
                          </span>
                        )}

                        {batch.status === "cancelled" && (
                          <span className="inline-flex items-center gap-1.5 rounded-lg border border-red-300/20 bg-red-300/10 px-3 py-2 text-[9px] font-bold text-red-200">
                            <Ban size={11} />
                            Cancelled
                          </span>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          {/* Edit Batch Modal */}
          {editingBatch && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm">
              <div className="my-auto w-full max-w-2xl rounded-2xl border border-white/20 bg-[#103B2A] p-5 shadow-2xl sm:p-7">
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-extrabold text-white">
                      Edit Harvest Batch
                    </h2>
                    <p className="mt-1 text-[10px] text-white/50">
                      Update your batch information and pricing.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={closeEditModal}
                    disabled={savingEdit}
                    className="rounded-lg border border-white/10 bg-white/10 p-2 text-white/70 hover:bg-white/20 disabled:opacity-50"
                  >
                    <X size={18} />
                  </button>
                </div>

                <form onSubmit={saveBatchChanges}>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {/* Title */}
                    <div className="sm:col-span-2">
                      <label className="mb-2 block text-[10px] font-bold text-white/70">
                        Batch Title *
                      </label>
                      <input
                        name="title"
                        value={editForm.title}
                        onChange={handleEditChange}
                        required
                        className="w-full rounded-xl border border-white/15 bg-white/[0.07] px-4 py-3 text-sm text-white outline-none focus:border-[#EAC47E]"
                      />
                    </div>

                    {/* Description */}
                    <div className="sm:col-span-2">
                      <label className="mb-2 block text-[10px] font-bold text-white/70">
                        Description
                      </label>
                      <textarea
                        name="description"
                        value={editForm.description}
                        onChange={handleEditChange}
                        rows={3}
                        className="w-full rounded-xl border border-white/15 bg-white/[0.07] px-4 py-3 text-sm text-white outline-none focus:border-[#EAC47E]"
                      />
                    </div>

                    {/* District */}
                    <div>
                      <label className="mb-2 block text-[10px] font-bold text-white/70">
                        District *
                      </label>
                      <input
                        name="district"
                        value={editForm.district}
                        onChange={handleEditChange}
                        required
                        className="w-full rounded-xl border border-white/15 bg-white/[0.07] px-4 py-3 text-sm text-white outline-none focus:border-[#EAC47E]"
                      />
                    </div>

                    {/* Harvest Date */}
                    <div>
                      <label className="mb-2 block text-[10px] font-bold text-white/70">
                        Harvest Date *
                      </label>
                      <input
                        type="date"
                        name="harvestDate"
                        value={editForm.harvestDate}
                        onChange={handleEditChange}
                        required
                        min={new Date().toLocaleDateString("en-CA")}
                        className="w-full rounded-xl border border-white/15 bg-white/[0.07] px-4 py-3 text-sm text-white outline-none focus:border-[#EAC47E]"
                      />
                    </div>

                    {/* Total Quantity */}
                    <div>
                      <label className="mb-2 block text-[10px] font-bold text-white/70">
                        Total Quantity (KG) *
                      </label>
                      <input
                        type="number"
                        name="totalKg"
                        min={1}
                        step="1"
                        value={editForm.totalKg}
                        onChange={handleEditChange}
                        required
                        className="w-full rounded-xl border border-white/15 bg-white/[0.07] px-4 py-3 text-sm text-white outline-none focus:border-[#EAC47E]"
                      />
                    </div>

                    {/* Price */}
                    <div>
                      <label className="mb-2 block text-[10px] font-bold text-white/70">
                        Price Per KG (৳) *
                      </label>
                      <input
                        type="number"
                        name="pricePerKg"
                        min="0.01"
                        step="0.01"
                        value={editForm.pricePerKg}
                        onChange={handleEditChange}
                        required
                        className="w-full rounded-xl border border-white/15 bg-white/[0.07] px-4 py-3 text-sm text-white outline-none focus:border-[#EAC47E]"
                      />
                    </div>

                    {/* Minimum Order */}
                    <div>
                      <label className="mb-2 block text-[10px] font-bold text-white/70">
                        Minimum Order (KG) *
                      </label>
                      <input
                        type="number"
                        name="minOrderKg"
                        min={1}
                        step="1"
                        value={editForm.minOrderKg}
                        onChange={handleEditChange}
                        required
                        className="w-full rounded-xl border border-white/15 bg-white/[0.07] px-4 py-3 text-sm text-white outline-none focus:border-[#EAC47E]"
                      />
                    </div>

                    {/* Delivery Charge */}
                    <div>
                      <label className="mb-2 block text-[10px] font-bold text-white/70">
                        Delivery Charge (৳)
                      </label>
                      <input
                        type="number"
                        name="deliveryCharge"
                        min={0}
                        step="0.01"
                        value={editForm.deliveryCharge}
                        onChange={handleEditChange}
                        className="w-full rounded-xl border border-white/15 bg-white/[0.07] px-4 py-3 text-sm text-white outline-none focus:border-[#EAC47E]"
                      />
                    </div>

                    {/* Image URL */}
                    <div className="sm:col-span-2">
                      <label className="mb-2 block text-[10px] font-bold text-white/70">
                        Image URL
                      </label>
                      <input
                        type="url"
                        name="image"
                        value={editForm.image}
                        onChange={handleEditChange}
                        placeholder="https://example.com/image.jpg"
                        className="w-full rounded-xl border border-white/15 bg-white/[0.07] px-4 py-3 text-sm text-white outline-none placeholder:text-white/30 focus:border-[#EAC47E]"
                      />
                    </div>
                  </div>

                  <p className="mt-4 text-[10px] leading-5 text-white/45">
                    Note: Already sold quantity cannot be reduced. Only
                    open batches can be edited.
                  </p>

                  <div className="mt-6 flex flex-wrap justify-end gap-3 border-t border-white/10 pt-5">
                    <button
                      type="button"
                      onClick={closeEditModal}
                      disabled={savingEdit}
                      className="rounded-xl border border-white/15 bg-white/[0.07] px-5 py-3 text-[10px] font-bold text-white/70 transition hover:bg-white/15 disabled:opacity-50"
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={savingEdit}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#EAC47E] px-5 py-3 text-[10px] font-extrabold text-[#173D2B] transition hover:bg-white disabled:opacity-50"
                    >
                      {savingEdit ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        <Save size={14} />
                      )}
                      {savingEdit ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Footer */}
          <footer className="mt-14 flex flex-col items-center justify-between gap-3 border-t border-white/15 pt-7 text-center text-[9px] text-white/40 sm:flex-row sm:text-left">
            <p>© 2026 KrishiHaat. All rights reserved.</p>

            <p className="font-medium tracking-wide">
              FRESHNESS BEGINS AT THE FARM.
            </p>
          </footer>
        </main>
      </div>
    </div>
  );
}