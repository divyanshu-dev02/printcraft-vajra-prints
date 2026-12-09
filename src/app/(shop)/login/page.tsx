"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/store/useAuthStore";
import { ShieldCheck, Lock, Eye, Printer, Sparkles } from "@/components/ui/icons";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/";

  const { login, register, currentUser } = useAuthStore();

  const [tab, setTab] = useState<"login" | "register">("login");
  const [showPassword, setShowPassword] = useState(false);

  // Login fields
  const [loginId, setLoginId] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  // Register fields
  const [regId, setRegId] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regName, setRegName] = useState("");
  const [regPhone, setRegPhone] = useState("+91 ");
  const [regAddress, setRegAddress] = useState("");
  const [regError, setRegError] = useState("");

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (currentUser) {
      router.replace(redirect);
    }
  }, [currentUser, router, redirect]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    if (!loginId.trim() || !loginPassword.trim()) {
      setLoginError("Please enter your User ID and password.");
      return;
    }
    setLoading(true);
    const result = login(loginId.trim(), loginPassword);
    setLoading(false);
    if (!result.success) {
      setLoginError(result.error || "Invalid User ID or password.");
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setRegError("");
    if (!regId.trim() || !regPassword.trim() || !regName.trim()) {
      setRegError("User ID, password, and full name are required.");
      return;
    }
    if (regPassword.length < 4) {
      setRegError("Password must be at least 4 characters.");
      return;
    }
    setLoading(true);
    const result = register({
      userId: regId.includes("@") ? regId.split("@")[0] : regId,
      fullName: regName.trim(),
      email: regId.includes("@") ? regId : `${regId}@printcraft.local`,
      phone: regPhone.trim(),
      companyName: "",
      password: regPassword,
      shippingAddress: regAddress.trim(),
      city: "",
      pincode: "",
    });
    setLoading(false);
    if (!result.success) {
      setRegError(result.error || "Registration failed.");
    }
  };

  const fillDemo = (userId: string, pw: string) => {
    setLoginId(userId);
    setLoginPassword(pw);
    setLoginError("");
  };

  return (
    <div className="min-h-[calc(100vh-140px)] bg-gradient-to-br from-[#FDFBF7] via-[#F8F5EE] to-[#F2ECE0] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-[#12161A] text-[#D4AF37] flex items-center justify-center shadow-md border border-[#D4AF37]/40">
              <Printer size={20} />
            </div>
            <div className="text-left">
              <span className="text-2xl font-serif tracking-wider font-bold text-[#12161A] block leading-none">
                PrintCraft
              </span>
              <span className="text-[10px] uppercase tracking-[0.22em] text-[#B38F4D] font-bold">
                Vajra Prints Atelier
              </span>
            </div>
          </Link>
          <p className="text-xs text-[#5A5346]">
            {tab === "login"
              ? "Sign in to manage your cart, saved designs, and Vajra Rewards."
              : "Create your PrintCraft account for faster checkout & order tracking."}
          </p>
        </div>

        {/* Auth Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-[#E5DEC9] overflow-hidden">
          {/* Segmented Tab Switch */}
          <div className="grid grid-cols-2 bg-[#FAF7F0] p-1.5 border-b border-[#E8E2D5]" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={tab === "login"}
              onClick={() => {
                setTab("login");
                setLoginError("");
              }}
              className={`py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition ${
                tab === "login"
                  ? "bg-[#12161A] text-[#FDFBF7] shadow-sm"
                  : "text-[#5A5346] hover:text-[#12161A]"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "register"}
              onClick={() => {
                setTab("register");
                setRegError("");
              }}
              className={`py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition ${
                tab === "register"
                  ? "bg-[#12161A] text-[#FDFBF7] shadow-sm"
                  : "text-[#5A5346] hover:text-[#12161A]"
              }`}
            >
              Create Account
            </button>
          </div>

          <div className="p-6 sm:p-7">
            {tab === "login" ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label
                    htmlFor="login-userid"
                    className="block text-[11px] font-bold uppercase tracking-wider text-[#5A5346] mb-1.5"
                  >
                    User ID or Email
                  </label>
                  <input
                    id="login-userid"
                    type="text"
                    required
                    value={loginId}
                    onChange={(e) => setLoginId(e.target.value)}
                    placeholder="Enter your User ID (e.g. aarav)"
                    autoComplete="username"
                    className="input-atelier"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="login-password"
                      className="block text-[11px] font-bold uppercase tracking-wider text-[#5A5346]"
                    >
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      className="text-[11px] font-semibold text-[#B38F4D] hover:underline inline-flex items-center gap-1"
                    >
                      <Eye size={12} />
                      <span>{showPassword ? "Hide" : "Show"}</span>
                    </button>
                  </div>
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter password"
                    autoComplete="current-password"
                    className="input-atelier"
                  />
                </div>

                {loginError && (
                  <div
                    role="alert"
                    className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5"
                  >
                    {loginError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary w-full py-3 text-xs uppercase tracking-wider disabled:opacity-60"
                >
                  <Lock size={14} className="text-[#D4AF37]" />
                  <span>{loading ? "Signing in..." : "Sign In Securely"}</span>
                </button>

                {/* Subtle Demo Credentials Strip */}
                <div className="pt-3 border-t border-[#E8E2D5] flex items-center justify-between gap-2 text-[11px] text-[#6B6354]">
                  <span className="inline-flex items-center gap-1 font-medium">
                    <Sparkles size={12} className="text-[#D4AF37]" />
                    Demo Access:
                  </span>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => fillDemo("aarav", "1234")}
                      className="px-2.5 py-1 rounded-md bg-[#FAF7F0] border border-[#DCD5C5] hover:border-[#D4AF37] text-[#12161A] font-semibold transition"
                    >
                      Aarav
                    </button>
                    <button
                      type="button"
                      onClick={() => fillDemo("priya", "1234")}
                      className="px-2.5 py-1 rounded-md bg-[#FAF7F0] border border-[#DCD5C5] hover:border-[#D4AF37] text-[#12161A] font-semibold transition"
                    >
                      Priya
                    </button>
                  </div>
                </div>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="reg-userid"
                      className="block text-[11px] font-bold uppercase tracking-wider text-[#5A5346] mb-1"
                    >
                      User ID <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="reg-userid"
                      type="text"
                      required
                      value={regId}
                      onChange={(e) => setRegId(e.target.value.toLowerCase().replace(/\s/g, ""))}
                      placeholder="e.g. karthik"
                      autoComplete="username"
                      className="input-atelier"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="reg-password"
                      className="block text-[11px] font-bold uppercase tracking-wider text-[#5A5346] mb-1"
                    >
                      Password <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="reg-password"
                      type={showPassword ? "text" : "password"}
                      required
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="Min 4 chars"
                      autoComplete="new-password"
                      className="input-atelier"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="reg-name"
                    className="block text-[11px] font-bold uppercase tracking-wider text-[#5A5346] mb-1"
                  >
                    Full Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Your full name"
                    autoComplete="name"
                    className="input-atelier"
                  />
                </div>

                <div>
                  <label
                    htmlFor="reg-phone"
                    className="block text-[11px] font-bold uppercase tracking-wider text-[#5A5346] mb-1"
                  >
                    Phone Number
                  </label>
                  <input
                    id="reg-phone"
                    type="tel"
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    placeholder="+91 98450 00000"
                    autoComplete="tel"
                    className="input-atelier"
                  />
                </div>

                <div>
                  <label
                    htmlFor="reg-address"
                    className="block text-[11px] font-bold uppercase tracking-wider text-[#5A5346] mb-1"
                  >
                    Delivery Address
                  </label>
                  <input
                    id="reg-address"
                    type="text"
                    value={regAddress}
                    onChange={(e) => setRegAddress(e.target.value)}
                    placeholder="Street, City, PIN Code"
                    autoComplete="street-address"
                    className="input-atelier"
                  />
                </div>

                {regError && (
                  <div
                    role="alert"
                    className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5"
                  >
                    {regError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary w-full py-3 text-xs uppercase tracking-wider disabled:opacity-60"
                >
                  {loading ? "Creating Account..." : "Create Account & Sign In"}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Security Footer */}
        <div className="flex items-center justify-between text-[11px] text-[#6B6354] px-1">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck size={14} className="text-emerald-700" />
            <span>Separate from Staff Admin</span>
          </span>
          <Link href="/shop" className="font-semibold text-[#12161A] hover:text-[#B38F4D] transition">
            Browse Catalog →
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center bg-[#FDFBF7]">
          <div className="w-10 h-10 border-4 border-[#D4AF37] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
