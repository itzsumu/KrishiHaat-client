
"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Sprout,
  UserRound,
  Users,
  Mail,
  LockKeyhole,
  Phone,
  MapPin,
  Building2,
  Eye,
  EyeOff,
  ArrowRight,
  Loader2,
  Leaf,
  CheckCircle2,
} from "lucide-react";
import { signUp } from "@/lib/auth-client";

const districts = [
  "Bagerhat", "Bandarban", "Barguna", "Barishal", "Bhola",
  "Bogura", "Brahmanbaria", "Chandpur", "Chattogram",
  "Chuadanga", "Cox's Bazar", "Cumilla", "Dhaka", "Dinajpur",
  "Faridpur", "Feni", "Gaibandha", "Gazipur", "Gopalganj",
  "Habiganj", "Jamalpur", "Jashore", "Jhalokati", "Jhenaidah",
  "Joypurhat", "Khagrachhari", "Khulna", "Kishoreganj",
  "Kurigram", "Kushtia", "Lakshmipur", "Lalmonirhat",
  "Madaripur", "Magura", "Manikganj", "Meherpur",
  "Moulvibazar", "Munshiganj", "Mymensingh", "Naogaon",
  "Narail", "Narayanganj", "Narsingdi", "Natore",
  "Netrokona", "Nilphamari", "Noakhali", "Pabna",
  "Panchagarh", "Patuakhali", "Pirojpur", "Rajbari",
  "Rajshahi", "Rangamati", "Rangpur", "Satkhira",
  "Shariatpur", "Sherpur", "Sirajganj", "Sunamganj",
  "Sylhet", "Tangail", "Thakurgaon",
];

export default function RegisterPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    district: "",
    role: "user",
    farmName: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  
  const submittingRef = useRef(false);

  const updateField = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };


