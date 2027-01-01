
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  MapPin,
  Minus,
  Plus,
  ShoppingBasket,
  Sprout,
  Truck,
  Package,
  X,
  UserRound,
  Phone,
  Mail,
  MapPinned,
  LoaderCircle,
} from "lucide-react";
import { motion } from "framer-motion";
import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const formatPrice = (price) =>
  new Intl.NumberFormat("en-BD").format(Number(price) || 0);

const formatDate = (date) => {
  if (!date) return "Not specified";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "Not specified";

  return parsed.toLocaleDateString("en-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

export default function BatchDetailsPage({ batchId }) {
  const router = useRouter();

  const [batch, setBatch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);

  // Checkout states
  const [showCheckout, setShowCheckout] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  const [profileLoading, setProfileLoading] = useState(false);
  const [pendingOrderId, setPendingOrderId] = useState("");

  const [customer, setCustomer] = useState({
    name: "",
    email: "",
    phone: "",
    district: "",
    address: "",
  });

  useEffect(() => {
    if (!batchId) return;

    let active = true;

    const fetchBatch = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/batches/${batchId}`, {
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Harvest details not found.");
        }

        if (active) {
          setBatch(data.batch);
          setQuantity(Number(data.batch.minOrderKg) || 1);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load harvest details.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchBatch();

    return () => {
      active = false;
    };
  }, [batchId]);

  const minOrder = Number(batch?.minOrderKg) || 1;
  const available = Number(batch?.availableKg) || 0;
  const price = Number(batch?.pricePerKg) || 0;
  const delivery = Number(batch?.deliveryCharge) || 0;

  const isAvailable =
    batch?.status === "open" && available >= minOrder;

  const safeQuantity = Number(quantity) || minOrder;
  const subtotal = safeQuantity * price;
  const total = subtotal + delivery;

  const decreaseQuantity = () => {
    setQuantity((current) =>
      Math.max(minOrder, (Number(current) || minOrder) - 1)
    );
  };

  const increaseQuantity = () => {
    setQuantity((current) =>
      Math.min(available, (Number(current) || minOrder) + 1)
    );
  };

  const handleQuantityChange = (value) => {
    if (value === "") {
      setQuantity("");
      return;
    }

    const number = Number(value);

    if (!Number.isInteger(number)) return;

    setQuantity(Math.min(available, Math.max(minOrder, number)));
  };

  // Open checkout and check login
  const handlePreOrder = async () => {
    if (
      !isAvailable ||
      safeQuantity < minOrder ||
      safeQuantity > available
    ) {
      return;
    }

    try {
      setProfileLoading(true);
      setCheckoutError("");

      const result = await authClient.getSession();

      const session = result?.data?.session;
      const user = result?.data?.user;

      if (!session || !user) {
        router.push(
          `/login?redirect=${encodeURIComponent(`/batches/${batchId}`)}`
        );
        return;
      }

      setCustomer({
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || user.phoneNumber || "",
        district: user.district || "",
        address: "",
      });

      setShowCheckout(true);
    } catch (err) {
      setCheckoutError(
        err.message || "Unable to verify your login. Please try again."
      );
    } finally {
      setProfileLoading(false);
    }
  };

  const handleCustomerChange = (field, value) => {
    setCustomer((current) => ({
      ...current,
      [field]: value,
    }));
  };

  // Create order and initiate payment
  const handleConfirmCheckout = async (e) => {
    e.preventDefault();

    if (
      !customer.phone.trim() ||
      !customer.district.trim() ||
      !customer.address.trim()
    ) {
      setCheckoutError(
        "Please provide your phone number, district and full delivery address."
      );
      return;
    }

    try {
      setCheckoutLoading(true);
      setCheckoutError("");

      let orderId = pendingOrderId;

      // Create the order only once
      if (!orderId) {
        const orderResponse = await fetch(`${API_URL}/orders`, {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            batchId,
            quantityKg: safeQuantity,
            buyerPhone: customer.phone.trim(),
            deliveryAddress: customer.address.trim(),
            deliveryDistrict: customer.district.trim(),
          }),
        });

        const orderData = await orderResponse.json();

        if (!orderResponse.ok || !orderData.success) {
          throw new Error(
            orderData.message || "Unable to create your pre-order."
          );
        }

        orderId = orderData.order?._id;

        if (!orderId) {
          throw new Error("Order was created but its ID was not returned.");
        }

        setPendingOrderId(orderId);
      }

      // Initiate SSLCommerz payment
      const paymentResponse = await fetch(
        `${API_URL}/payments/initiate`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ orderId }),
        }
      );

      const paymentData = await paymentResponse.json();

      if (
        !paymentResponse.ok ||
        !paymentData.success ||
        !paymentData.paymentUrl
      ) {
        throw new Error(
          paymentData.message || "Unable to start payment. Please retry."
        );
      }

      window.location.assign(paymentData.paymentUrl);
    } catch (err) {
      setCheckoutError(
        err.message || "Something went wrong. Please try again."
      );
    } finally {
      setCheckoutLoading(false);
    }
  };

  // Loading
  if (loading) {
    return (
      <main className="relative min-h-screen overflow-hidden bg-[#09291D]">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=2000&q=85"
            alt=""
            className="h-full w-full scale-105 object-cover blur-sm"
          />
          <div className="absolute inset-0 bg-[#09291D]/85 backdrop-blur-sm" />
        </div>

        <div className="relative z-10 mx-auto max-w-6xl animate-pulse px-6 py-16">
          <div className="h-5 w-40 rounded bg-white/10" />

          <div className="mt-8 grid gap-8 md:grid-cols-2">
            <div className="h-80 rounded-3xl bg-white/10" />
            <div className="h-96 rounded-3xl bg-white/10" />
          </div>
        </div>
      </main>
    );
  }

  // Error
  if (error || !batch) {
    return (
      <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#09291D] px-5">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=2000&q=85"
            alt=""
            className="h-full w-full scale-105 object-cover blur-sm"
          />
          <div className="absolute inset-0 bg-[#09291D]/85 backdrop-blur-sm" />
        </div>

        <div className="relative z-10 max-w-md rounded-3xl border border-white/10 bg-white/[0.07] p-9 text-center backdrop-blur-xl">
          <ShoppingBasket
            size={40}
            className="mx-auto text-[#D6B56D]"
          />

          <h1 className="mt-5 text-2xl font-bold text-white">
            Harvest Not Found
          </h1>

          <p className="mt-3 text-sm leading-7 text-white/55">
            {error || "This harvest may no longer be available."}
          </p>

          <Link
            href="/batches"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#D6B56D] px-6 py-3 text-sm font-bold text-[#102B1E]"
          >
            <ArrowLeft size={17} />
            Back to Harvests
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#09291D] text-white">

      {/* Blurred Harvest Background */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=2000&q=90"
          alt=""
          className="h-full w-full scale-110 object-cover blur-[5px]"
        />

        <div className="absolute inset-0 bg-[#09291D]/80" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#061B12]/60 via-[#09291D]/45 to-[#061B12]/85" />
      </div>

      {/* Back to Explore Harvest */}
      <section className="relative z-10 mx-auto max-w-7xl px-6 pt-10 md:px-10 lg:px-12">
        <Link
          href="/batches"
          className="inline-flex items-center gap-3 rounded-2xl border border-[#D6B56D]/30 bg-[#09291D]/70 px-5 py-3.5 text-sm font-bold text-white shadow-lg backdrop-blur-xl transition-all duration-300 hover:-translate-x-1 hover:border-[#D6B56D] hover:bg-[#D6B56D] hover:text-[#102B1E]"
        >
          <ArrowLeft size={18} />
          Explore Harvest
        </Link>
      </section>

      {/* Pre-Order Form */}
      <section className="relative z-10 mx-auto max-w-6xl px-6 py-10 md:px-10 md:py-14">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="grid items-start gap-7 lg:grid-cols-[1fr_0.9fr]"
        >

          {/* Crop Information */}
          <div className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.07] shadow-xl shadow-black/10 backdrop-blur-xl">

            <div className="relative h-[270px] overflow-hidden bg-[#153D2C] sm:h-[350px]">
              {batch.image ? (
                <img
                  src={batch.image}
                  alt={batch.cropName || "Fresh harvest"}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center">
                  <Sprout size={85} className="text-white/25" />
                </div>
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-[#071E15]/80 via-transparent to-transparent" />

              <span className="absolute left-5 top-5 rounded-full border border-white/20 bg-[#09291D]/80 px-4 py-2 text-xs font-semibold text-white backdrop-blur-md">
                {batch.category || "Fresh Harvest"}
              </span>

              <span
                className={`absolute bottom-5 left-5 rounded-full px-4 py-2 text-xs font-bold ${
                  isAvailable
                    ? "bg-emerald-500/90 text-white"
                    : "bg-red-500/90 text-white"
                }`}
              >
                {isAvailable ? "Available for Pre-order" : "Unavailable"}
              </span>
            </div>

            <div className="p-6 sm:p-7">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#D6B56D]">
                Fresh from the farm
              </p>

              <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-bold text-white sm:text-3xl">
                    {batch.title || batch.cropName}
                  </h1>

                  {batch.title && (
                    <p className="mt-1 text-sm text-white/50">
                      {batch.cropName}
                    </p>
                  )}
                </div>

                <div className="text-right">
                  <p className="text-2xl font-extrabold text-[#D6B56D]">
                    ৳{formatPrice(price)}
                  </p>
                  <p className="text-xs text-white/45">per kg</p>
                </div>
              </div>

              <div className="mt-7 grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-white/10 bg-black/10 p-4">
                  <div className="flex items-center gap-2 text-[#D6B56D]">
                    <CalendarDays size={17} />
                    <span className="text-xs text-white/50">
                      Harvest Date
                    </span>
                  </div>
                  <p className="mt-3 text-sm font-bold text-white">
                    {formatDate(batch.harvestDate)}
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-black/10 p-4">
                  <div className="flex items-center gap-2 text-[#D6B56D]">
                    <Package size={17} />
                    <span className="text-xs text-white/50">
                      Available Stock
                    </span>
                  </div>
                  <p className="mt-3 text-sm font-bold text-white">
                    {formatPrice(available)} kg
                  </p>
                </div>

                <div className="col-span-2 rounded-2xl border border-white/10 bg-black/10 p-4">
                  <div className="flex items-center gap-2 text-[#D6B56D]">
                    <MapPin size={17} />
                    <span className="text-xs text-white/50">
                      Farm Location
                    </span>
                  </div>
                  <p className="mt-3 text-sm font-bold text-white">
                    {batch.district || "Not specified"}
                  </p>
                </div>
              </div>

              {batch.farmName && (
                <div className="mt-5 flex items-center gap-3 border-t border-white/10 pt-5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D6B56D]/10">
                    <Sprout size={20} className="text-[#D6B56D]" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-white/40">
                      FARMER GROUP
                    </p>
                    <p className="mt-1 truncate text-sm font-bold text-white">
                      {batch.farmName}
                    </p>
                  </div>

                  <CheckCircle2
                    size={19}
                    className="ml-auto text-emerald-400"
                  />
                </div>
              )}

              {/* Harvest Description */}
              <div className="mt-6 border-t border-white/10 pt-6">
                <div className="flex items-center gap-2">
                  <Sprout size={18} className="text-[#D6B56D]" />
                  <h3 className="text-sm font-bold uppercase tracking-wider text-[#D6B56D]">
                    About This Harvest
                  </h3>
                </div>

                <div className="mt-4 rounded-2xl border border-white/10 bg-black/10 p-5">
                  <p className="whitespace-pre-line text-sm leading-7 text-white/75">
                    {batch.description?.trim()
                      ? batch.description
                      : "No description has been provided for this harvest yet."}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Order Form */}
          <div className="lg:sticky lg:top-6">
            <div className="overflow-hidden rounded-3xl border border-white/15 bg-white/[0.08] shadow-2xl shadow-black/20 backdrop-blur-2xl">

              <div className="border-b border-white/10 bg-gradient-to-r from-[#174831]/80 to-[#0B3021]/80 p-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-white">
                    Your Order
                  </h2>

                  <span className="rounded-full border border-[#D6B56D]/30 bg-[#D6B56D]/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#E8C982]">
                    Pre-order
                  </span>
                </div>

                <p className="mt-2 text-sm text-white/50">
                  Select your preferred quantity.
                </p>
              </div>

              <div className="p-6">

                {/* Quantity */}
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-white">
                      Quantity
                    </p>
                    <p className="mt-1 text-xs text-white/45">
                      Minimum order: {minOrder} kg
                    </p>
                  </div>

                  <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#09291D]/70 p-2">
                    <button
                      onClick={decreaseQuantity}
                      disabled={!isAvailable || Number(quantity) <= minOrder}
                      className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white transition hover:bg-[#D6B56D] hover:text-[#102B1E] disabled:cursor-not-allowed disabled:opacity-30"
                      aria-label="Decrease quantity"
                    >
                      <Minus size={16} />
                    </button>

                    <span className="min-w-7 text-center font-bold text-white">
                      {quantity}
                    </span>

                    <button
                      onClick={increaseQuantity}
                      disabled={!isAvailable || Number(quantity) >= available}
                      className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white transition hover:bg-[#D6B56D] hover:text-[#102B1E] disabled:cursor-not-allowed disabled:opacity-30"
                      aria-label="Increase quantity"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                </div>

                <input
                  type="number"
                  min={minOrder}
                  max={available}
                  step="1"
                  value={quantity}
                  disabled={!isAvailable}
                  onChange={(e) => handleQuantityChange(e.target.value)}
                  onBlur={() => {
                    if (quantity === "") setQuantity(minOrder);
                  }}
                  className="mt-4 h-12 w-full rounded-xl border border-white/10 bg-[#09291D]/70 px-4 text-sm font-bold text-white outline-none transition focus:border-[#D6B56D]/60 disabled:opacity-40"
                />

                <div className="mt-4 flex justify-between text-xs text-white/45">
                  <span>Available quantity</span>
                  <span className="font-semibold text-white/70">
                    {formatPrice(available)} kg
                  </span>
                </div>

                {/* Price Summary */}
                <div className="my-7 border-t border-dashed border-white/15 pt-6">
                  <h3 className="mb-5 text-sm font-bold text-white">
                    Order Summary
                  </h3>

                  <div className="space-y-4 text-sm">
                    <div className="flex justify-between gap-3 text-white/50">
                      <span>Crop price ({safeQuantity} kg)</span>
                      <span className="font-semibold text-white">
                        ৳{formatPrice(subtotal)}
                      </span>
                    </div>

                    <div className="flex justify-between gap-3 text-white/50">
                      <span className="flex items-center gap-2">
                        <Truck size={16} />
                        Delivery charge
                      </span>
                      <span className="font-semibold text-white">
                        ৳{formatPrice(delivery)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-5">
                    <span className="font-bold text-white">
                      Total Amount
                    </span>

                    <span className="text-2xl font-extrabold text-[#D6B56D]">
                      ৳{formatPrice(total)}
                    </span>
                  </div>
                </div>

                {/* Checkout */}
                <button
                  onClick={handlePreOrder}
                  disabled={!isAvailable || profileLoading}
                  className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#D6B56D] py-4 text-sm font-extrabold text-[#102B1E] shadow-lg transition hover:-translate-y-0.5 hover:bg-[#E7CA8C] disabled:cursor-not-allowed disabled:bg-white/20 disabled:text-white/40 disabled:shadow-none"
                >
                  {profileLoading ? (
                    <>
                      <LoaderCircle size={18} className="animate-spin" />
                      Checking Account...
                    </>
                  ) : (
                    <>
                      {isAvailable
                        ? "Continue to Checkout"
                        : "Currently Unavailable"}
                      <ArrowRight size={18} />
                    </>
                  )}
                </button>

                <p className="mt-4 text-center text-[11px] leading-6 text-white/45">
                  Sign in to continue with your pre-order.
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Checkout Details Modal */}
      {showCheckout && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 px-4 py-6 backdrop-blur-md">
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="my-auto w-full max-w-lg overflow-hidden rounded-3xl border border-white/15 bg-[#0B3021]/95 shadow-2xl backdrop-blur-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 bg-gradient-to-r from-[#174831] to-[#0B3021] px-6 py-5">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#D6B56D]">
                  Almost there
                </p>
                <h2 className="mt-1 text-xl font-bold text-white">
                  Delivery Details
                </h2>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (!checkoutLoading) {
                    setShowCheckout(false);
                    setCheckoutError("");
                  }
                }}
                disabled={checkoutLoading}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white/70 transition hover:bg-white/10 hover:text-white disabled:opacity-40"
                aria-label="Close checkout"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleConfirmCheckout} className="space-y-4 p-6">

              <div className="rounded-2xl border border-[#D6B56D]/20 bg-[#D6B56D]/[0.07] p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs text-white/50">
                      {batch.title || batch.cropName}
                    </p>
                    <p className="mt-1 text-sm font-bold text-white">
                      {safeQuantity} kg × ৳{formatPrice(price)}
                    </p>
                  </div>

                  <p className="text-xl font-extrabold text-[#D6B56D]">
                    ৳{formatPrice(total)}
                  </p>
                </div>
              </div>

              <p className="text-xs leading-5 text-white/50">
                Please verify your account information and provide the full
                address where you want your harvest delivered.
              </p>

              {/* Name */}
              <div>
                <label className="mb-2 block text-xs font-semibold text-white/65">
                  Full Name
                </label>
                <div className="flex h-12 items-center gap-3 rounded-xl border border-white/10 bg-black/15 px-4">
                  <UserRound size={17} className="text-[#D6B56D]" />
                  <input
                    value={customer.name}
                    readOnly
                    className="w-full bg-transparent text-sm text-white/65 outline-none"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="mb-2 block text-xs font-semibold text-white/65">
                  Email Address
                </label>
                <div className="flex h-12 items-center gap-3 rounded-xl border border-white/10 bg-black/15 px-4">
                  <Mail size={17} className="text-[#D6B56D]" />
                  <input
                    type="email"
                    value={customer.email}
                    readOnly
                    className="w-full bg-transparent text-sm text-white/65 outline-none"
                  />
                </div>
              </div>

              {/* Phone */}
              <div>
                <label className="mb-2 block text-xs font-semibold text-white/65">
                  Phone Number *
                </label>
                <div className="flex h-12 items-center gap-3 rounded-xl border border-white/10 bg-black/15 px-4 focus-within:border-[#D6B56D]/60">
                  <Phone size={17} className="text-[#D6B56D]" />
                  <input
                    type="tel"
                    required
                    value={customer.phone}
                    onChange={(e) =>
                      handleCustomerChange("phone", e.target.value)
                    }
                    placeholder="Enter your phone number"
                    className="w-full bg-transparent text-sm text-white outline-none placeholder:text-white/30"
                  />
                </div>
              </div>

              {/* District */}
              <div>
                <label className="mb-2 block text-xs font-semibold text-white/65">
                  Delivery District *
                </label>
                <div className="flex h-12 items-center gap-3 rounded-xl border border-white/10 bg-black/15 px-4 focus-within:border-[#D6B56D]/60">
                  <MapPinned size={17} className="text-[#D6B56D]" />
                  <input
                    type="text"
                    required
                    value={customer.district}
                    onChange={(e) =>
                      handleCustomerChange("district", e.target.value)
                    }
                    placeholder="Enter your district"
                    className="w-full bg-transparent text-sm text-white outline-none placeholder:text-white/30"
                  />
                </div>
              </div>

              {/* Full Address */}
              <div>
                <label className="mb-2 block text-xs font-semibold text-white/65">
                  Full Delivery Address *
                </label>
                <textarea
                  required
                  rows={3}
                  value={customer.address}
                  onChange={(e) =>
                    handleCustomerChange("address", e.target.value)
                  }
                  placeholder="House, road, area, city and other delivery details..."
                  className="w-full resize-none rounded-xl border border-white/10 bg-black/15 px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-[#D6B56D]/60"
                />
              </div>

              {checkoutError && (
                <div className="rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-xs leading-5 text-red-200">
                  {checkoutError}
                </div>
              )}

              <div className="flex items-start gap-2 rounded-xl bg-white/[0.04] p-3">
                <CheckCircle2
                  size={16}
                  className="mt-0.5 shrink-0 text-[#D6B56D]"
                />
                <p className="text-[11px] leading-5 text-white/50">
                  Your order will be created after confirmation. You will
                  then be redirected to SSLCommerz for secure payment.
                </p>
              </div>

              <button
                type="submit"
                disabled={checkoutLoading}
                className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#D6B56D] py-4 text-sm font-extrabold text-[#102B1E] shadow-lg transition hover:bg-[#E7CA8C] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {checkoutLoading ? (
                  <>
                    <LoaderCircle size={18} className="animate-spin" />
                    {pendingOrderId
                      ? "Retrying Payment..."
                      : "Creating Order..."}
                  </>
                ) : (
                  <>
                    {pendingOrderId
                      ? "Retry Payment"
                      : "Confirm & Proceed to Payment"}
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </form>
          </motion.div>
        </div>
      )}

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/10 bg-[#071F16] px-6 py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
          <div className="flex items-center gap-2">
            <Sprout size={20} className="text-[#D6B56D]" />
            <span className="font-bold text-white">KrishiHaat</span>
          </div>

          <p className="text-xs text-white/40">
            © 2026 KrishiHaat. Freshness from farm to home.
          </p>

          <Link
            href="/about"
            className="text-sm text-white/55 transition hover:text-[#D6B56D]"
          >
            About Us
          </Link>
        </div>
      </footer>
    </main>
  );
}
