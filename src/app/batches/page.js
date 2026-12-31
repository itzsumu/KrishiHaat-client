
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  Search,
  MapPin,
  CalendarDays,
  Package,
  ArrowRight,
  Sprout,
  SlidersHorizontal,
  RefreshCw,
  Leaf,
  ShoppingBasket,
  AlertCircle,
} from "lucide-react";

import Navbar from "@/components/Navbar";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1800&q=85";

const formatDate = (date) => {
  if (!date) return "Date not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date not available";
  }

  return parsedDate.toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatPrice = (price) =>
  Number(price || 0).toLocaleString("en-BD");

export default function ExploreHarvestPage() {
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [district, setDistrict] = useState("all");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("newest");

  const fetchBatches = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/batches`, {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || data.success === false) {
        throw new Error(data.message || "Failed to load harvests.");
      }

      setBatches(Array.isArray(data.batches) ? data.batches : []);
    } catch (err) {
      console.error("Fetch batches error:", err);
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBatches();
  }, []);

  const districts = useMemo(() => {
    return [
      ...new Set(
        batches
          .map((batch) => batch.district)
          .filter(Boolean)
      ),
    ].sort();
  }, [batches]);

  const categories = useMemo(() => {
    return [
      ...new Set(
        batches
          .map((batch) => batch.category)
          .filter(Boolean)
      ),
    ].sort();
  }, [batches]);

  const filteredBatches = useMemo(() => {
    let result = [...batches];

    if (search.trim()) {
      const keyword = search.toLowerCase();

      result = result.filter((batch) =>
        [
          batch.title,
          batch.cropName,
          batch.category,
          batch.district,
          batch.operatorName,
          batch.farmName,
        ]
          .filter(Boolean)
          .some((value) =>
            String(value).toLowerCase().includes(keyword)
          )
      );
    }

    if (district !== "all") {
      result = result.filter(
        (batch) => batch.district === district
      );
    }

    if (category !== "all") {
      result = result.filter(
        (batch) => batch.category === category
      );
    }

    if (sort === "price-low") {
      result.sort(
        (a, b) => Number(a.pricePerKg || 0) - Number(b.pricePerKg || 0)
      );
    } else if (sort === "price-high") {
      result.sort(
        (a, b) => Number(b.pricePerKg || 0) - Number(a.pricePerKg || 0)
      );
    } else if (sort === "oldest") {
      result.sort(
        (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
      );
    } else {
      result.sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
      );
    }

    return result;
  }, [batches, search, district, category, sort]);

  const resetFilters = () => {
    setSearch("");
    setDistrict("all");
    setCategory("all");
    setSort("newest");
  };

  return (
    <main className="min-h-screen overflow-hidden bg-[#09291D] text-white">
      {/* HERO SECTION */}
      <section className="relative min-h-[620px] overflow-hidden bg-[#09291D]">
        <div className="absolute inset-0">
          <Image
            src={HERO_IMAGE}
            alt="Fresh vegetables and farm harvest"
            fill
            priority
            unoptimized
            className="object-cover object-center opacity-55"
          />

          <div className="absolute inset-0 bg-gradient-to-r from-[#09291D] via-[#09291D]/90 to-[#09291D]/20" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#09291D] via-transparent to-[#09291D]/30" />
        </div>

        <div className="relative z-20">
          <Navbar />
        </div>

        <div className="relative z-10 mx-auto flex min-h-[620px] max-w-7xl items-center px-6 pb-20 pt-32 md:px-10 lg:px-12">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={{
              visible: {
                transition: { staggerChildren: 0.15 },
              },
            }}
            className="max-w-2xl"
          >
            <motion.div
              variants={{
                hidden: { opacity: 0, y: 28 },
                visible: { opacity: 1, y: 0 },
              }}
              className="mb-8 flex items-center gap-3"
            >
              <span className="h-px w-9 bg-[#D6B56D]" />

              <span className="text-[10px] font-bold tracking-[3px] text-[#D6B56D]">
                FRESH FROM LOCAL FARMERS
              </span>
            </motion.div>

            {/* HOME PAGE INSPIRED HERO TYPOGRAPHY */}
            <motion.h1
              variants={{
                hidden: { opacity: 0, y: 28 },
                visible: { opacity: 1, y: 0 },
              }}
              className="max-w-[720px] text-[52px] font-semibold leading-[1.08] tracking-[-2.5px] sm:text-[66px] md:text-[76px] lg:text-[84px]"
            >
              Discover
              <br />
              <span className="font-serif italic font-normal text-[#D6B56D]">
                fresh harvests
              </span>
              <br />
              from local farms.
            </motion.h1>

            <motion.p
              variants={{
                hidden: { opacity: 0, y: 28 },
                visible: { opacity: 1, y: 0 },
              }}
              className="mt-8 max-w-xl text-[14px] leading-7 text-white/75 md:text-[15px]"
            >
              Discover fresh seasonal crops and pre-order directly
              from verified farmer groups. Better food, fair prices,
              and a stronger farming community.
            </motion.p>

            <motion.div
              variants={{
                hidden: { opacity: 0, y: 28 },
                visible: { opacity: 1, y: 0 },
              }}
            >
              <a
                href="#harvests"
                className="group mt-9 inline-flex items-center gap-3 rounded-full bg-[#D6B56D] px-7 py-4 text-[12px] font-bold text-[#102B1E] transition hover:bg-white"
              >
                Explore Fresh Crops
                <ArrowRight
                  size={17}
                  className="transition group-hover:translate-x-1"
                />
              </a>
            </motion.div>

            <motion.div
              variants={{
                hidden: { opacity: 0, y: 28 },
                visible: { opacity: 1, y: 0 },
              }}
              className="mt-14 flex flex-wrap gap-8 border-t border-white/20 pt-7"
            >
              <div>
                <p className="text-2xl font-semibold">
                  {batches.length}
                </p>
                <p className="mt-1 text-[9px] tracking-[2px] text-white/55">
                  AVAILABLE HARVESTS
                </p>
              </div>

              <div>
                <p className="text-2xl font-semibold">
                  {districts.length}
                </p>
                <p className="mt-1 text-[9px] tracking-[2px] text-white/55">
                  FARMING DISTRICTS
                </p>
              </div>

              <div>
                <p className="text-2xl font-semibold text-[#D6B56D]">
                  100%
                </p>
                <p className="mt-1 text-[9px] tracking-[2px] text-white/55">
                  FARM FRESH
                </p>
              </div>
            </motion.div>
          </motion.div>
        </div>

        <div className="absolute bottom-0 left-0 h-px w-full bg-gradient-to-r from-transparent via-white/20 to-transparent" />
      </section>

      {/* HARVEST LISTING */}
      <section
        id="harvests"
        className="relative mx-auto max-w-7xl px-6 py-20 md:px-10 lg:px-12"
      >
        <div className="mb-10">
          <div className="mb-3 flex items-center gap-2 text-sm font-medium uppercase tracking-[0.2em] text-[#D6B56D]">
            <Leaf size={17} />
            Explore Marketplace
          </div>

          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Explore Available Harvests
              </h2>

              <p className="mt-3 max-w-xl text-sm leading-7 text-white/60 md:text-base">
                Find your favorite fresh crops from local farmers
                and reserve your harvest before it is gone.
              </p>
            </div>

            <div className="flex items-center gap-2 text-sm text-white/60">
              <ShoppingBasket size={18} className="text-[#D6B56D]" />
              {filteredBatches.length} harvests found
            </div>
          </div>
        </div>

        {/* SEARCH AND FILTERS */}
        <div className="mb-10 rounded-2xl border border-white/10 bg-white/[0.07] p-4 shadow-2xl shadow-black/10 backdrop-blur-xl md:p-5">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
            <div className="relative lg:col-span-1">
              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search crops..."
                className="w-full rounded-xl border border-white/10 bg-[#0B3021]/80 py-3.5 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-white/35 focus:border-[#D6B56D]/60"
              />
            </div>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-xl border border-white/10 bg-[#0B3021] px-4 py-3.5 text-sm text-white outline-none focus:border-[#D6B56D]/60"
            >
              <option value="all">All Categories</option>

              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <select
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="rounded-xl border border-white/10 bg-[#0B3021] px-4 py-3.5 text-sm text-white outline-none focus:border-[#D6B56D]/60"
            >
              <option value="all">All Districts</option>

              {districts.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="rounded-xl border border-white/10 bg-[#0B3021] px-4 py-3.5 text-sm text-white outline-none focus:border-[#D6B56D]/60"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </select>
          </div>

          {(search || district !== "all" || category !== "all" || sort !== "newest") && (
            <button
              onClick={resetFilters}
              className="mt-4 inline-flex items-center gap-2 text-sm text-[#D6B56D] transition hover:text-white"
            >
              <RefreshCw size={14} />
              Reset filters
            </button>
          )}
        </div>

        {/* LOADING */}
        {loading && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div
                key={item}
                className="animate-pulse overflow-hidden rounded-2xl border border-white/10 bg-white/[0.06]"
              >
                <div className="h-52 bg-white/10" />

                <div className="space-y-4 p-5">
                  <div className="h-5 w-2/3 rounded bg-white/10" />
                  <div className="h-4 w-1/2 rounded bg-white/10" />
                  <div className="h-10 rounded bg-white/10" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-300/20 bg-red-400/10 p-10 text-center">
            <AlertCircle
              size={35}
              className="mx-auto mb-4 text-red-300"
            />

            <h3 className="text-xl font-semibold">
              Could not load harvests
            </h3>

            <p className="mt-2 text-sm text-white/60">{error}</p>

            <button
              onClick={fetchBatches}
              className="mt-6 rounded-xl bg-[#D6B56D] px-6 py-3 font-semibold text-[#102B1E] transition hover:bg-[#E7CA8C]"
            >
              Try Again
            </button>
          </div>
        )}

        {/* BATCH CARDS */}
        {!loading && !error && filteredBatches.length > 0 && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredBatches.map((batch, index) => (
              <motion.article
                key={batch._id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: (index % 3) * 0.08 }}
                className="group overflow-hidden rounded-2xl border border-white/10 bg-white/[0.07] shadow-xl shadow-black/10 backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:border-[#D6B56D]/40 hover:bg-white/[0.10]"
              >
                <div className="relative h-56 overflow-hidden bg-[#153D2C]">
                  {batch.image ? (
                    <img
                      src={batch.image}
                      alt={batch.cropName || batch.title || "Harvest"}
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <Sprout size={55} className="text-white/25" />
                    </div>
                  )}

                  <div className="absolute left-4 top-4 rounded-full border border-white/20 bg-[#09291D]/80 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-md">
                    {batch.category || "Fresh Harvest"}
                  </div>

                  <div className="absolute right-4 top-4 rounded-full bg-emerald-500/90 px-3 py-1.5 text-xs font-semibold text-white">
                    {batch.status || "open"}
                  </div>

                  <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#09291D]/90 to-transparent" />
                </div>

                <div className="p-5">
                  <div className="mb-3">
                    <h3 className="line-clamp-1 text-xl font-bold text-white transition group-hover:text-[#D6B56D]">
                      {batch.title || batch.cropName || "Fresh Harvest"}
                    </h3>

                    {batch.title && batch.cropName && (
                      <p className="mt-1 text-sm text-white/50">
                        {batch.cropName}
                      </p>
                    )}
                  </div>

                  <div className="mb-4 flex flex-wrap gap-x-4 gap-y-2 text-sm text-white/55">
                    <span className="flex items-center gap-1.5">
                      <MapPin size={15} className="text-[#D6B56D]" />
                      {batch.district || "Location unavailable"}
                    </span>

                    <span className="flex items-center gap-1.5">
                      <CalendarDays size={15} className="text-[#D6B56D]" />
                      {formatDate(batch.harvestDate)}
                    </span>
                  </div>

                  <div className="mb-5 grid grid-cols-2 gap-3 rounded-xl border border-white/10 bg-black/10 p-3">
                    <div>
                      <p className="text-xs text-white/45">
                        Available
                      </p>

                      <p className="mt-1 font-semibold text-white">
                        {formatPrice(batch.availableKg)} kg
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-white/45">
                        Price per kg
                      </p>

                      <p className="mt-1 font-bold text-[#D6B56D]">
                        ৳{formatPrice(batch.pricePerKg)}
                      </p>
                    </div>
                  </div>

                  <div className="mb-5 flex items-center gap-2 text-xs text-white/45">
                    <Package size={15} />
                    Minimum order: {batch.minOrderKg || 1} kg
                  </div>

                  <Link
                    href={`/batches/${batch._id}`}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#D6B56D]/40 bg-[#D6B56D]/10 py-3 text-sm font-semibold text-[#E6C982] transition hover:border-[#D6B56D] hover:bg-[#D6B56D] hover:text-[#102B1E]"
                  >
                    View Harvest Details
                    <ArrowRight size={17} />
                  </Link>
                </div>
              </motion.article>
            ))}
          </div>
        )}

        {/* EMPTY STATE */}
        {!loading && !error && filteredBatches.length === 0 && (
          <div className="rounded-2xl border border-white/10 bg-white/[0.05] px-6 py-16 text-center backdrop-blur-xl">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-white/10">
              <SlidersHorizontal
                size={30}
                className="text-[#D6B56D]"
              />
            </div>

            <h3 className="text-xl font-bold text-white">
              No Harvests Found
            </h3>

            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-white/55">
              We could not find any harvest matching your search.
              Try changing your filters or search for another crop.
            </p>

            <button
              onClick={resetFilters}
              className="mt-6 rounded-xl bg-[#D6B56D] px-6 py-3 text-sm font-semibold text-[#102B1E] transition hover:bg-[#E7CA8C]"
            >
              Clear Filters
            </button>
          </div>
        )}
      </section>

      {/* BOTTOM CTA */}
      <section className="mx-auto max-w-7xl px-6 pb-20 md:px-10 lg:px-12">
        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#174831] to-[#0B2B1E] px-7 py-12 text-center md:px-14 md:py-16">
          <div className="absolute -right-16 -top-24 h-64 w-64 rounded-full bg-[#D6B56D]/10 blur-3xl" />

          <div className="relative z-10">
            <Sprout
              size={34}
              className="mx-auto mb-5 text-[#D6B56D]"
            />

            <h2 className="text-2xl font-bold md:text-4xl">
              Support Local Farmers
            </h2>

            <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-white/65 md:text-base">
              Every pre-order helps farmers plan better harvests
              and brings fresh food directly to your home.
            </p>

            <Link
              href="/register"
              className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[#D6B56D] px-7 py-3.5 font-semibold text-[#102B1E] transition hover:bg-[#E7CA8C]"
            >
              Join KrishiHaat
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/10 bg-[#071F16] px-6 py-8">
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
