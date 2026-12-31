
"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Sprout,
  Eye,
  EyeOff,
  Mail,
  LockKeyhole,
  ArrowRight,
  Loader2,
  Leaf,
} from "lucide-react";
import { signIn } from "@/lib/auth-client";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Prevent duplicate login requests
  const submittingRef = useRef(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    if (submittingRef.current) return;

    setError("");

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      submittingRef.current = true;
      setLoading(true);

      const result = await signIn.email({
        email: cleanEmail,
        password,
      });

      if (result?.error) {
        throw new Error(
          result.error.message || "Invalid email or password."
        );
      }

      const user = result?.data?.user;

      if (!user) {
        throw new Error(
          "Login response received, but user session was not found. Please try again."
        );
      }

      let dashboardPath = "/dashboard/user";

      if (user.role === "admin") {
        dashboardPath = "/dashboard/admin";
      } else if (user.role === "operator") {
        dashboardPath = "/dashboard/operator";
      }

      // Full navigation ensures the newly created session
      // is available when the dashboard loads.
      window.location.replace(dashboardPath);
    } catch (err) {
      setError(
        err?.message || "Login failed. Please try again."
      );

      submittingRef.current = false;
      setLoading(false);
    }
  };

  return (
    <main className="grid min-h-screen bg-[#F8F7EF] lg:grid-cols-2">
      {/* Left visual panel */}
      <section className="relative hidden min-h-screen overflow-hidden bg-[#143D2C] lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-16">
        <div className="absolute inset-0 opacity-15">
          <div className="absolute -right-32 -top-32 h-[500px] w-[500px] rounded-full border border-white" />
          <div className="absolute -right-10 -top-10 h-[350px] w-[350px] rounded-full border border-white" />
          <div className="absolute -bottom-40 -left-40 h-[500px] w-[500px] rounded-full border border-white" />
        </div>

        <Link href="/" className="relative flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E9B45F] text-[#174B35]">
            <Sprout size={26} />
          </div>
          <div>
            <p className="text-2xl font-extrabold text-white">
              KrishiHaat<span className="text-[#E9B45F]">.</span>
            </p>
            <p className="text-[9px] font-bold tracking-[2px] text-[#C8D7C8]">
              FARM TO HOME
            </p>
          </div>
        </Link>

        <div className="relative max-w-xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-[10px] font-bold tracking-[2px] text-[#E9C58A]">
            <Leaf size={14} />
            GROWING TOGETHER
          </span>

          <h1 className="mt-8 font-serif text-5xl font-bold leading-[1.15] text-[#FFFDF5] xl:text-6xl">
            Fresh harvests,
            <br />
            <span className="italic text-[#E9C58A]">
              meaningful connections.
            </span>
          </h1>

          <p className="mt-7 max-w-md text-sm leading-8 text-[#D5E1D5]">
            Your farm-to-home journey starts here. Discover seasonal
            produce, connect with local farmers and reserve your
            harvest with confidence.
          </p>
        </div>

        <p className="relative text-xs text-[#B9CBBB]">
          © 2026 KrishiHaat. Growing a better tomorrow.
        </p>
      </section>

      {/* Login form */}
      <section className="flex min-h-screen items-center justify-center px-5 py-12 sm:px-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-[430px]"
        >
          <Link
            href="/"
            className="mb-12 inline-flex items-center gap-2 lg:hidden"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#174B35] text-white">
              <Sprout size={22} />
            </span>
            <span className="text-xl font-extrabold text-[#174B35]">
              KrishiHaat<span className="text-[#D99D48]">.</span>
            </span>
          </Link>

          <div className="mb-9">
            <p className="text-[11px] font-extrabold tracking-[2px] text-[#B27B35]">
              WELCOME BACK
            </p>

            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#183B2B] sm:text-4xl">
              Sign in to your account
            </h2>

            <p className="mt-3 text-sm leading-7 text-[#758276]">
              Enter your details below to continue your KrishiHaat journey.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-xs font-bold text-[#31583C]"
              >
                Email Address
              </label>

              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#829081]"
                />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                  disabled={loading}
                  className="h-[54px] w-full rounded-xl border border-[#E1E7DE] bg-white pl-12 pr-4 text-sm text-[#183B2B] outline-none transition placeholder:text-[#A0AA9E] focus:border-[#547C58] focus:ring-4 focus:ring-[#174B35]/10"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-xs font-bold text-[#31583C]"
              >
                Password
              </label>

              <div className="relative">
                <LockKeyhole
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#829081]"
                />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  disabled={loading}
                  className="h-[54px] w-full rounded-xl border border-[#E1E7DE] bg-white pl-12 pr-12 text-sm text-[#183B2B] outline-none transition placeholder:text-[#A0AA9E] focus:border-[#547C58] focus:ring-4 focus:ring-[#174B35]/10"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={loading}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#829081] hover:text-[#174B35]"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex h-[54px] w-full items-center justify-center gap-2 rounded-xl bg-[#174B35] text-sm font-extrabold text-white shadow-md transition hover:bg-[#103524] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight size={17} />
                </>
              )}
            </button>
          </form>

          <div className="my-7 border-t border-[#E4E8DD]" />

          <p className="text-center text-sm text-[#758276]">
            Don't have an account?{" "}
            <Link
              href="/register"
              className="font-extrabold text-[#174B35] hover:text-[#B27B35]"
            >
              Create Account
            </Link>
          </p>

          <Link
            href="/"
            className="mt-8 block text-center text-xs font-semibold text-[#829081] transition hover:text-[#174B35]"
          >
            <ArrowRight className="mr-1 inline rotate-180" size={13} />
            Back to Homepage
          </Link>
        </motion.div>
      </section>
    </main>
  );
}
