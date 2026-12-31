
"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import {
  ArrowRight,
  Sprout,
  Leaf,
  Heart,
  ShieldCheck,
  ShoppingBasket,
  Truck,
  Users,
  Handshake,
  Target,
  Eye,
  CheckCircle2,
  Tractor,
  Globe2,
  PackageCheck,
  TrendingUp,
} from "lucide-react";

const fadeUp = {
  hidden: { opacity: 0, y: 35 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: "easeOut" },
  },
};

const fadeLeft = {
  hidden: { opacity: 0, x: -45 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.8, ease: "easeOut" },
  },
};

const fadeRight = {
  hidden: { opacity: 0, x: 45 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.8, ease: "easeOut" },
  },
};

const stagger = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.15,
    },
  },
};

// Every section uses a different image.
const images = {
  hero:
    "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=2000&q=90",
  story:
    "https://images.unsplash.com/photo-1500651230702-0e2d8a49d4ad?auto=format&fit=crop&w=1100&q=90",
  buyers:
    "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=1000&q=85",
  farmers:
    "https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&w=1000&q=85",
};

const values = [
  {
    icon: Sprout,
    title: "Freshness First",
    description:
      "We make it easier for households to discover upcoming harvests and pre-order fresh agricultural produce directly through our platform.",
  },
  {
    icon: ShieldCheck,
    title: "Trust & Transparency",
    description:
      "Verified farmer groups, clear batch information and transparent pricing help create a more reliable buying experience.",
  },
  {
    icon: Handshake,
    title: "Fair Connections",
    description:
      "We bring farmers and buyers closer together, creating opportunities for meaningful connections and better accessibility.",
  },
];

const buyerBenefits = [
  "Discover upcoming harvest batches.",
  "View crop prices and available quantities.",
  "Pre-order the quantity you need.",
  "Track your order journey.",
];

const farmerBenefits = [
  "Create and showcase harvest batches.",
  "Reach buyers through one platform.",
  "Manage available harvest quantities.",
  "Monitor pre-orders and order updates.",
];

const steps = [
  {
    number: "01",
    icon: ShoppingBasket,
    title: "Explore Harvests",
    description:
      "Discover available crops, browse harvest batches and explore details such as price, location and expected harvest date.",
  },
  {
    number: "02",
    icon: PackageCheck,
    title: "Place Your Pre-Order",
    description:
      "Choose your preferred crop quantity, review your order summary and continue through the checkout process.",
  },
  {
    number: "03",
    icon: Truck,
    title: "Follow Your Order",
    description:
      "Keep track of your order status as the farmer group prepares and dispatches your selected harvest.",
  },
];

