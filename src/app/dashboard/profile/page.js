"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  UserRound,
  Mail,
  Phone,
  MapPin,
  Sprout,
  ShieldCheck,
  ShieldAlert,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
  CalendarDays,
  Building2,
  BadgeCheck,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

function InfoCard({ icon: Icon, label, value }) {
  return (
    <div className="rounded-xl border border-white/10 bg-[#061F17]/70 p-4">
      <div className="mb-3 flex items-center gap-2 text-[#D6B56D]">
        <Icon size={17} />
        <span className="text-xs font-semibold uppercase tracking-wider">
          {label}
        </span>
      </div>

      <p className="break-words text-sm font-medium text-white">
        {value || "Not provided"}
      </p>
    </div>
  );
}

function getInitials(name) {
  return (name || "Operator")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

function formatDate(date) {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return parsedDate.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

export default function OperatorProfilePage() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchProfile = async (refresh = false) => {
    try {
      if (refresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

     const response = await fetch(`${API_URL}/users/profile`, {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not load profile.");
      }

      if (!data.success || !data.user) {
        throw new Error(data.message || "Profile information not found.");
      }

      setUser(data.user);
    } catch (err) {
      setError(err.message || "Failed to load profile.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  return (
    <main className="min-h-screen bg-[#0B3023] text-white">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0B3023]/95 backdrop-blur-xl">
        <div className="flex min-h-[90px] items-center justify-between gap-3 px-5 sm:px-8 lg:px-10">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <Link
              href="/dashboard/operator"
              aria-label="Back to Operator Dashboard"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 text-white transition hover:border-[#D6B56D] hover:text-[#D6B56D]"
            >
              <ArrowLeft size={21} />
            </Link>

            <div className="min-w-0">
              <p className="mb-1 text-xs text-white/40">
                Operator / Account
              </p>
              <h1 className="truncate text-lg font-bold sm:text-2xl">
                My Profile
              </h1>
            </div>
          </div>

          <Link
            href="/dashboard/operator/my-batches"
            className="shrink-0 rounded-xl border border-white/10 px-4 py-3 text-xs font-semibold text-white transition hover:border-[#D6B56D] hover:text-[#D6B56D] sm:px-5 sm:text-sm"
          >
            My Batches
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-5 py-9 sm:px-8 lg:px-10 lg:py-12">
        <div className="mb-9">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-[#D6B56D]">
            Account Settings
          </p>

          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Your Profile
          </h2>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-white/55">
            View your personal information, farm details and operator
            verification status.
          </p>
        </div>

        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-400/20 bg-red-500/10 p-4 text-sm text-red-200">
            <AlertCircle size={20} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="flex min-h-[350px] flex-col items-center justify-center rounded-2xl border border-white/10 bg-white/[0.035]">
            <LoaderCircle
              size={35}
              className="animate-spin text-[#D6B56D]"
            />
            <p className="mt-4 text-sm text-white/50">
              Loading your profile...
            </p>
          </div>
        ) : user ? (
          <div className="space-y-6">
            <section className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.045]">
              <div className="h-28 bg-gradient-to-r from-[#174A34] via-[#286344] to-[#174A34]" />

              <div className="px-5 pb-6 sm:px-8">
                <div className="-mt-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                  <div className="flex items-end gap-4">
                    <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-4 border-[#0B3023] bg-[#D6B56D] text-3xl font-bold text-[#092A1F]">
                      {user.image ? (
                        <img
                          src={user.image}
                          alt={user.name || "Operator"}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        getInitials(user.name)
                      )}
                    </div>

                    <div className="min-w-0 pb-1">
                      <h3 className="text-xl font-bold sm:text-2xl">
                        {user.name || "Operator"}
                      </h3>
                      <p className="mt-1 text-sm text-white/45">
                        Harvest Operator
                      </p>
                    </div>
                  </div>

                  <div className="pb-1">
                    {user.isVerified ? (
                      <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-xs font-semibold text-emerald-300">
                        <BadgeCheck size={16} />
                        Verified Operator
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/20 bg-amber-400/10 px-4 py-2 text-xs font-semibold text-amber-300">
                        <ShieldAlert size={16} />
                        Verification Pending
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-white/10 bg-white/[0.035] p-5 sm:p-7">
              <div className="mb-6 flex items-center gap-3 border-b border-white/10 pb-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D6B56D]/10 text-[#D6B56D]">
                  <UserRound size={21} />
                </div>

                <div>
                  <h3 className="font-semibold">
                    Personal Information
                  </h3>
                  <p className="mt-1 text-xs text-white/40">
                    Your registered account details.
                  </p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <InfoCard
                  icon={UserRound}
                  label="Full Name"
                  value={user.name}
                />
                <InfoCard
                  icon={Mail}
                  label="Email Address"
                  value={user.email}
                />
                <InfoCard
                  icon={Phone}
                  label="Phone Number"
                  value={user.phone}
                />
                <InfoCard
                  icon={ShieldCheck}
                  label="Account Role"
                  value={user.role || "operator"}
                />
              </div>
            </section>

            <section className="rounded-2xl border border-white/10 bg-white/[0.035] p-5 sm:p-7">
              <div className="mb-6 flex items-center gap-3 border-b border-white/10 pb-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D6B56D]/10 text-[#D6B56D]">
                  <Sprout size={21} />
                </div>

                <div>
                  <h3 className="font-semibold">Farm Information</h3>
                  <p className="mt-1 text-xs text-white/40">
                    Details about your farming organization.
                  </p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <InfoCard
                  icon={Building2}
                  label="Farm / Group Name"
                  value={user.farmName}
                />
                <InfoCard
                  icon={MapPin}
                  label="District"
                  value={user.district}
                />
              </div>
            </section>

            <section className="rounded-2xl border border-white/10 bg-white/[0.035] p-5 sm:p-7">
              <div className="mb-6 flex items-center gap-3 border-b border-white/10 pb-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D6B56D]/10 text-[#D6B56D]">
                  <ShieldCheck size={21} />
                </div>

                <div>
                  <h3 className="font-semibold">Account Information</h3>
                  <p className="mt-1 text-xs text-white/40">
                    Your account status and registration details.
                  </p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <InfoCard
                  icon={ShieldCheck}
                  label="Verification Status"
                  value={user.isVerified ? "Verified" : "Not Verified"}
                />

                <InfoCard
                  icon={CalendarDays}
                  label="Member Since"
                  value={formatDate(user.createdAt)}
                />
              </div>
            </section>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => fetchProfile(true)}
                disabled={refreshing}
                className="flex items-center gap-2 rounded-xl border border-white/10 px-5 py-3 text-sm font-medium text-white/70 transition hover:border-[#D6B56D] hover:text-[#D6B56D] disabled:opacity-50"
              >
                {refreshing ? (
                  <LoaderCircle size={17} className="animate-spin" />
                ) : (
                  <RefreshCw size={17} />
                )}
                Refresh Profile
              </button>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-white/10 bg-white/[0.035] p-10 text-center">
            <UserRound
              size={35}
              className="mx-auto text-[#D6B56D]"
            />
            <h3 className="mt-4 text-lg font-semibold">
              Profile not available
            </h3>
            <p className="mt-2 text-sm text-white/50">
              We could not find your profile information.
            </p>
            <button
              type="button"
              onClick={() => fetchProfile()}
              className="mt-5 rounded-xl bg-[#D6B56D] px-5 py-3 text-sm font-bold text-[#092A1F] transition hover:bg-[#E6C982]"
            >
              Try Again
            </button>
          </div>
        )}

        <footer className="mt-12 border-t border-white/10 py-6 text-center text-xs text-white/35">
          © 2026 KrishiHaat. Growing together, delivering freshness.
        </footer>
      </div>
    </main>
  );
}