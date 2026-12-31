
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Sprout,
  LayoutDashboard,
  Users,
  Wheat,
  Package,
  CreditCard,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  ArrowUpRight,
  Loader2,
  Home,
  Leaf,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

const navigation = [
  {
    label: "Overview",
    href: "/dashboard/admin",
    icon: LayoutDashboard,
  },
  {
    label: "Manage Users",
    href: "/dashboard/admin/users",
    icon: Users,
  },
  {
    label: "Manage Crops",
    href: "/dashboard/admin/crops",
    icon: Wheat,
  },
  {
    label: "Manage Batches",
    href: "/dashboard/admin/batches",
    icon: Package,
  },
  {
    label: "Transactions",
    href: "/dashboard/admin/transactions",
    icon: CreditCard,
  },
];

const glassCard =
  "border border-white/20 bg-white/[0.10] shadow-[0_12px_35px_rgba(0,0,0,0.16)] backdrop-blur-2xl";

export default function AdminLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = authClient.useSession();

  const [sidebarOpen, setSidebarOpen] = useState(false);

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

  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  const handleLogout = async () => {
    await authClient.signOut();
    router.replace("/login");
    router.refresh();
  };

  if (isPending || !session?.user || session.user.role !== "admin") {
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

        <Link
          href="/dashboard/admin"
          className="flex items-center gap-2"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-[#EAC47E]">
            <Sprout size={22} />
          </span>

          <span className="text-lg font-extrabold">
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

        {/* Shared Admin Sidebar */}
        <aside
          className={`admin-global-sidebar fixed inset-y-0 left-0 z-40 flex w-[270px] shrink-0 flex-col border-r border-white/15 bg-[#092A1F]/95 shadow-[8px_0_35px_rgba(0,0,0,0.2)] backdrop-blur-2xl transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >

          {/* Brand */}
          <Link
            href="/dashboard/admin"
            className="flex h-[88px] shrink-0 items-center gap-3 border-b border-white/15 px-7"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-[#EAC47E] shadow-lg">
              <Sprout size={25} />
            </div>

            <div>
              <p className="text-xl font-extrabold">
                KrishiHaat<span className="text-[#EAC47E]">.</span>
              </p>

              <p className="mt-0.5 text-[9px] font-bold tracking-[2px] text-white/45">
                ADMINISTRATION
              </p>
            </div>
          </Link>

          {/* Navigation */}
          <div className="px-5 pt-8">
            <p className="mb-4 px-3 text-[9px] font-extrabold tracking-[2.5px] text-white/40">
              ADMIN MENU
            </p>

            <nav className="space-y-2">
              {navigation.map((item) => {
                const Icon = item.icon;

                const active =
                  item.href === "/dashboard/admin"
                    ? pathname === item.href
                    : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`group flex items-center gap-3 rounded-xl border px-4 py-3.5 text-[12px] font-bold transition-all duration-300 ${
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

          {/* Sidebar Bottom */}
          <div className="mt-auto px-5">

            {/* Platform Card */}
            <div className={`relative overflow-hidden rounded-2xl p-5 ${glassCard}`}>
              <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full border border-white/10" />

              <div className="pointer-events-none absolute -right-3 -top-3 h-14 w-14 rounded-full border border-[#EAC47E]/15" />

              <div className="relative mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAC47E]/15 text-[#EAC47E]">
                <ShieldCheck size={20} />
              </div>

              <p className="relative text-[13px] font-extrabold text-white">
                Platform Control
              </p>

              <p className="relative mt-2 text-[10px] leading-5 text-white/60">
                Manage farmers, harvests and platform activity from one place.
              </p>

              <div className="relative mt-4 flex items-center gap-2 text-[9px] font-bold text-[#EAC47E]">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
                ADMIN ACCESS
              </div>
            </div>

            {/* Back to Website */}
            <Link
              href="/"
              onClick={() => setSidebarOpen(false)}
              className="mt-4 flex items-center gap-3 rounded-xl border border-transparent px-4 py-3.5 text-[11px] font-bold text-white/75 transition hover:border-white/10 hover:bg-white/10 hover:text-white"
            >
              <Home size={17} />
              Back to Website
              <ArrowUpRight
                size={14}
                className="ml-auto text-[#EAC47E]"
              />
            </Link>

            {/* Sign Out */}
            <button
              onClick={handleLogout}
              className="mt-2 flex w-full items-center gap-3 rounded-xl border border-transparent px-4 py-3 text-[11px] font-bold text-[#F0B5A6] transition hover:border-white/10 hover:bg-white/10 hover:text-white"
            >
              <LogOut size={17} />
              Sign Out
            </button>

            {/* Admin Profile */}
            <div className="mt-3 border-t border-white/15 px-3 pb-5 pt-5">
              <div className="flex items-center gap-3">

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#EAC47E]/35 bg-white/10 text-sm font-extrabold text-[#EAC47E]">
                  {user.name?.charAt(0)?.toUpperCase() || "A"}
                </div>

                <div className="min-w-0">
                  <p className="truncate text-[11px] font-extrabold text-white">
                    {user.name || "Administrator"}
                  </p>

                  <p className="mt-1 truncate text-[9px] text-white/45">
                    Administrator
                  </p>
                </div>

                <ShieldCheck
                  size={16}
                  className="ml-auto shrink-0 text-[#EAC47E]"
                />
              </div>
            </div>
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

        {/* Shared Page Content */}
        <div className="admin-shared-content min-w-0 flex-1 bg-[#0B3023]">
          {children}
        </div>
      </div>

      {/* Remove duplicate navigation from old admin pages */}
      <style jsx global>{`
        .admin-shared-content > div > div > aside {
          display: none !important;
        }

        .admin-shared-content > div > header {
          display: none !important;
        }

        .admin-shared-content > div > div > button {
          display: none !important;
        }
      `}</style>
    </div>
  );
}