export default function AboutPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#09291D] text-white">
      {/* Navbar */}
      <Navbar />

      {/* Hero Section */}
      <section className="relative flex min-h-[650px] items-center overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={images.hero}
            alt="Beautiful green agricultural landscape"
            className="h-full w-full object-cover"
          />

          <div className="absolute inset-0 bg-gradient-to-r from-[#061B12] via-[#09291D]/90 to-[#09291D]/35" />
          <div className="absolute inset-0 bg-[#09291D]/20" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-7xl px-6 py-28 md:px-10 lg:px-12">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={stagger}
            className="max-w-3xl"
          >
            <motion.div
              variants={fadeUp}
              className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#D6B56D]/30 bg-white/[0.08] px-4 py-2 backdrop-blur-xl"
            >
              <Sprout size={16} className="text-[#D6B56D]" />
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#E8C982]">
                Discover Our Story
              </span>
            </motion.div>

            <motion.h1
              variants={fadeUp}
              className="max-w-[720px] text-[52px] font-semibold leading-[1.08] tracking-[-2.5px] sm:text-[66px] md:text-[76px] lg:text-[84px]"
            >
              Growing
              <br />
              <span className="font-serif italic font-normal text-[#D6B56D]">
                Connections,
              </span>
              <br />
              Delivering Freshness.
            </motion.h1>

            <motion.p
              variants={fadeUp}
              className="mt-7 max-w-xl text-sm leading-7 text-white/75 sm:text-base sm:leading-8"
            >
              From the hands that grow our food to the homes that enjoy
              it, KrishiHaat is building a simpler connection between
              farmers and everyday consumers.
            </motion.p>

            <motion.div
              variants={fadeUp}
              className="mt-9 flex flex-wrap gap-4"
            >
              <Link
                href="/batches"
                className="inline-flex items-center gap-3 rounded-xl bg-[#D6B56D] px-7 py-4 text-sm font-extrabold text-[#102B1E] shadow-xl transition duration-300 hover:-translate-y-1 hover:bg-[#E8C982]"
              >
                Explore Harvest
                <ArrowRight size={18} />
              </Link>

              <Link
                href="/register"
                className="inline-flex items-center gap-3 rounded-xl border border-white/25 bg-white/[0.08] px-7 py-4 text-sm font-bold text-white backdrop-blur-xl transition hover:border-[#D6B56D] hover:bg-white/15"
              >
                Join KrishiHaat
              </Link>
            </motion.div>
          </motion.div>
        </div>

        {/* Scroll Indicator */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2, duration: 0.7 }}
          className="absolute bottom-9 left-1/2 z-10 -translate-x-1/2"
        >
          <div className="flex flex-col items-center gap-2 text-white/60">
            <span className="text-[10px] font-bold uppercase tracking-[0.25em]">
              Scroll to Discover
            </span>
            <motion.div
              animate={{ y: [0, 9, 0] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
            >
              <ArrowRight className="rotate-90 text-[#D6B56D]" size={20} />
            </motion.div>
          </div>
        </motion.div>

        <div className="absolute bottom-0 left-0 h-32 w-full bg-gradient-to-t from-[#09291D] to-transparent" />
      </section>

      {/* Our Story */}
      <section className="relative mx-auto max-w-7xl px-6 py-20 md:px-10 md:py-24 lg:px-12">
        <div className="grid items-center gap-14 lg:grid-cols-2">
          <motion.div
            variants={fadeLeft}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            className="relative"
          >
            <div className="absolute -left-5 -top-5 h-32 w-32 rounded-full bg-[#D6B56D]/10 blur-3xl" />

            <div className="relative overflow-hidden rounded-[2rem] border border-white/10 shadow-2xl">
              <img
                src={images.story}
                alt="Beautiful agricultural landscape"
                className="h-[440px] w-full object-cover transition duration-700 hover:scale-105"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#071E15]/70 to-transparent" />

              <div className="absolute bottom-6 left-6 right-6 rounded-2xl border border-white/15 bg-[#09291D]/75 p-5 backdrop-blur-xl">
                <div className="flex items-center gap-3">
                  <Sprout className="text-[#D6B56D]" size={27} />
                  <div>
                    <p className="text-base font-bold text-white">
                      From Farm to Home
                    </p>
                    <p className="mt-1 text-xs text-white/60">
                      Connecting people through harvest.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            variants={fadeRight}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
          >
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#D6B56D]">
              Who We Are
            </p>

            <h2 className="mt-5 text-3xl font-bold leading-[1.15] tracking-tight sm:text-4xl lg:text-[46px]">
              More Than Just a
              <span className="block text-[#D6B56D]">
                Harvest Marketplace.
              </span>
            </h2>

            <p className="mt-6 text-sm leading-7 text-white/65 sm:text-base sm:leading-8">
              KrishiHaat is a farm-to-home harvest pre-order platform
              designed to connect farmer groups with households looking
              for fresh agricultural products.
            </p>

            <p className="mt-4 text-sm leading-7 text-white/65 sm:text-base sm:leading-8">
              We believe discovering and purchasing fresh produce
              should be simple. Through KrishiHaat, buyers can explore
              upcoming harvest batches, check available quantities,
              compare prices and reserve the produce they need.
            </p>

            <p className="mt-4 text-sm leading-7 text-white/65 sm:text-base sm:leading-8">
              At the same time, farmer groups get a digital space to
              showcase their harvests, manage batches and connect with
              potential buyers.
            </p>

            <div className="mt-8 grid grid-cols-2 gap-4">
              <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-5 backdrop-blur-xl">
                <Target className="text-[#D6B56D]" size={24} />
                <h3 className="mt-4 text-base font-bold text-white">
                  Our Mission
                </h3>
                <p className="mt-2 text-xs leading-6 text-white/55 sm:text-sm">
                  To make farm-to-home connections accessible,
                  convenient and transparent.
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-5 backdrop-blur-xl">
                <Eye className="text-[#D6B56D]" size={24} />
                <h3 className="mt-4 text-base font-bold text-white">
                  Our Vision
                </h3>
                <p className="mt-2 text-xs leading-6 text-white/55 sm:text-sm">
                  A connected agricultural marketplace where
                  everyone can participate.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* What We Want to Achieve */}
      <section className="border-y border-white/[0.07] bg-[#0D3525]/60 px-6 py-20 md:px-10 md:py-24 lg:px-12">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={stagger}
          className="mx-auto max-w-7xl"
        >
          <motion.div variants={fadeUp} className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#D6B56D]">
              Our Purpose
            </p>

            <h2 className="mt-5 text-3xl font-bold leading-[1.15] tracking-tight sm:text-4xl lg:text-[46px]">
              What We Want to Achieve
            </h2>

            <p className="mt-4 text-sm leading-7 text-white/55 sm:text-base">
              We are creating a platform that makes the journey
              between growing food and enjoying food more connected.
            </p>
          </motion.div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              {
                icon: Globe2,
                title: "Digital Accessibility",
                description:
                  "Bring harvest information and pre-order opportunities into one easy-to-use digital platform.",
              },
              {
                icon: TrendingUp,
                title: "Farmer Opportunities",
                description:
                  "Give farmer groups a platform to showcase their produce and reach interested buyers.",
              },
              {
                icon: Heart,
                title: "Better Connections",
                description:
                  "Build a more direct connection between people who grow food and people who need it.",
              },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <motion.div
                  variants={fadeUp}
                  key={item.title}
                  className="group rounded-3xl border border-white/10 bg-white/[0.05] p-7 backdrop-blur-xl transition duration-300 hover:-translate-y-2 hover:border-[#D6B56D]/40 hover:bg-white/[0.08]"
                >
                  <div className="flex h-13 w-13 items-center justify-center rounded-2xl border border-[#D6B56D]/20 bg-[#D6B56D]/10 transition group-hover:bg-[#D6B56D]/20">
                    <Icon size={25} className="text-[#D6B56D]" />
                  </div>

                  <h3 className="mt-6 text-lg font-bold text-white sm:text-xl">
                    {item.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-white/55">
                    {item.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </section>

      {/* Our Core Values */}
      <section className="mx-auto max-w-7xl px-6 py-20 md:px-10 md:py-24 lg:px-12">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={stagger}
        >
          <motion.div variants={fadeUp} className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#D6B56D]">
              What Matters to Us
            </p>

            <h2 className="mt-5 text-3xl font-bold leading-[1.15] tracking-tight sm:text-4xl lg:text-[46px]">
              Our Core Values
            </h2>

            <p className="mt-4 text-sm leading-7 text-white/55 sm:text-base">
              Everything we build is guided by our commitment to
              freshness, trust and meaningful connections.
            </p>
          </motion.div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {values.map((value) => {
              const Icon = value.icon;

              return (
                <motion.div
                  variants={fadeUp}
                  key={value.title}
                  className="group rounded-3xl border border-white/10 bg-white/[0.05] p-7 backdrop-blur-xl transition duration-300 hover:-translate-y-2 hover:border-[#D6B56D]/40 hover:bg-white/[0.08]"
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#D6B56D]/20 bg-[#D6B56D]/10 transition group-hover:bg-[#D6B56D]/20">
                    <Icon size={25} className="text-[#D6B56D]" />
                  </div>

                  <h3 className="mt-6 text-lg font-bold text-white sm:text-xl">
                    {value.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-white/55">
                    {value.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </section>

      {/* Two Sides of KrishiHaat */}
      <section className="border-y border-white/[0.07] bg-[#0D3525]/60 px-6 py-20 md:px-10 md:py-24 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="mx-auto max-w-2xl text-center"
          >
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#D6B56D]">
              Built for Everyone
            </p>

            <h2 className="mt-5 text-3xl font-bold leading-[1.15] tracking-tight sm:text-4xl lg:text-[46px]">
              One Platform, Two Opportunities.
            </h2>

            <p className="mt-4 text-sm leading-7 text-white/55 sm:text-base">
              Whether you grow the harvest or enjoy it, KrishiHaat
              gives you a place to participate.
            </p>
          </motion.div>

          <div className="mt-12 grid gap-7 lg:grid-cols-2">
            {/* Buyers */}
            <motion.div
              variants={fadeLeft}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.05] backdrop-blur-xl"
            >
              <div className="relative h-64 overflow-hidden">
                <img
                  src={images.buyers}
                  alt="Fresh produce and healthy food for buyers"
                  className="h-full w-full object-cover transition duration-700 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#09291D] to-transparent" />
                <div className="absolute bottom-5 left-6 flex items-center gap-3">
                  <ShoppingBasket className="text-[#D6B56D]" size={25} />
                  <span className="text-lg font-bold sm:text-xl">For Buyers</span>
                </div>
              </div>

              <div className="p-7">
                <p className="text-sm leading-7 text-white/55">
                  Discover fresh harvest batches and conveniently
                  reserve the quantities you need.
                </p>

                <ul className="mt-6 space-y-4">
                  {buyerBenefits.map((benefit) => (
                    <li
                      key={benefit}
                      className="flex items-start gap-3 text-sm text-white/75"
                    >
                      <CheckCircle2
                        size={18}
                        className="mt-0.5 shrink-0 text-[#D6B56D]"
                      />
                      {benefit}
                    </li>
                  ))}
                </ul>

                <Link
                  href="/batches"
                  className="mt-8 inline-flex items-center gap-2 text-sm font-bold text-[#D6B56D] transition hover:gap-4"
                >
                  Explore Harvest <ArrowRight size={17} />
                </Link>
              </div>
            </motion.div>

            {/* Farmers */}
            <motion.div
              variants={fadeRight}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.05] backdrop-blur-xl"
            >
              <div className="relative h-64 overflow-hidden">
                <img
                  src={images.farmers}
                  alt="Farmer working in an agricultural field"
                  className="h-full w-full object-cover transition duration-700 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#09291D] to-transparent" />
                <div className="absolute bottom-5 left-6 flex items-center gap-3">
                  <Tractor className="text-[#D6B56D]" size={25} />
                  <span className="text-lg font-bold sm:text-xl">For Farmers</span>
                </div>
              </div>

              <div className="p-7">
                <p className="text-sm leading-7 text-white/55">
                  Showcase your harvest, manage batches and connect
                  with buyers looking for fresh agricultural produce.
                </p>

                <ul className="mt-6 space-y-4">
                  {farmerBenefits.map((benefit) => (
                    <li
                      key={benefit}
                      className="flex items-start gap-3 text-sm text-white/75"
                    >
                      <CheckCircle2
                        size={18}
                        className="mt-0.5 shrink-0 text-[#D6B56D]"
                      />
                      {benefit}
                    </li>
                  ))}
                </ul>

                <Link
                  href="/register"
                  className="mt-8 inline-flex items-center gap-2 text-sm font-bold text-[#D6B56D] transition hover:gap-4"
                >
                  Become a Member <ArrowRight size={17} />
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-7xl px-6 py-20 md:px-10 md:py-24 lg:px-12">
        <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr]">
          <motion.div
            variants={fadeLeft}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
          >
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#D6B56D]">
              Simple & Convenient
            </p>

            <h2 className="mt-5 text-3xl font-bold leading-[1.15] tracking-tight sm:text-4xl lg:text-[46px]">
              How KrishiHaat
              <span className="block text-[#D6B56D]">Works</span>
            </h2>

            <p className="mt-5 text-sm leading-7 text-white/55 sm:text-base sm:leading-8">
              Discover a simple way to explore harvest batches and
              pre-order fresh produce. From choosing your crops to
              following your order, every step is designed to be
              convenient and easy to understand.
            </p>

            <Link
              href="/batches"
              className="mt-8 inline-flex items-center gap-3 text-sm font-bold text-[#D6B56D] transition hover:gap-5"
            >
              Discover Available Harvests
              <ArrowRight size={18} />
            </Link>
          </motion.div>

          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            className="space-y-5"
          >
            {steps.map((step) => {
              const Icon = step.icon;

              return (
                <motion.div
                  variants={fadeUp}
                  key={step.number}
                  className="flex gap-5 rounded-3xl border border-white/10 bg-white/[0.05] p-6 backdrop-blur-xl transition hover:border-[#D6B56D]/30 hover:bg-white/[0.08] sm:p-7"
                >
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#D6B56D]/10">
                    <Icon size={25} className="text-[#D6B56D]" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-xs font-extrabold tracking-widest text-[#D6B56D]">
                        STEP {step.number}
                      </span>

                      <h3 className="text-base font-bold text-white sm:text-lg">
                        {step.title}
                      </h3>
                    </div>

                    <p className="mt-3 text-sm leading-7 text-white/50">
                      {step.description}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="relative overflow-hidden px-6 pb-20 md:px-10 md:pb-24 lg:px-12">
        <motion.div
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.8 }}
          className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] border border-[#D6B56D]/20 bg-[#103B29] px-7 py-14 text-center shadow-2xl sm:px-14 sm:py-16"
        >
          <div className="absolute -right-20 -top-28 h-72 w-72 rounded-full bg-[#D6B56D]/10 blur-3xl" />
          <div className="absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-emerald-400/10 blur-3xl" />

          <div className="relative z-10 mx-auto max-w-2xl">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#D6B56D]/30 bg-[#D6B56D]/10">
              <Leaf size={32} className="text-[#D6B56D]" />
            </div>

            <h2 className="mt-7 text-3xl font-bold leading-[1.15] tracking-tight sm:text-4xl lg:text-[46px]">
              Be Part of a
              <span className="block text-[#D6B56D]">
                Fresher Connection.
              </span>
            </h2>

            <p className="mt-5 text-sm leading-7 text-white/60 sm:text-base">
              Whether you are looking for fresh harvests or want to
              showcase your farm produce, there is a place for you
              at KrishiHaat.
            </p>

            <div className="mt-9 flex flex-wrap justify-center gap-4">
              <Link
                href="/batches"
                className="inline-flex items-center gap-3 rounded-xl bg-[#D6B56D] px-7 py-4 text-sm font-extrabold text-[#102B1E] transition hover:-translate-y-1 hover:bg-[#E8C982]"
              >
                Explore Harvest
                <ArrowRight size={18} />
              </Link>

              <Link
                href="/register"
                className="inline-flex items-center gap-3 rounded-xl border border-white/20 bg-white/[0.07] px-7 py-4 text-sm font-bold text-white transition hover:bg-white/15"
              >
                Join Our Community
                <Users size={18} />
              </Link>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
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
