"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ImagePlus,
  CalendarDays,
  MapPin,
  Package,
  Banknote,
  Truck,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
  Plus,
  Sprout,
  Layers3,
  Sparkles,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const initialForm = {
  cropId: "",
  title: "",
  description: "",
  image: "",
  district: "",
  harvestDate: "",
  totalKg: "",
  pricePerKg: "",
  minOrderKg: "",
  deliveryCharge: "0",
};

export default function AddBatchPage() {
  const router = useRouter();

  const [form, setForm] = useState(initialForm);
  const [crops, setCrops] = useState([]);
  const [loadingCrops, setLoadingCrops] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [generatingDescription, setGeneratingDescription] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [todayDate, setTodayDate] = useState("");
  const [currentYear, setCurrentYear] = useState("");

  useEffect(() => {
    const today = new Date();

    setTodayDate(
      [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0"),
      ].join("-")
    );

    setCurrentYear(String(today.getFullYear()));
  }, []);

  useEffect(() => {
    const fetchCrops = async () => {
      try {
        setLoadingCrops(true);

        const response = await fetch(`${API_URL}/crops`, {
          credentials: "include",
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Could not load crops.");
        }

        setCrops(
          (data.crops || []).filter(
            (crop) => crop.isActive !== false
          )
        );
      } catch (err) {
        setError(err.message || "Failed to load crops.");
      } finally {
        setLoadingCrops(false);
      }
    };

    fetchCrops();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  // Generate batch description using Gemini AI
  const handleGenerateDescription = async () => {
    setError("");
    setSuccess("");

    const selectedCrop = crops.find(
      (crop) => crop._id === form.cropId
    );

    if (!selectedCrop) {
      setError("Please select a crop first.");
      return;
    }

    if (!form.title.trim() || !form.district.trim()) {
      setError("Please enter the batch title and district first.");
      return;
    }

    const totalKg = Number(form.totalKg);
    const pricePerKg = Number(form.pricePerKg);
    const minOrderKg = Number(form.minOrderKg);
    const deliveryCharge = Number(form.deliveryCharge || 0);

    if (
      !Number.isFinite(totalKg) ||
      totalKg <= 0 ||
      !Number.isFinite(pricePerKg) ||
      pricePerKg <= 0
    ) {
      setError("Please enter valid quantity and price before generating.");
      return;
    }

    if (
      !Number.isFinite(minOrderKg) ||
      minOrderKg <= 0 ||
      minOrderKg > totalKg
    ) {
      setError("Please enter a valid minimum order quantity.");
      return;
    }

    if (!form.harvestDate) {
      setError("Please select a harvest date first.");
      return;
    }

    try {
      setGeneratingDescription(true);

      const response = await fetch(
        `${API_URL}/ai/batch-description`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            cropName: selectedCrop.name,
            category: selectedCrop.category || "Fresh Produce",
            title: form.title.trim(),
            district: form.district.trim(),
            availableKg: totalKg,
            pricePerKg,
            minOrderKg,
            harvestDate: form.harvestDate,
            deliveryCharge,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Could not generate description."
        );
      }

      setForm((prev) => ({
        ...prev,
        description: data.description,
      }));

      setSuccess(
        "AI description generated! You can edit it before creating your batch."
      );
    } catch (err) {
      setError(
        err.message ||
          "AI description generation failed. Please try again."
      );
    } finally {
      setGeneratingDescription(false);
    }
  };

  // Create batch
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (submitting) return;

    setError("");
    setSuccess("");

    if (!form.cropId) {
      setError("Please select a crop.");
      return;
    }

    if (!form.title.trim() || !form.district.trim()) {
      setError("Please complete all required fields.");
      return;
    }

    const totalKg = Number(form.totalKg);
    const pricePerKg = Number(form.pricePerKg);
    const minOrderKg = Number(form.minOrderKg);
    const deliveryCharge = Number(form.deliveryCharge || 0);

    if (
      !Number.isInteger(totalKg) ||
      !Number.isInteger(minOrderKg) ||
      totalKg < 1 ||
      minOrderKg < 1 ||
      minOrderKg > totalKg
    ) {
      setError(
        "Please enter valid quantities. Minimum order cannot exceed total quantity."
      );
      return;
    }

    if (!Number.isFinite(pricePerKg) || pricePerKg <= 0) {
      setError("Price per KG must be greater than zero.");
      return;
    }

    if (!Number.isFinite(deliveryCharge) || deliveryCharge < 0) {
      setError("Delivery charge cannot be negative.");
      return;
    }

    if (!form.harvestDate) {
      setError("Please select a harvest date.");
      return;
    }

    if (new Date(`${form.harvestDate}T23:59:59`) <= new Date()) {
      setError("Please select a future harvest date.");
      return;
    }

    const payload = {
      cropId: form.cropId,
      title: form.title.trim(),
      description: form.description.trim(),
      image: form.image.trim(),
      district: form.district.trim(),
      harvestDate: form.harvestDate,
      totalKg,
      pricePerKg,
      minOrderKg,
      deliveryCharge,
    };

    try {
      setSubmitting(true);

      const response = await fetch(`${API_URL}/batches`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to create batch.");
      }

      setSuccess("Harvest batch created successfully!");

      setTimeout(() => {
        router.push("/dashboard/operator/my-batches");
        router.refresh();
      }, 1200);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-white/10 bg-[#061F17] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-[#D6B56D] focus:ring-2 focus:ring-[#D6B56D]/10 disabled:cursor-not-allowed disabled:opacity-50";

  const labelClass =
    "mb-2.5 block text-sm font-medium text-white/80";

  return (
    <main className="min-h-screen bg-[#0B3023] text-white">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0B3023]/95 backdrop-blur-xl">
        <div className="flex min-h-[90px] items-center justify-between gap-3 px-5 sm:px-8 lg:px-10">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <Link
              href="/dashboard/operator/my-batches"
              aria-label="Back to My Batches"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 text-white transition hover:border-[#D6B56D] hover:bg-white/5 hover:text-[#D6B56D]"
            >
              <ArrowLeft size={21} />
            </Link>

            <div className="min-w-0">
              <p className="mb-1 text-xs font-medium text-white/40">
                Operator / My Batches
              </p>
              <h1 className="truncate text-lg font-bold tracking-tight sm:text-2xl">
                Create New Batch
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

      <div className="mx-auto max-w-4xl px-5 py-10 sm:px-8 lg:py-14">
        <div className="mb-9">
          <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#D6B56D]/20 bg-[#D6B56D]/10 text-[#D6B56D]">
            <Plus size={28} />
          </div>

          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-[#D6B56D]">
            Operator Workspace
          </p>

          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Add New Harvest Batch
          </h2>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-white/55 sm:text-base">
            Share your upcoming harvest with customers.
            Fill in the details below to make your fresh
            produce available for pre-orders.
          </p>
        </div>

        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-400/20 bg-red-500/10 p-4 text-sm text-red-200">
            <AlertCircle size={20} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-emerald-400/20 bg-emerald-500/10 p-4 text-sm text-emerald-200">
            <CheckCircle2 size={20} className="mt-0.5 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-7">
          <section className="rounded-2xl border border-white/10 bg-white/[0.035] p-5 shadow-xl shadow-black/5 sm:p-7">
            <div className="mb-6 flex items-center gap-3 border-b border-white/10 pb-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D6B56D]/10 text-[#D6B56D]">
                <Sprout size={21} />
              </div>
              <div>
                <h3 className="font-semibold">Crop Information</h3>
                <p className="mt-1 text-xs text-white/40">
                  Select an active crop from the available list.
                </p>
              </div>
            </div>

            <label className={labelClass}>
              Select Crop <span className="text-red-400">*</span>
            </label>

            <select
              name="cropId"
              value={form.cropId}
              onChange={handleChange}
              required
              disabled={loadingCrops}
              className={inputClass}
            >
              <option value="">
                {loadingCrops ? "Loading available crops..." : "Choose a crop"}
              </option>

              {crops.map((crop) => (
                <option key={crop._id} value={crop._id}>
                  {crop.name}
                  {crop.category ? ` — ${crop.category}` : ""}
                </option>
              ))}
            </select>

            {!loadingCrops && crops.length === 0 && (
              <p className="mt-2 text-xs text-amber-300">
                No active crops found. Please contact the admin.
              </p>
            )}
          </section>

          <section className="rounded-2xl border border-white/10 bg-white/[0.035] p-5 shadow-xl shadow-black/5 sm:p-7">
            <div className="mb-6 flex items-center gap-3 border-b border-white/10 pb-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D6B56D]/10 text-[#D6B56D]">
                <Package size={21} />
              </div>
              <div>
                <h3 className="font-semibold">Batch Details</h3>
                <p className="mt-1 text-xs text-white/40">
                  Tell customers about your upcoming harvest.
                </p>
              </div>
            </div>

            <div className="space-y-5">
              <div>
                <label className={labelClass}>
                  Batch Title <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="e.g. Fresh Potato Harvest"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-3">
                  <label className="text-sm font-medium text-white/80">
                    Description
                  </label>

                  <button
                    type="button"
                    onClick={handleGenerateDescription}
                    disabled={generatingDescription || submitting}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#D6B56D]/30 bg-[#D6B56D]/10 px-4 py-2.5 text-xs font-semibold text-[#E8CB8D] transition hover:border-[#D6B56D] hover:bg-[#D6B56D]/20 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {generatingDescription ? (
                      <>
                        <LoaderCircle size={16} className="animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Sparkles size={16} />
                        Generate with AI
                      </>
                    )}
                  </button>
                </div>

                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows={5}
                  placeholder="Write your harvest description or generate one with AI..."
                  className={`${inputClass} resize-y`}
                />

                <p className="mt-2 text-xs leading-5 text-white/40">
                  AI will create a description using your batch details.
                  You can edit the generated text before publishing.
                </p>
              </div>

              <div>
                <label className={labelClass}>Product Image URL</label>
                <div className="relative">
                  <ImagePlus
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-white/35"
                  />
                  <input
                    type="url"
                    name="image"
                    value={form.image}
                    onChange={handleChange}
                    placeholder="https://example.com/crop-image.jpg"
                    className={`${inputClass} pl-11`}
                  />
                </div>
                <p className="mt-2 text-xs text-white/35">
                  Optional. Paste a publicly accessible image URL.
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-white/10 bg-white/[0.035] p-5 shadow-xl shadow-black/5 sm:p-7">
            <div className="mb-6 flex items-center gap-3 border-b border-white/10 pb-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D6B56D]/10 text-[#D6B56D]">
                <CalendarDays size={21} />
              </div>
              <div>
                <h3 className="font-semibold">Harvest & Location</h3>
                <p className="mt-1 text-xs text-white/40">
                  Set the expected harvest date and location.
                </p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass}>
                  Harvest Date <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <CalendarDays
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-white/35"
                  />
                  <input
                    type="date"
                    name="harvestDate"
                    value={form.harvestDate}
                    onChange={handleChange}
                    min={todayDate || undefined}
                    required
                    className={`${inputClass} pl-11 [color-scheme:dark]`}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>
                  District <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <MapPin
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-white/35"
                  />
                  <input
                    type="text"
                    name="district"
                    value={form.district}
                    onChange={handleChange}
                    placeholder="e.g. Dhaka"
                    required
                    className={`${inputClass} pl-11`}
                  />
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-white/10 bg-white/[0.035] p-5 shadow-xl shadow-black/5 sm:p-7">
            <div className="mb-6 flex items-center gap-3 border-b border-white/10 pb-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D6B56D]/10 text-[#D6B56D]">
                <Banknote size={21} />
              </div>
              <div>
                <h3 className="font-semibold">Quantity & Pricing</h3>
                <p className="mt-1 text-xs text-white/40">
                  Set your available harvest quantity and prices.
                </p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass}>
                  Total Quantity (KG) <span className="text-red-400">*</span>
                </label>
                <input
                  type="number"
                  name="totalKg"
                  value={form.totalKg}
                  onChange={handleChange}
                  min="1"
                  step="1"
                  placeholder="e.g. 500"
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Price per KG (৳) <span className="text-red-400">*</span>
                </label>
                <input
                  type="number"
                  name="pricePerKg"
                  value={form.pricePerKg}
                  onChange={handleChange}
                  min="0.01"
                  step="0.01"
                  placeholder="e.g. 80"
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Minimum Order (KG) <span className="text-red-400">*</span>
                </label>
                <input
                  type="number"
                  name="minOrderKg"
                  value={form.minOrderKg}
                  onChange={handleChange}
                  min="1"
                  step="1"
                  placeholder="e.g. 5"
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Delivery Charge (৳)</label>
                <div className="relative">
                  <Truck
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-white/35"
                  />
                  <input
                    type="number"
                    name="deliveryCharge"
                    value={form.deliveryCharge}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                    placeholder="0"
                    className={`${inputClass} pl-11`}
                  />
                </div>
              </div>
            </div>

            <div className="mt-6 rounded-xl border border-[#D6B56D]/15 bg-[#D6B56D]/5 p-4">
              <div className="flex items-start gap-3">
                <Banknote
                  size={20}
                  className="mt-0.5 shrink-0 text-[#D6B56D]"
                />
                <div>
                  <p className="text-sm font-medium text-[#E8CB8D]">
                    Pricing Information
                  </p>
                  <p className="mt-1 text-xs leading-6 text-white/50">
                    Customers pay according to their ordered quantity
                    and your listed price. Delivery charge is added separately.
                  </p>
                </div>
              </div>
            </div>
          </section>

          <div className="flex flex-col-reverse gap-3 pb-8 sm:flex-row sm:justify-end">
            <Link
              href="/dashboard/operator/my-batches"
              className="rounded-xl border border-white/10 px-7 py-3.5 text-center text-sm font-medium text-white/70 transition hover:border-white/20 hover:bg-white/5 hover:text-white"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={
                submitting ||
                generatingDescription ||
                loadingCrops ||
                crops.length === 0
              }
              className="flex items-center justify-center gap-2 rounded-xl bg-[#D6B56D] px-8 py-3.5 text-sm font-bold text-[#092A1F] shadow-lg shadow-[#D6B56D]/10 transition hover:bg-[#E8CB8D] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <LoaderCircle size={18} className="animate-spin" />
                  Creating Batch...
                </>
              ) : (
                <>
                  <Plus size={18} />
                  Create Harvest Batch
                </>
              )}
            </button>
          </div>
        </form>

        <footer className="border-t border-white/10 py-6 text-center text-xs text-white/35">
          © {currentYear || "2027"} KrishiHaat. Growing together, delivering freshness.
        </footer>
      </div>
    </main>
  );
}