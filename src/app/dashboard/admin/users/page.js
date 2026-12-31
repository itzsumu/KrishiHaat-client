
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Users,
  Search,
  ShieldCheck,
  ShieldAlert,
  UserRound,
  Sprout,
  CheckCircle2,
  Clock3,
  X,
  Loader2,
  RefreshCw,
  MapPin,
  Mail,
  Phone,
  Building2,
  UserCheck,
  UserX,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const glassCard =
  "rounded-2xl border border-white/15 bg-white/[0.08] shadow-[0_12px_35px_rgba(0,0,0,0.16)] backdrop-blur-2xl";

const inputClass =
  "w-full rounded-xl border border-white/15 bg-[#0B3325] px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/35 focus:border-[#D9B66F]/60 focus:ring-2 focus:ring-[#D9B66F]/10";

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export default function ManageUsersPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [verificationFilter, setVerificationFilter] = useState("all");
  const [selectedUser, setSelectedUser] = useState(null);
  const [updating, setUpdating] = useState(false);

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

  const loadUsers = async (showRefresh = false) => {
    try {
      if (showRefresh) setRefreshing(true);
      else setLoading(true);

      const response = await fetch(`${API_URL}/users/admin/all`, {
        method: "GET",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load users");
      }

      const userList = Array.isArray(result)
        ? result
        : result.users || result.data?.users || result.data || [];

      setUsers(Array.isArray(userList) ? userList : []);
    } catch (error) {
      toast.error(error.message || "Could not load users");
      setUsers([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (!isPending && session?.user?.role === "admin") {
      loadUsers();
    }
  }, [isPending, session]);

  const stats = useMemo(() => {
    const buyers = users.filter((user) => user.role === "user").length;
    const operators = users.filter(
      (user) => user.role === "operator"
    );
    const verified = operators.filter((user) => user.isVerified).length;
    const pending = operators.length - verified;

    return {
      total: users.length,
      buyers,
      operators: operators.length,
      verified,
      pending,
    };
  }, [users]);

  const filteredUsers = useMemo(() => {
    const term = search.trim().toLowerCase();

    return users.filter((user) => {
      const matchesSearch =
        !term ||
        user.name?.toLowerCase().includes(term) ||
        user.email?.toLowerCase().includes(term) ||
        user.phone?.toLowerCase().includes(term) ||
        user.district?.toLowerCase().includes(term) ||
        user.farmName?.toLowerCase().includes(term);

      const matchesRole =
        roleFilter === "all" || user.role === roleFilter;

      const matchesVerification =
        verificationFilter === "all" ||
        (verificationFilter === "verified" && user.isVerified) ||
        (verificationFilter === "pending" && !user.isVerified);

      return matchesSearch && matchesRole && matchesVerification;
    });
  }, [users, search, roleFilter, verificationFilter]);

  const handleVerification = async () => {
    if (!selectedUser?._id) return;

    try {
      setUpdating(true);

      const response = await fetch(
        `${API_URL}/users/admin/${selectedUser._id}/verification`,
        {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            isVerified: !selectedUser.isVerified,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Verification update failed");
      }

      toast.success(
        selectedUser.isVerified
          ? "Operator verification removed"
          : "Operator verified successfully"
      );

      setSelectedUser(null);
      await loadUsers(true);
    } catch (error) {
      toast.error(error.message || "Could not update verification");
    } finally {
      setUpdating(false);
    }
  };

  if (
    isPending ||
    !session?.user ||
    session.user.role !== "admin"
  ) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#0B2F22]">
        <Loader2 className="animate-spin text-[#EAC47E]" size={34} />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#0B2F22] via-[#10412E] to-[#08271D] px-4 py-7 text-white sm:px-6 lg:px-9 lg:py-9">
      <div className="mx-auto max-w-[1500px]">
        {/* Page heading */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#EAC47E]/25 bg-white/[0.07] px-3.5 py-2 text-[10px] font-bold tracking-[1.8px] text-[#EAC47E]">
              <ShieldCheck size={13} />
              ADMINISTRATION
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Manage Users
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-white/55">
              Manage buyer accounts and review farmer group verification
              requests from one place.
            </p>
          </div>

          <button
            onClick={() => loadUsers(true)}
            disabled={refreshing}
            className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-white/15 bg-white/[0.08] px-4 py-3 text-xs font-bold text-white transition hover:bg-white/[0.14] disabled:opacity-50 sm:self-auto"
          >
            <RefreshCw
              size={15}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh Users
          </button>
        </div>

        {/* Statistics */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Accounts"
            value={stats.total}
            detail="All registered accounts"
            icon={Users}
          />
          <StatCard
            title="Buyers"
            value={stats.buyers}
            detail="Registered customers"
            icon={UserRound}
          />
          <StatCard
            title="Verified Operators"
            value={stats.verified}
            detail={`${stats.operators} operators registered`}
            icon={UserCheck}
          />
          <StatCard
            title="Pending Verification"
            value={stats.pending}
            detail="Waiting for admin review"
            icon={Clock3}
            highlight
          />
        </div>

        {/* Users panel */}
        <section className={`${glassCard} overflow-hidden`}>
          <div className="flex flex-col gap-4 border-b border-white/10 p-5 sm:p-6">
            <div>
              <h2 className="text-lg font-bold">All Accounts</h2>
              <p className="mt-1 text-xs text-white/45">
                {filteredUsers.length} account
                {filteredUsers.length !== 1 ? "s" : ""} found
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <div className="relative md:col-span-1">
                <Search
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/35"
                />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search name, email, phone..."
                  className={`${inputClass} pl-10`}
                />
              </div>

              <select
                value={roleFilter}
                onChange={(event) => setRoleFilter(event.target.value)}
                className={inputClass}
              >
                <option value="all">All Account Types</option>
                <option value="user">Buyers</option>
                <option value="operator">Operators</option>
                <option value="admin">Admins</option>
              </select>

              <select
                value={verificationFilter}
                onChange={(event) =>
                  setVerificationFilter(event.target.value)
                }
                className={inputClass}
              >
                <option value="all">All Verification Status</option>
                <option value="verified">Verified</option>
                <option value="pending">Not Verified</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="flex min-h-[300px] flex-col items-center justify-center gap-3">
              <Loader2
                size={30}
                className="animate-spin text-[#EAC47E]"
              />
              <p className="text-sm text-white/50">Loading accounts...</p>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="flex min-h-[300px] flex-col items-center justify-center px-5 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.06]">
                <Users size={27} className="text-white/35" />
              </div>
              <h3 className="text-base font-bold">No users found</h3>
              <p className="mt-2 max-w-sm text-xs leading-5 text-white/45">
                No accounts match your current search or filter. Try
                changing your search terms.
              </p>
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden overflow-x-auto lg:block">
                <table className="w-full min-w-[900px] text-left">
                  <thead className="bg-white/[0.05]">
                    <tr className="text-[10px] font-bold uppercase tracking-[1.3px] text-white/45">
                      <th className="px-6 py-4">User</th>
                      <th className="px-5 py-4">Account Type</th>
                      <th className="px-5 py-4">Location</th>
                      <th className="px-5 py-4">Joined</th>
                      <th className="px-5 py-4">Verification</th>
                      <th className="px-6 py-4 text-right">Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredUsers.map((user) => (
                      <tr
                        key={user._id}
                        className="border-t border-white/[0.08] transition hover:bg-white/[0.045]"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <Avatar user={user} />
                            <div className="min-w-0">
                              <p className="max-w-[210px] truncate text-sm font-bold text-white">
                                {user.name || "Unnamed User"}
                              </p>
                              <p className="mt-1 max-w-[210px] truncate text-xs text-white/45">
                                {user.email}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <RoleBadge role={user.role} />
                          {user.farmName && (
                            <p className="mt-1.5 max-w-[160px] truncate text-[10px] text-white/40">
                              {user.farmName}
                            </p>
                          )}
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-1.5 text-xs text-white/65">
                            <MapPin size={13} className="text-white/35" />
                            {user.district || "—"}
                          </div>
                        </td>

                        <td className="px-5 py-4 text-xs text-white/55">
                          {formatDate(user.createdAt)}
                        </td>

                        <td className="px-5 py-4">
                          {user.role === "operator" ? (
                            <VerificationBadge
                              verified={user.isVerified}
                            />
                          ) : (
                            <span className="text-xs text-white/35">
                              Not required
                            </span>
                          )}
                        </td>

                        <td className="px-6 py-4 text-right">
                          {user.role === "operator" ? (
                            <button
                              onClick={() => setSelectedUser(user)}
                              className={`rounded-lg border px-3 py-2 text-[10px] font-bold transition ${
                                user.isVerified
                                  ? "border-red-300/20 bg-red-400/10 text-red-200 hover:bg-red-400/20"
                                  : "border-[#EAC47E]/25 bg-[#EAC47E]/10 text-[#EAC47E] hover:bg-[#EAC47E]/20"
                              }`}
                            >
                              {user.isVerified
                                ? "Remove Verification"
                                : "Verify Operator"}
                            </button>
                          ) : (
                            <span className="text-xs text-white/30">
                              —
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile and tablet cards */}
              <div className="grid grid-cols-1 gap-3 p-4 lg:hidden sm:p-5">
                {filteredUsers.map((user) => (
                  <div
                    key={user._id}
                    className="rounded-xl border border-white/10 bg-white/[0.045] p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <Avatar user={user} />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold">
                            {user.name || "Unnamed User"}
                          </p>
                          <p className="mt-1 truncate text-xs text-white/45">
                            {user.email}
                          </p>
                        </div>
                      </div>
                      <RoleBadge role={user.role} />
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/10 pt-3 text-xs">
                      <div>
                        <p className="mb-1 text-[10px] text-white/35">
                          DISTRICT
                        </p>
                        <p className="flex items-center gap-1.5 text-white/70">
                          <MapPin size={12} />
                          {user.district || "—"}
                        </p>
                      </div>
                      <div>
                        <p className="mb-1 text-[10px] text-white/35">
                          JOINED
                        </p>
                        <p className="text-white/70">
                          {formatDate(user.createdAt)}
                        </p>
                      </div>
                      {user.role === "operator" && (
                        <div className="col-span-2">
                          <p className="mb-1 text-[10px] text-white/35">
                            VERIFICATION
                          </p>
                          <VerificationBadge
                            verified={user.isVerified}
                          />
                        </div>
                      )}
                    </div>

                    {user.role === "operator" && (
                      <button
                        onClick={() => setSelectedUser(user)}
                        className={`mt-4 w-full rounded-lg border px-3 py-2.5 text-xs font-bold transition ${
                          user.isVerified
                            ? "border-red-300/20 bg-red-400/10 text-red-200 hover:bg-red-400/20"
                            : "border-[#EAC47E]/25 bg-[#EAC47E]/10 text-[#EAC47E] hover:bg-[#EAC47E]/20"
                        }`}
                      >
                        {user.isVerified
                          ? "Remove Verification"
                          : "Verify Operator"}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}
        </section>

        <p className="mt-5 text-center text-[10px] text-white/30">
          KrishiHaat Admin Panel · User Management
        </p>
      </div>

      {/* Verification confirmation modal */}
      {selectedUser && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !updating) {
              setSelectedUser(null);
            }
          }}
        >
          <div className="w-full max-w-[440px] rounded-2xl border border-white/15 bg-[#103C2B] p-6 shadow-[0_25px_80px_rgba(0,0,0,0.45)]">
            <div className="mb-5 flex items-start justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#EAC47E]/20 bg-[#EAC47E]/10">
                {selectedUser.isVerified ? (
                  <ShieldAlert size={23} className="text-red-200" />
                ) : (
                  <ShieldCheck size={23} className="text-[#EAC47E]" />
                )}
              </div>

              <button
                onClick={() => setSelectedUser(null)}
                disabled={updating}
                className="rounded-lg p-2 text-white/50 transition hover:bg-white/10 hover:text-white disabled:opacity-40"
              >
                <X size={18} />
              </button>
            </div>

            <h3 className="text-xl font-extrabold">
              {selectedUser.isVerified
                ? "Remove Operator Verification?"
                : "Verify This Operator?"}
            </h3>

            <p className="mt-2 text-sm leading-6 text-white/55">
              {selectedUser.isVerified
                ? "This operator will lose verified status and will no longer be able to use verified operator features."
                : "You are about to approve this farmer group. Verified operators can create and manage harvest batches."}
            </p>

            <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.06] p-4">
              <div className="flex items-center gap-3">
                <Avatar user={selectedUser} />
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold">
                    {selectedUser.name}
                  </p>
                  <p className="truncate text-xs text-white/45">
                    {selectedUser.email}
                  </p>
                </div>
              </div>

              {selectedUser.farmName && (
                <div className="mt-3 flex items-center gap-2 text-xs text-white/60">
                  <Building2 size={14} className="text-[#EAC47E]" />
                  {selectedUser.farmName}
                </div>
              )}

              {selectedUser.phone && (
                <div className="mt-2 flex items-center gap-2 text-xs text-white/60">
                  <Phone size={14} className="text-[#EAC47E]" />
                  {selectedUser.phone}
                </div>
              )}
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setSelectedUser(null)}
                disabled={updating}
                className="flex-1 rounded-xl border border-white/15 bg-white/[0.06] px-4 py-3 text-xs font-bold text-white/75 transition hover:bg-white/10 disabled:opacity-40"
              >
                Cancel
              </button>

              <button
                onClick={handleVerification}
                disabled={updating}
                className={`flex-1 rounded-xl px-4 py-3 text-xs font-extrabold transition disabled:opacity-50 ${
                  selectedUser.isVerified
                    ? "bg-red-500/90 text-white hover:bg-red-500"
                    : "bg-[#EAC47E] text-[#173D2B] hover:bg-white"
                }`}
              >
                {updating ? (
                  <span className="inline-flex items-center gap-2">
                    <Loader2 size={14} className="animate-spin" />
                    Updating...
                  </span>
                ) : selectedUser.isVerified ? (
                  "Remove Verification"
                ) : (
                  "Confirm Verification"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

function StatCard({ title, value, detail, icon: Icon, highlight }) {
  return (
    <div
      className={`${glassCard} group relative overflow-hidden p-5 transition duration-300 hover:-translate-y-1 hover:border-white/25 hover:bg-white/[0.12]`}
    >
      <div className="absolute -right-7 -top-7 h-24 w-24 rounded-full border border-white/[0.06]" />
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-white/55">{title}</p>
          <p className="mt-3 text-3xl font-extrabold tracking-tight">
            {value}
          </p>
          <p className="mt-2 text-[10px] text-white/40">{detail}</p>
        </div>

        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
            highlight
              ? "border-[#EAC47E]/25 bg-[#EAC47E]/10 text-[#EAC47E]"
              : "border-white/10 bg-white/[0.08] text-white/80"
          }`}
        >
          <Icon size={20} />
        </div>
      </div>
    </div>
  );
}

function Avatar({ user }) {
  const initials = (user.name || user.email || "U")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/15 bg-gradient-to-br from-[#286648] to-[#123D2B] text-xs font-extrabold text-[#EAC47E]">
      {user.image ? (
        <img
          src={user.image}
          alt={user.name || "User"}
          className="h-full w-full object-cover"
        />
      ) : (
        initials
      )}
    </div>
  );
}

function RoleBadge({ role }) {
  const styles = {
    user: "border-sky-300/20 bg-sky-300/10 text-sky-200",
    operator: "border-[#EAC47E]/25 bg-[#EAC47E]/10 text-[#EAC47E]",
    admin: "border-purple-300/20 bg-purple-300/10 text-purple-200",
  };

  const labels = {
    user: "Buyer",
    operator: "Operator",
    admin: "Admin",
  };

  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-bold ${
        styles[role] || "border-white/15 bg-white/10 text-white/70"
      }`}
    >
      {labels[role] || role || "Unknown"}
    </span>
  );
}

function VerificationBadge({ verified }) {
  return verified ? (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/20 bg-emerald-300/10 px-2.5 py-1 text-[10px] font-bold text-emerald-200">
      <CheckCircle2 size={12} />
      Verified
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/20 bg-amber-300/10 px-2.5 py-1 text-[10px] font-bold text-amber-200">
      <Clock3 size={12} />
      Pending
    </span>
  );
}
