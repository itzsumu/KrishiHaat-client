
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Leaf,
  Menu,
  X,
  LayoutDashboard,
  LogOut,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  const dashboardPath =
    user?.role === "admin"
      ? "/dashboard/admin"
      : user?.role === "operator"
        ? "/dashboard/operator"
        : "/dashboard/user";

  const handleLogout = async () => {
    try {
      await authClient.signOut();
      setMenuOpen(false);
      router.replace("/");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <header className="absolute top-0 left-0 z-50 w-full border-b border-white/15 text-white">
      <div className="container-main flex h-[82px] items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e8b45c] text-[#174b35]">
            <Leaf size={23} strokeWidth={2.5} />
          </div>
          <div>
            <p className="text-[22px] font-bold tracking-[-1px]">
              Krishi<span className="text-[#e8b45c]">Haat.</span>
            </p>
            <p className="-mt-1 text-[8px] tracking-[2.5px] text-white/65">
              FARM TO HOME
            </p>
          </div>
        </Link>

        <nav className="hidden items-center gap-9 text-[13px] font-medium text-white/85 md:flex">
          <Link href="/" className="text-[#e8b45c]">Home</Link>
          <Link href="/batches" className="transition hover:text-[#e8b45c]">
            Explore Harvest
          </Link>
          <Link href="/about" className="transition hover:text-[#e8b45c]">
            About Us
          </Link>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {!isPending && user ? (
            <>
              <Link
                href={dashboardPath}
                className="flex items-center gap-2 rounded-full border border-white/35 px-5 py-3 text-[12px] font-semibold transition hover:border-[#e8b45c] hover:text-[#e8b45c]"
              >
                <LayoutDashboard size={15} />
                Dashboard
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 rounded-full bg-[#e8b45c] px-5 py-3 text-[12px] font-bold text-[#183b2b] transition hover:bg-white"
              >
                Logout <LogOut size={15} />
              </button>
            </>
          ) : !isPending ? (
            <>
              <Link
                href="/login"
                className="px-4 py-3 text-[13px] font-semibold transition hover:text-[#e8b45c]"
              >
                Log in
              </Link>
              <Link
                href="/register"
                className="flex items-center gap-2 rounded-full bg-[#e8b45c] px-5 py-3 text-[12px] font-bold text-[#183b2b] transition hover:bg-white"
              >
                Get Started <ArrowUpRight size={15} />
              </Link>
            </>
          ) : null}
        </div>

        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="rounded-lg border border-white/30 p-2 md:hidden"
          aria-label="Toggle navigation"
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {menuOpen && (
        <div className="absolute left-0 top-full w-full border-t border-white/10 bg-[#143b2b] p-6 shadow-xl md:hidden">
          <nav className="flex flex-col gap-5 text-sm">
            <Link href="/" onClick={() => setMenuOpen(false)}>Home</Link>
            <Link href="/batches" onClick={() => setMenuOpen(false)}>
              Explore Harvest
            </Link>
            <Link href="/about" onClick={() => setMenuOpen(false)}>
              About Us
            </Link>

            {!isPending && user ? (
              <>
                <Link
                  href={dashboardPath}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 font-semibold text-[#e8b45c]"
                >
                  <LayoutDashboard size={17} />
                  My Dashboard
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 text-left"
                >
                  <LogOut size={17} />
                  Logout
                </button>
              </>
            ) : !isPending ? (
              <>
                <Link href="/login" onClick={() => setMenuOpen(false)}>
                  Log in
                </Link>
                <Link
                  href="/register"
                  className="font-semibold text-[#e8b45c]"
                  onClick={() => setMenuOpen(false)}
                >
                  Create Account →
                </Link>
              </>
            ) : null}
          </nav>
        </div>
      )}
    </header>
  );
}
