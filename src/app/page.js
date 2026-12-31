
"use client";

import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";

import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronRight,
  Package,
  ShieldCheck,
  Sprout,
  Truck,
} from "lucide-react";

const harvests = [
  {
    name: "Fresh Potatoes",
    category: "ROOT VEGETABLE",
    price: "৳80",
    unit: "/ kg",
    quantity: "100 kg available",
    image:
      "https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=800&q=85",
    tag: "BEST SELLER",
  },
  {
    name: "Seasonal Tomatoes",
    category: "FRESH VEGETABLE",
    price: "৳65",
    unit: "/ kg",
    quantity: "75 kg available",
    image:
      "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?auto=format&fit=crop&w=800&q=85",
    tag: "FRESH HARVEST",
  },
  {
    name: "Organic Green Produce",
    category: "FARM FRESH",
    price: "৳90",
    unit: "/ kg",
    quantity: "50 kg available",
    image:
      "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=85",
    tag: "LIMITED STOCK",
  },
];

const features = [
  {
    icon: Sprout,
    title: "Direct from Farmers",
    description:
      "Connect directly with verified farming groups and discover their upcoming harvests.",
  },
  {
    icon: ShieldCheck,
    title: "Trusted Harvests",
    description:
      "Explore harvest batches managed by verified operators for greater confidence.",
  },
  {
    icon: Truck,
    title: "Planned Delivery",
    description:
      "Pre-order ahead of harvest and plan your fresh produce delivery with ease.",
  },
];

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0 },
};