const handleRegister = async (e) => {
  e.preventDefault();

  // Prevent multiple submissions
  if (submittingRef.current) return;

  setError("");
  setSuccess("");

  if (!form.name.trim() || !form.email.trim() || !form.password) {
    setError("Please complete all required fields.");
    return;
  }

  if (form.password.length < 6) {
    setError("Password must contain at least 6 characters.");
    return;
  }

  if (!/[a-z]/.test(form.password) || !/[A-Z]/.test(form.password)) {
    setError("Password must contain uppercase and lowercase letters.");
    return;
  }

  if (!form.phone.trim() || !form.district) {
    setError("Please enter your phone number and select your district.");
    return;
  }

  if (form.role === "operator" && !form.farmName.trim()) {
    setError("Please enter your farm or group name.");
    return;
  }

  submittingRef.current = true;
  setLoading(true);

  try {
    const result = await signUp.email({
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      password: form.password,
      phone: form.phone.trim(),
      district: form.district,
      farmName: form.role === "operator" ? form.farmName.trim() : "",
      role: form.role,
      callbackURL: "/login",
    });

    if (result.error) {
      throw new Error(result.error.message || "Registration failed.");
    }

    setSuccess(
      form.role === "operator"
        ? "Account created! Your operator account is waiting for admin verification."
        : "Account created successfully! You can now sign in."
    );

    setTimeout(() => {
      router.push("/login");
    }, 1800);

  } catch (err) {
    setError(err.message || "Something went wrong. Please try again.");

    // Allow retry if registration failed
    submittingRef.current = false;

  } finally {
    setLoading(false);
  }
};


  return (
    <main className="grid min-h-screen bg-[#F8F7EF] lg:grid-cols-2">
      {/* Left panel */}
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
            JOIN OUR COMMUNITY
          </span>

          <h1 className="mt-8 font-serif text-5xl font-bold leading-[1.15] text-[#FFFDF5] xl:text-6xl">
            A better way to
            <br />
            <span className="italic text-[#E9C58A]">
              grow together.
            </span>
          </h1>

          <p className="mt-7 max-w-md text-sm leading-8 text-[#D5E1D5]">
            Whether you are looking for fresh harvests or bringing
            your farm produce closer to homes, there is a place
            for you at KrishiHaat.
          </p>

          <div className="mt-9 space-y-4">
            {[
              "Discover fresh seasonal harvests",
              "Connect directly with local farmers",
              "Pre-order with confidence",
            ].map((item) => (
              <div key={item} className="flex items-center gap-3 text-sm text-[#E1E9DF]">
                <CheckCircle2 size={17} className="text-[#E9B45F]" />
                {item}
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-xs text-[#B9CBBB]">
          © 2026 KrishiHaat. Growing a better tomorrow.
        </p>
      </section>

      {/* Register form */}
      <section className="flex min-h-screen items-center justify-center px-5 py-12 sm:px-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-[470px]"
        >
          <Link href="/" className="mb-9 inline-flex items-center gap-2 lg:hidden">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#174B35] text-white">
              <Sprout size={22} />
            </span>
            <span className="text-xl font-extrabold text-[#174B35]">
              KrishiHaat<span className="text-[#D99D48]">.</span>
            </span>
          </Link>

          <div className="mb-7">
            <p className="text-[11px] font-extrabold tracking-[2px] text-[#B27B35]">
              GET STARTED
            </p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#183B2B] sm:text-4xl">
              Create your account
            </h2>
            <p className="mt-3 text-sm leading-7 text-[#758276]">
              Join KrishiHaat and become part of a better farm-to-home journey.
            </p>
          </div>

          <form onSubmit={handleRegister} className="space-y-4">
            {/* Account type */}
            <div>
              <label className="mb-2 block text-xs font-bold text-[#31583C]">
                I want to join as
              </label>

              <div className="grid grid-cols-2 gap-3">
                {[
                  { value: "user", label: "Buyer", icon: UserRound },
                  { value: "operator", label: "Operator", icon: Users },
                ].map(({ value, label, icon: Icon }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() =>
                      setForm((previous) => ({ ...previous, role: value }))
                    }
                    className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-bold transition ${
                      form.role === value
                        ? "border-[#174B35] bg-[#174B35]/5 text-[#174B35] ring-2 ring-[#174B35]/10"
                        : "border-[#E1E7DE] bg-white text-[#758276] hover:border-[#9DB29C]"
                    }`}
                  >
                    <Icon size={18} />
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Full name */}
            <div>
              <label htmlFor="name" className="mb-2 block text-xs font-bold text-[#31583C]">
                Full Name
              </label>
              <input
                id="name"
                name="name"
                value={form.name}
                onChange={updateField}
                placeholder="Enter your full name"
                autoComplete="name"
                required
                className="h-[49px] w-full rounded-xl border border-[#E1E7DE] bg-white px-4 text-sm text-[#183B2B] outline-none transition placeholder:text-[#A0AA9E] focus:border-[#547C58] focus:ring-4 focus:ring-[#174B35]/10"
              />
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className="mb-2 block text-xs font-bold text-[#31583C]">
                Email Address
              </label>
              <div className="relative">
                <Mail size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#829081]" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={updateField}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                  className="h-[49px] w-full rounded-xl border border-[#E1E7DE] bg-white pl-11 pr-4 text-sm text-[#183B2B] outline-none transition placeholder:text-[#A0AA9E] focus:border-[#547C58] focus:ring-4 focus:ring-[#174B35]/10"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="mb-2 block text-xs font-bold text-[#31583C]">
                Password
              </label>
              <div className="relative">
                <LockKeyhole size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#829081]" />
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={updateField}
                  placeholder="At least 6 characters"
                  autoComplete="new-password"
                  required
                  className="h-[49px] w-full rounded-xl border border-[#E1E7DE] bg-white pl-11 pr-12 text-sm text-[#183B2B] outline-none transition placeholder:text-[#A0AA9E] focus:border-[#547C58] focus:ring-4 focus:ring-[#174B35]/10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#829081] hover:text-[#174B35]"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              <p className="mt-1.5 text-[10px] text-[#899587]">
                Use at least 6 characters, including uppercase and lowercase letters.
              </p>
            </div>

            {/* Phone and district */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="phone" className="mb-2 block text-xs font-bold text-[#31583C]">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#829081]" />
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    value={form.phone}
                    onChange={updateField}
                    placeholder="01XXXXXXXXX"
                    autoComplete="tel"
                    required
                    className="h-[49px] w-full rounded-xl border border-[#E1E7DE] bg-white pl-10 pr-3 text-sm text-[#183B2B] outline-none transition placeholder:text-[#A0AA9E] focus:border-[#547C58] focus:ring-4 focus:ring-[#174B35]/10"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="district" className="mb-2 block text-xs font-bold text-[#31583C]">
                  District
                </label>
                <div className="relative">
                  <MapPin size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#829081]" />
                  <select
                    id="district"
                    name="district"
                    value={form.district}
                    onChange={updateField}
                    required
                    className="h-[49px] w-full appearance-none rounded-xl border border-[#E1E7DE] bg-white pl-10 pr-3 text-sm text-[#183B2B] outline-none transition focus:border-[#547C58] focus:ring-4 focus:ring-[#174B35]/10"
                  >
                    <option value="">Select district</option>
                    {districts.map((district) => (
                      <option key={district} value={district}>
                        {district}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Farm name for operators */}
            {form.role === "operator" && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="overflow-hidden"
              >
                <label htmlFor="farmName" className="mb-2 block text-xs font-bold text-[#31583C]">
                  Farm / Group Name
                </label>
                <div className="relative">
                  <Building2 size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#829081]" />
                  <input
                    id="farmName"
                    name="farmName"
                    value={form.farmName}
                    onChange={updateField}
                    placeholder="Enter your farm or group name"
                    required
                    className="h-[49px] w-full rounded-xl border border-[#E1E7DE] bg-white pl-11 pr-4 text-sm text-[#183B2B] outline-none transition placeholder:text-[#A0AA9E] focus:border-[#547C58] focus:ring-4 focus:ring-[#174B35]/10"
                  />
                </div>
                <p className="mt-1.5 text-[10px] text-[#899587]">
                  Operator accounts require admin verification before creating harvest batches.
                </p>
              </motion.div>
            )}

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                {error}
              </div>
            )}

            {success && (
              <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-800">
                {success}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || success !== ""}
              className="flex h-[53px] w-full items-center justify-center gap-2 rounded-xl bg-[#174B35] text-sm font-extrabold text-white shadow-md transition hover:bg-[#103524] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Creating account...
                </>
              ) : (
                <>
                  Create Account
                  <ArrowRight size={17} />
                </>
              )}
            </button>
          </form>

          <div className="my-6 border-t border-[#E4E8DD]" />

          <p className="text-center text-sm text-[#758276]">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-extrabold text-[#174B35] hover:text-[#B27B35]"
            >
              Sign In
            </Link>
          </p>

          <Link
            href="/"
            className="mt-7 block text-center text-xs font-semibold text-[#829081] transition hover:text-[#174B35]"
          >
            <ArrowRight className="mr-1 inline rotate-180" size={13} />
            Back to Homepage
          </Link>
        </motion.div>
      </section>
    </main>
  );
}
