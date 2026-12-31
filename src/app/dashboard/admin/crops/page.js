
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Wheat,
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Leaf,
  RefreshCw,
  ImagePlus,
  ArrowUpRight,
  Sprout,
  Package,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const categories = [
  "Fruit",
  "Vegetable",
  "Rice & Grain",
  "Fish",
  "Honey & Dairy",
  "Spice",
];

const emptyForm = {
  name: "",
  category: "Vegetable",
  image: "",
  season: "",
  description: "",
  isActive: true,
};

const glassCard =
  "border border-white/15 bg-white/[0.09] shadow-[0_12px_35px_rgba(0,0,0,0.16)] backdrop-blur-2xl";

const glassHover =
  "transition-all duration-300 hover:-translate-y-1 hover:border-white/25 hover:bg-white/[0.13] hover:shadow-[0_18px_40px_rgba(0,0,0,0.2)]";

export default function CropManagementPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCrop, setEditingCrop] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      router.replace("/login");
      return;
    }

    if (session.user.role !== "admin") {
      router.replace(
        session.user.role === "operator"
          ? "/dashboard/operator"
          : "/dashboard/user"
      );
    }
  }, [session, isPending, router]);

  const loadCrops = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/crops/admin/all`, {
        credentials: "include",
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not load crops.");
      }

      setCrops(data.crops || []);
    } catch (err) {
      setError(err.message || "Failed to load crops.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isPending && session?.user?.role === "admin") {
      loadCrops();
    }
  }, [isPending, session]);

  const openCreateModal = () => {
    setEditingCrop(null);
    setForm(emptyForm);
    setMessage("");
    setError("");
    setModalOpen(true);
  };

  const openEditModal = (crop) => {
    setEditingCrop(crop);

    setForm({
      name: crop.name || "",
      category: crop.category || "Vegetable",
      image: crop.image || "",
      season: crop.season || "",
      description: crop.description || "",
      isActive: crop.isActive !== false,
    });

    setMessage("");
    setError("");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;

    setModalOpen(false);
    setEditingCrop(null);
    setForm(emptyForm);
  };

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const isEditing = Boolean(editingCrop);

      const response = await fetch(
        isEditing
          ? `${API_URL}/crops/${editingCrop._id}`
          : `${API_URL}/crops`,
        {
          method: isEditing ? "PATCH" : "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(form),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not save crop.");
      }

      setModalOpen(false);
      setEditingCrop(null);
      setForm(emptyForm);

      setMessage(
        isEditing
          ? "Crop updated successfully."
          : "New crop added successfully."
      );

      await loadCrops();
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (crop) => {
    try {
      setError("");
      setMessage("");

      const response = await fetch(`${API_URL}/crops/${crop._id}`, {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          isActive: !crop.isActive,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Could not update crop status."
        );
      }

      setMessage(
        crop.isActive
          ? `${crop.name} has been deactivated.`
          : `${crop.name} has been activated.`
      );

      await loadCrops();
    } catch (err) {
      setError(err.message || "Status update failed.");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;

    try {
      setDeleting(true);
      setError("");

      const response = await fetch(
        `${API_URL}/crops/${deleteTarget._id}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not delete crop.");
      }

      setMessage(`${deleteTarget.name} deleted successfully.`);
      setDeleteTarget(null);

      await loadCrops();
    } catch (err) {
      setDeleteTarget(null);
      setError(err.message || "Crop deletion failed.");
    } finally {
      setDeleting(false);
    }
  };

  const filteredCrops = crops.filter((crop) => {
    const query = search.toLowerCase();

    const matchesSearch =
      crop.name?.toLowerCase().includes(query) ||
      crop.category?.toLowerCase().includes(query);

    const matchesFilter =
      filter === "all" ||
      (filter === "active" && crop.isActive) ||
      (filter === "inactive" && !crop.isActive);

    return matchesSearch && matchesFilter;
  });

  const activeCrops = crops.filter((crop) => crop.isActive);
  const inactiveCrops = crops.filter((crop) => !crop.isActive);

  if (isPending || !session?.user || session.user.role !== "admin") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B3023]">
        <Loader2
          className="animate-spin text-[#EAC47E]"
          size={32}
        />
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0B3023] px-5 py-8 text-white sm:px-8 lg:px-10 lg:py-10">

      {/* Background Decoration */}
      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full border border-white/[0.06]" />
      <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full border border-[#EAC47E]/[0.08]" />
      <div className="pointer-events-none absolute -bottom-40 -left-32 h-96 w-96 rounded-full border border-white/[0.05]" />

      <div className="relative z-10 mx-auto max-w-[1600px]">

        {/* Page Heading */}
        <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">

          <div>
            <div className="mb-4 flex items-center gap-2 text-[9px] font-extrabold uppercase tracking-[2px] text-white/45">
              <Sprout size={13} className="text-[#EAC47E]" />
              Administration
              <span className="text-white/25">/</span>
              Crop Management
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Crop Management
              <span className="text-[#EAC47E]">.</span>
            </h1>

            <p className="mt-3 max-w-xl text-xs leading-6 text-white/55 sm:text-sm">
              Manage the master crop catalogue and control which crops
              are available for farmer harvest batches.
            </p>
          </div>

          <button
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 self-start rounded-xl bg-[#EAC47E] px-5 py-3.5 text-[11px] font-extrabold text-[#173D2B] shadow-lg transition hover:-translate-y-0.5 hover:bg-white sm:self-auto"
          >
            <Plus size={17} />
            Add New Crop
          </button>
        </div>

        {/* Success Message */}
        {message && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-emerald-300/20 bg-emerald-400/10 px-4 py-4 text-xs text-emerald-100 backdrop-blur-xl">
            <CheckCircle2
              size={18}
              className="shrink-0 text-emerald-300"
            />

            <span>{message}</span>

            <button
              onClick={() => setMessage("")}
              className="ml-auto rounded-lg p-1 transition hover:bg-white/10"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-red-300/20 bg-red-400/10 px-4 py-4 text-xs text-red-100 backdrop-blur-xl">
            <AlertCircle
              size={18}
              className="shrink-0 text-red-300"
            />

            <span>{error}</span>

            <button
              onClick={() => setError("")}
              className="ml-auto rounded-lg p-1 transition hover:bg-white/10"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* Statistics */}
        <section className="mb-8 grid gap-4 sm:grid-cols-3">

          {[
            {
              label: "Total Crops",
              value: crops.length,
              detail: "Complete crop catalogue",
              icon: Wheat,
              accent: "text-[#EAC47E]",
              iconBg: "bg-[#EAC47E]/10",
            },
            {
              label: "Active Crops",
              value: activeCrops.length,
              detail: "Available for new batches",
              icon: CheckCircle2,
              accent: "text-emerald-200",
              iconBg: "bg-emerald-300/10",
            },
            {
              label: "Inactive Crops",
              value: inactiveCrops.length,
              detail: "Currently unavailable",
              icon: Leaf,
              accent: "text-orange-200",
              iconBg: "bg-orange-300/10",
            },
          ].map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className={`relative overflow-hidden rounded-2xl p-5 ${glassCard} ${glassHover}`}
              >
                <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full border border-white/[0.06]" />

                <div className="relative flex items-center justify-between">
                  <p className="text-[10px] font-bold tracking-wide text-white/55">
                    {stat.label}
                  </p>

                  <span
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.iconBg} ${stat.accent}`}
                  >
                    <Icon size={20} />
                  </span>
                </div>

                <div className="relative mt-5">
                  <p className="text-3xl font-extrabold tabular-nums">
                    {loading ? "—" : stat.value}
                  </p>

                  <p className="mt-2 text-[9px] text-white/40">
                    {stat.detail}
                  </p>
                </div>
              </div>
            );
          })}
        </section>

        {/* Crop Catalogue */}
        <section className={`overflow-hidden rounded-2xl ${glassCard}`}>

          {/* Table Header */}
          <div className="border-b border-white/10 p-5 sm:p-6">

            <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-base font-extrabold">
                  All Crops
                </h2>

                <p className="mt-1 text-[10px] text-white/45">
                  {filteredCrops.length} crop records found
                </p>
              </div>

              <div className="flex items-center gap-2 text-[9px] font-bold tracking-wide text-white/40">
                <Package size={14} />
                MASTER CATALOGUE
              </div>
            </div>

            {/* Search and Filters */}
            <div className="flex flex-col gap-3 sm:flex-row">

              <div className="flex flex-1 items-center gap-3 rounded-xl border border-white/15 bg-black/10 px-4 py-3 transition focus-within:border-[#EAC47E]/50">
                <Search
                  size={16}
                  className="shrink-0 text-white/40"
                />

                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search crop name or category..."
                  className="w-full bg-transparent text-xs text-white outline-none placeholder:text-white/35"
                />

                {search && (
                  <button
                    onClick={() => setSearch("")}
                    className="text-white/40 hover:text-white"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>

              <select
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
                className="rounded-xl border border-white/15 bg-[#123D2B] px-4 py-3 text-xs font-semibold text-white outline-none transition focus:border-[#EAC47E]/50"
              >
                <option value="all">All Crops</option>
                <option value="active">Active Only</option>
                <option value="inactive">Inactive Only</option>
              </select>

              <button
                onClick={loadCrops}
                disabled={loading}
                className="flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.07] px-4 py-3 text-xs font-bold text-white/80 transition hover:bg-white/[0.14] disabled:opacity-50"
              >
                <RefreshCw
                  size={14}
                  className={loading ? "animate-spin" : ""}
                />
                Refresh
              </button>
            </div>
          </div>

          {/* Table Content */}
          {loading ? (
            <div className="flex flex-col items-center justify-center gap-4 py-24 text-white/50">
              <Loader2
                className="animate-spin text-[#EAC47E]"
                size={28}
              />

              <p className="text-xs">
                Loading crop catalogue...
              </p>
            </div>
          ) : filteredCrops.length === 0 ? (
            <div className="px-5 py-24 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.06] text-white/40">
                <Wheat size={28} />
              </div>

              <h3 className="mt-5 text-sm font-extrabold">
                No crops found
              </h3>

              <p className="mt-2 text-xs text-white/45">
                Try another search or add a new crop.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] text-left">

                <thead>
                  <tr className="border-b border-white/10 bg-white/[0.035] text-[9px] font-bold uppercase tracking-[1.5px] text-white/40">
                    <th className="px-6 py-5">Crop</th>
                    <th className="px-6 py-5">Category</th>
                    <th className="px-6 py-5">Season</th>
                    <th className="px-6 py-5">Status</th>
                    <th className="px-6 py-5 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredCrops.map((crop) => (
                    <tr
                      key={crop._id}
                      className="border-b border-white/[0.07] last:border-0 transition hover:bg-white/[0.045]"
                    >

                      {/* Crop */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">

                          <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-white/[0.08]">
                            {crop.image ? (
                              <img
                                src={crop.image}
                                alt={crop.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <Wheat
                                size={21}
                                className="text-[#EAC47E]"
                              />
                            )}
                          </div>

                          <div>
                            <p className="text-xs font-extrabold text-white">
                              {crop.name}
                            </p>

                            <p className="mt-1 max-w-[230px] truncate text-[9px] text-white/40">
                              {crop.description || "No description"}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="px-6 py-4">
                        <span className="inline-flex rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-[9px] font-bold text-white/75">
                          {crop.category}
                        </span>
                      </td>

                      {/* Season */}
                      <td className="px-6 py-4 text-[10px] text-white/55">
                        {crop.season || "—"}
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4">
                        {crop.isActive ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/20 bg-emerald-300/10 px-3 py-1.5 text-[9px] font-bold text-emerald-200">
                            <CheckCircle2 size={11} />
                            Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-[9px] font-bold text-white/50">
                            <X size={11} />
                            Inactive
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">

                          <button
                            onClick={() => openEditModal(crop)}
                            title="Edit crop"
                            className="rounded-lg border border-white/15 bg-white/[0.06] p-2.5 text-white/70 transition hover:border-[#EAC47E]/30 hover:bg-[#EAC47E]/10 hover:text-[#EAC47E]"
                          >
                            <Pencil size={14} />
                          </button>

                          <button
                            onClick={() => handleToggleStatus(crop)}
                            title={crop.isActive ? "Deactivate" : "Activate"}
                            className={`rounded-lg border p-2.5 transition ${
                              crop.isActive
                                ? "border-amber-300/20 bg-amber-300/[0.06] text-amber-200 hover:bg-amber-300/15"
                                : "border-emerald-300/20 bg-emerald-300/[0.06] text-emerald-200 hover:bg-emerald-300/15"
                            }`}
                          >
                            {crop.isActive ? (
                              <X size={14} />
                            ) : (
                              <CheckCircle2 size={14} />
                            )}
                          </button>

                          <button
                            onClick={() => setDeleteTarget(crop)}
                            title="Delete crop"
                            className="rounded-lg border border-red-300/15 bg-red-300/[0.05] p-2.5 text-red-200 transition hover:bg-red-300/15"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Footer */}
        <div className="mt-6 flex flex-col justify-between gap-2 text-[9px] text-white/35 sm:flex-row sm:items-center">
          <span>KrishiHaat · Admin Crop Catalogue Management</span>
          <span>{activeCrops.length} active crop(s)</span>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/65 p-4 backdrop-blur-md">

          <div className="relative my-auto w-full max-w-xl overflow-hidden rounded-[24px] border border-white/20 bg-[#103D2B] p-6 text-white shadow-[0_25px_80px_rgba(0,0,0,0.45)] sm:p-8">

            <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full border border-white/10" />

            {/* Modal Heading */}
            <div className="relative mb-7 flex items-start justify-between">

              <div>
                <p className="text-[9px] font-extrabold tracking-[2px] text-[#EAC47E]">
                  CROP CATALOGUE
                </p>

                <h2 className="mt-2 text-xl font-extrabold">
                  {editingCrop ? "Edit Crop" : "Add New Crop"}
                </h2>

                <p className="mt-2 text-[10px] text-white/50">
                  Enter the crop information below.
                </p>
              </div>

              <button
                onClick={closeModal}
                disabled={saving}
                className="rounded-xl border border-white/10 bg-white/[0.08] p-2 text-white/70 transition hover:bg-white/[0.16]"
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="relative space-y-4">

              {/* Crop Name */}
              <div>
                <label className="mb-2 block text-[10px] font-bold text-white/75">
                  Crop Name *
                </label>

                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  placeholder="e.g. Fresh Mango"
                  className="w-full rounded-xl border border-white/15 bg-black/10 px-4 py-3 text-xs text-white outline-none transition placeholder:text-white/30 focus:border-[#EAC47E]/60"
                />
              </div>

              {/* Category */}
              <div>
                <label className="mb-2 block text-[10px] font-bold text-white/75">
                  Category *
                </label>

                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-white/15 bg-[#123D2B] px-4 py-3 text-xs text-white outline-none transition focus:border-[#EAC47E]/60"
                >
                  {categories.map((category) => (
                    <option
                      key={category}
                      value={category}
                    >
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              {/* Image URL */}
              <div>
                <label className="mb-2 flex items-center gap-2 text-[10px] font-bold text-white/75">
                  <ImagePlus size={13} className="text-[#EAC47E]" />
                  Image URL
                </label>

                <input
                  name="image"
                  type="url"
                  value={form.image}
                  onChange={handleChange}
                  placeholder="https://example.com/crop-image.jpg"
                  className="w-full rounded-xl border border-white/15 bg-black/10 px-4 py-3 text-xs text-white outline-none transition placeholder:text-white/30 focus:border-[#EAC47E]/60"
                />
              </div>

              {/* Season */}
              <div>
                <label className="mb-2 block text-[10px] font-bold text-white/75">
                  Harvest Season
                </label>

                <input
                  name="season"
                  value={form.season}
                  onChange={handleChange}
                  placeholder="e.g. Summer, Winter, Year-round"
                  className="w-full rounded-xl border border-white/15 bg-black/10 px-4 py-3 text-xs text-white outline-none transition placeholder:text-white/30 focus:border-[#EAC47E]/60"
                />
              </div>

              {/* Description */}
              <div>
                <label className="mb-2 block text-[10px] font-bold text-white/75">
                  Description
                </label>

                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Write a short description about this crop..."
                  className="w-full resize-none rounded-xl border border-white/15 bg-black/10 px-4 py-3 text-xs text-white outline-none transition placeholder:text-white/30 focus:border-[#EAC47E]/60"
                />
              </div>

              {/* Active Toggle */}
              <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-white/[0.06] p-4 transition hover:bg-white/[0.10]">
                <input
                  type="checkbox"
                  name="isActive"
                  checked={form.isActive}
                  onChange={handleChange}
                  className="h-4 w-4 accent-[#EAC47E]"
                />

                <span>
                  <span className="block text-xs font-bold text-white">
                    Active Crop
                  </span>

                  <span className="mt-1 block text-[9px] text-white/45">
                    Active crops are available for operator batch creation.
                  </span>
                </span>
              </label>

              {/* Modal Actions */}
              <div className="flex flex-col-reverse gap-3 pt-4 sm:flex-row sm:justify-end">

                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-xl border border-white/15 bg-white/[0.06] px-5 py-3 text-xs font-bold text-white transition hover:bg-white/[0.13]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#EAC47E] px-6 py-3 text-xs font-extrabold text-[#173D2B] transition hover:bg-white disabled:opacity-60"
                >
                  {saving && (
                    <Loader2
                      size={15}
                      className="animate-spin"
                    />
                  )}

                  {editingCrop ? "Save Changes" : "Create Crop"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteTarget && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/65 p-4 backdrop-blur-md">

          <div className="relative w-full max-w-md overflow-hidden rounded-[24px] border border-white/20 bg-[#103D2B] p-7 text-white shadow-[0_25px_80px_rgba(0,0,0,0.45)]">

            <div className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full border border-white/10" />

            <div className="relative flex h-12 w-12 items-center justify-center rounded-xl border border-red-300/20 bg-red-300/10 text-red-200">
              <Trash2 size={22} />
            </div>

            <h3 className="relative mt-5 text-lg font-extrabold">
              Delete this crop?
            </h3>

            <p className="relative mt-3 text-xs leading-6 text-white/60">
              Are you sure you want to delete{" "}
              <strong className="text-white">
                {deleteTarget.name}
              </strong>
              ? If this crop is already used in a batch, the server may
              prevent deletion.
            </p>

            <div className="relative mt-7 flex gap-3">

              <button
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="flex-1 rounded-xl border border-white/15 bg-white/[0.07] px-4 py-3 text-xs font-bold text-white transition hover:bg-white/[0.14]"
              >
                Cancel
              </button>

              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-500 px-4 py-3 text-xs font-extrabold text-white transition hover:bg-red-400 disabled:opacity-60"
              >
                {deleting && (
                  <Loader2
                    size={14}
                    className="animate-spin"
                  />
                )}

                Delete Crop
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