export default function Home() {
  return (
    <main className="overflow-hidden">
      {/* NAVBAR */}
      <Navbar />

      {/* HERO */}
      <section className="hero-image relative flex min-h-[700px] items-center text-white md:min-h-[780px]">
        <div className="absolute inset-0 bg-[#102d20]/15" />

        <div className="container-main relative z-10 grid items-center gap-12 pb-16 pt-36 md:grid-cols-[1.15fr_0.85fr] md:pt-32">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={{
              visible: { transition: { staggerChildren: 0.15 } },
            }}
          >
            <motion.div
              variants={fadeUp}
              className="mb-8 flex items-center gap-3"
            >
              <span className="h-px w-9 bg-[#e8b45c]" />
              <span className="text-[10px] font-bold tracking-[3px] text-[#f0c779]">
                A FRESHER WAY TO SHOP
              </span>
            </motion.div>

            <motion.h1
              variants={fadeUp}
              className="max-w-[720px] text-[52px] font-semibold leading-[1.08] tracking-[-2.5px] sm:text-[66px] md:text-[76px] lg:text-[84px]"
            >
              From our
              <br />
              <span className="font-serif italic font-normal text-[#e8b45c]">
                farms
              </span>{" "}
              to your
              <br />
              family.
            </motion.h1>

            <motion.p
              variants={fadeUp}
              className="mt-8 max-w-[450px] text-[14px] leading-7 text-white/75 md:text-[15px]"
            >
              Discover the beauty of fresh harvests. Pre-order directly from
              local farmers and bring nature&apos;s goodness to your table.
            </motion.p>

            <motion.div
              variants={fadeUp}
              className="mt-9 flex flex-wrap items-center gap-4"
            >
              <a
                href="/batches"
                className="group flex items-center gap-3 rounded-full bg-[#e8b45c] px-7 py-4 text-[12px] font-bold text-[#183b2b] transition hover:bg-white"
              >
                Explore Harvest
                <ArrowUpRight
                  size={17}
                  className="transition group-hover:translate-x-1 group-hover:-translate-y-1"
                />
              </a>

              <a
                href="/about"
                className="flex items-center gap-2 rounded-full border border-white/40 px-6 py-4 text-[12px] font-semibold transition hover:bg-white/10"
              >
                Our Story <ArrowRight size={15} />
              </a>
            </motion.div>

            <motion.div
              variants={fadeUp}
              className="mt-14 flex flex-wrap gap-8 border-t border-white/20 pt-7"
            >
              <div>
                <p className="text-2xl font-semibold">Farm</p>
                <p className="mt-1 text-[9px] tracking-[2px] text-white/55">
                  FRESH SOURCING
                </p>
              </div>

              <div>
                <p className="text-2xl font-semibold">Direct</p>
                <p className="mt-1 text-[9px] tracking-[2px] text-white/55">
                  FARMER CONNECTION
                </p>
              </div>

              <div>
                <p className="text-2xl font-semibold">Fresh</p>
                <p className="mt-1 text-[9px] tracking-[2px] text-white/55">
                  SEASONAL PRODUCE
                </p>
              </div>
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="relative mx-auto hidden w-full max-w-[370px] md:block"
          >
            <div className="absolute -right-5 -top-5 h-full w-full rounded-[180px_180px_24px_24px] border border-[#e8b45c]/60" />

            <div className="relative overflow-hidden rounded-[180px_180px_24px_24px] border-[7px] border-white/10">
              <img
                src="https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=900&q=90"
                alt="Golden agricultural field"
                className="h-[430px] w-full object-cover"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#102d20]/65 to-transparent" />

              <div className="absolute bottom-8 left-7 right-7">
                <p className="text-[10px] tracking-[3px] text-[#e8b45c]">
                  GROWN WITH CARE
                </p>
                <p className="mt-2 font-serif text-3xl italic">
                  Good food begins here.
                </p>
              </div>
            </div>

            <div className="absolute -bottom-7 -left-12 flex items-center gap-3 rounded-2xl bg-[#f8f7ef] p-4 text-[#183b2b] shadow-xl">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#e5eddf]">
                <Sprout size={22} />
              </div>

              <div>
                <p className="text-[12px] font-bold">Rooted in nature</p>
                <p className="mt-1 text-[10px] text-[#758276]">
                  Harvested with purpose
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        <div className="absolute bottom-8 right-8 hidden items-center gap-3 text-[9px] tracking-[3px] text-white/60 md:flex">
          SCROLL TO DISCOVER <ArrowDown size={14} />
        </div>
      </section>

      {/* INTRO STRIP */}
      <section className="border-b border-[#e8e8dc] bg-[#f8f7ef]">
        <div className="container-main grid gap-7 py-9 sm:grid-cols-3">
          {[
            "A closer connection to farmers",
            "A better way to plan your harvest",
            "Freshness with a purpose",
          ].map((item) => (
            <div
              key={item}
              className="flex items-center justify-center gap-3 text-center sm:justify-start"
            >
              <CheckCircle2 size={17} className="shrink-0 text-[#66845e]" />
              <p className="text-[11px] font-semibold tracking-wide text-[#526653]">
                {item}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURED HARVEST */}
      <section id="harvest" className="bg-[#f8f7ef] py-24 md:py-32">
        <div className="container-main">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={fadeUp}
            className="flex flex-col justify-between gap-7 md:flex-row md:items-end"
          >
            <div>
              <span className="section-label">FROM THE FIELDS</span>

              <h2 className="mt-5 max-w-[600px] text-4xl font-semibold leading-tight tracking-[-1.5px] text-[#183b2b] md:text-5xl">
                The season&apos;s finest,
                <br />
                <span className="font-serif font-normal italic text-[#78936e]">
                  picked for you.
                </span>
              </h2>
            </div>

            <a
              href="/batches"
              className="group flex w-fit items-center gap-3 border-b border-[#174b35]/30 pb-2 text-[12px] font-bold text-[#174b35] transition hover:border-[#d99d48]"
            >
              View all harvests
              <ArrowUpRight
                size={16}
                className="transition group-hover:translate-x-1 group-hover:-translate-y-1"
              />
            </a>
          </motion.div>

          <div className="mt-14 grid gap-7 md:grid-cols-3">
            {harvests.map((item, index) => (
              <motion.article
                key={item.name}
                initial={{ opacity: 0, y: 35 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.55, delay: index * 0.12 }}
                className="harvest-card group overflow-hidden rounded-[20px] border border-[#e8e8dc] bg-white"
              >
                <div className="relative h-[260px] overflow-hidden">
                  <div
                    className="harvest-image absolute inset-0"
                    style={{ backgroundImage: `url("${item.image}")` }}
                  />

                  <span className="absolute left-5 top-5 rounded-full bg-[#f8f7ef] px-4 py-2 text-[9px] font-bold tracking-[1.5px] text-[#174b35]">
                    {item.tag}
                  </span>

                  <div className="absolute bottom-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#f8f7ef] text-[#174b35] transition group-hover:bg-[#e8b45c]">
                    <ArrowUpRight size={19} />
                  </div>
                </div>

                <div className="p-6">
                  <p className="text-[9px] font-bold tracking-[2px] text-[#8b9b83]">
                    {item.category}
                  </p>

                  <div className="mt-3 flex items-center justify-between gap-3">
                    <h3 className="text-[20px] font-semibold tracking-tight text-[#183b2b]">
                      {item.name}
                    </h3>

                    <p className="shrink-0 text-lg font-bold text-[#174b35]">
                      {item.price}
                      <span className="text-[10px] font-normal text-[#839083]">
                        {item.unit}
                      </span>
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#edf0e8] pt-4">
                    <span className="flex items-center gap-2 text-[10px] text-[#788578]">
                      <Package size={14} /> {item.quantity}
                    </span>

                    <a
                      href="/batches"
                      className="flex items-center gap-1 text-[10px] font-bold text-[#174b35] transition hover:text-[#d99d48]"
                    >
                      Explore <ChevronRight size={14} />
                    </a>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>

          <p className="mt-6 text-center text-[10px] text-[#899487]">
            Preview products shown for design purposes. Live harvest
            availability will come from the platform.
          </p>
        </div>
      </section>

      {/* WHY KRISHIHAAT */}
      <section className="bg-[#eaf0e5] py-24 md:py-28">
        <div className="container-main">
          <div className="grid gap-14 md:grid-cols-[0.9fr_1.1fr] md:items-center">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
            >
              <span className="section-label">WHY KRISHIHAAT</span>

              <h2 className="mt-5 text-4xl font-semibold leading-[1.15] tracking-[-1.5px] text-[#183b2b] md:text-5xl">
                More than a
                <br />
                marketplace.
                <br />
                <span className="font-serif font-normal italic text-[#78936e]">
                  A better connection.
                </span>
              </h2>

              <p className="mt-6 max-w-[420px] text-[13px] leading-7 text-[#657665]">
                We bring farmers and households closer together through a
                simple harvest pre-order experience. Know what is growing,
                plan ahead and support local agriculture.
              </p>

              <a
                href="/about"
                className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#174b35] px-6 py-4 text-[11px] font-bold text-white transition hover:bg-[#103524]"
              >
                Discover our purpose <ArrowUpRight size={16} />
              </a>
            </motion.div>

            <div className="grid gap-4 sm:grid-cols-2">
              {features.map((feature, index) => {
                const Icon = feature.icon;

                return (
                  <motion.div
                    key={feature.title}
                    initial={{ opacity: 0, y: 25 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.12 }}
                    className={`rounded-2xl border border-[#dce5d7] bg-[#f8f7ef] p-7 ${
                      index === 1 ? "sm:translate-y-10" : ""
                    } ${index === 2 ? "sm:col-span-2 sm:mr-20" : ""}`}
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#e4ecdf] text-[#47734f]">
                      <Icon size={23} />
                    </div>

                    <h3 className="mt-6 text-[16px] font-bold text-[#183b2b]">
                      {feature.title}
                    </h3>

                    <p className="mt-3 text-[11px] leading-6 text-[#788578]">
                      {feature.description}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-[#174b35] py-20 text-white md:py-24">
        <div className="container-main flex flex-col items-start justify-between gap-9 md:flex-row md:items-center">
          <div>
            <span className="text-[10px] font-bold tracking-[3px] text-[#e8b45c]">
              GROW WITH US
            </span>

            <h2 className="mt-4 max-w-[650px] text-4xl font-semibold leading-tight tracking-[-1px] md:text-5xl">
              Good things grow
              <br />
              when we grow together.
            </h2>

            <p className="mt-5 max-w-[430px] text-[12px] leading-6 text-white/65">
              Join KrishiHaat as a buyer or a farming group and be part of a
              more connected food journey.
            </p>
          </div>

          <a
            href="/register"
            className="group flex shrink-0 items-center gap-5 rounded-full bg-[#e8b45c] px-7 py-5 text-[12px] font-bold text-[#183b2b] transition hover:bg-white"
          >
            Join KrishiHaat
            <ArrowUpRight
              size={18}
              className="transition group-hover:translate-x-1 group-hover:-translate-y-1"
            />
          </a>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#102f22] py-12 text-white">
        <div className="container-main">
          <div className="grid gap-10 border-b border-white/10 pb-10 md:grid-cols-[1.5fr_1fr_1fr]">
            <div>
              <a href="/" className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e8b45c] text-[#174b35]">
                  <Sprout size={22} />
                </div>

                <p className="text-[22px] font-bold tracking-tight">
                  Krishi<span className="text-[#e8b45c]">Haat.</span>
                </p>
              </a>

              <p className="mt-5 max-w-[300px] text-[11px] leading-6 text-white/50">
                Connecting local farmers and households, one harvest at a time.
                Freshness starts at the source.
              </p>
            </div>

            <div>
              <p className="text-[10px] font-bold tracking-[2px] text-[#e8b45c]">
                EXPLORE
              </p>

              <div className="mt-5 flex flex-col gap-3 text-[11px] text-white/65">
                <a href="/" className="hover:text-white">Home</a>
                <a href="/batches" className="hover:text-white">Explore Harvest</a>
                <a href="/about" className="hover:text-white">About Us</a>
              </div>
            </div>

            <div>
              <p className="text-[10px] font-bold tracking-[2px] text-[#e8b45c]">
                GET STARTED
              </p>

              <div className="mt-5 flex flex-col gap-3 text-[11px] text-white/65">
                <a href="/login" className="hover:text-white">Log in</a>
                <a href="/register" className="hover:text-white">
                  Create an account
                </a>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 pt-7 text-[10px] text-white/40 sm:flex-row">
            <p>© 2026 KrishiHaat. All rights reserved.</p>
            <p>Rooted in nature. Connected by community.</p>
          </div>
        </div>
      </footer>
    </main>
  );
}
