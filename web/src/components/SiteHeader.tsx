"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Compass,
  Headphones,
  Home,
  Lock,
  Menu,
  Route,
  Settings2,
  Sparkles,
  Users,
  Wifi,
  WifiOff,
  X,
} from "lucide-react";
import { LANG_LABELS, LANG_ORDER, UI_TEXT } from "@/i18n/messages";
import { requestOtp, verifyOtp } from "@/lib/api";
import { useApp } from "./AppProvider";

export default function SiteHeader() {
  const pathname = usePathname();
  const { lang, setLang, isOnline, authUser, setAuthUser } = useApp();
  const t = UI_TEXT[lang];

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [otpEmail, setOtpEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpStep, setOtpStep] = useState<"email" | "code">("email");
  const [otpStatus, setOtpStatus] = useState<string | null>(null);

  const navItems = [
    { href: "/", label: t.navHome, icon: Home },
    { href: "/explore", label: t.navExplore, icon: Compass },
    { href: "/routes", label: t.navRoutes, icon: Route },
    { href: "/ai", label: t.navAI, icon: Sparkles },
    { href: "/guides", label: t.navGuides, icon: Users },
    { href: "/cms", label: t.navAdmin, icon: Settings2 },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#E7DFD3] bg-[#FAF7F2]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          {/* Brand */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#0F5C6E] text-white shadow-sm">
              <Headphones className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-editorial text-lg font-bold tracking-tight text-zinc-900">
                  {t.brand}
                </span>
                <span
                  className={`hidden sm:inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    isOnline
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      : "bg-amber-50 text-amber-800 border border-amber-200"
                  }`}
                >
                  {isOnline ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
                  {isOnline ? t.online : t.offlineMode}
                </span>
              </div>
              <p className="hidden text-[11px] text-zinc-500 xl:block">{t.brandTagline}</p>
            </div>
          </Link>

          {/* Desktop Navigation Sections */}
          <nav className="hidden items-center gap-1 lg:flex">
            {navItems.map(({ href, label, icon: Icon }) => {
              const active = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold transition ${
                    active
                      ? "bg-[#0F5C6E] text-white shadow-xs"
                      : "text-zinc-600 hover:bg-white hover:text-[#0F5C6E]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </Link>
              );
            })}
          </nav>

          {/* Right Controls: 3-Letter Language Switcher (UZB KAA RUS ENG) + OTP + Mobile Toggle */}
          <div className="flex items-center gap-2">
            <div
              className="flex items-center rounded-full border border-[#E7DFD3] bg-white p-1 shadow-2xs"
              aria-label="Language switcher"
            >
              {LANG_ORDER.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  title={LANG_LABELS[code].native}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wide transition cursor-pointer ${
                    lang === code
                      ? "bg-[#0F5C6E] text-white shadow-xs"
                      : "text-zinc-600 hover:text-zinc-900"
                  }`}
                >
                  {LANG_LABELS[code].short}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#E7DFD3] bg-white px-3.5 py-2 text-xs font-semibold text-zinc-800 transition hover:border-[#0F5C6E] hover:text-[#0F5C6E] cursor-pointer"
            >
              <Lock className="h-3.5 w-3.5 text-[#0F5C6E]" />
              {authUser ? authUser.email.split("@")[0] : "OTP"}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="inline-flex items-center justify-center rounded-full border border-[#E7DFD3] bg-white p-2 text-zinc-700 lg:hidden cursor-pointer"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Sections Bar */}
        {mobileMenuOpen && (
          <div className="border-t border-[#E7DFD3] bg-white px-4 py-3 lg:hidden">
            <div className="grid grid-cols-2 gap-2">
              {navItems.map(({ href, label, icon: Icon }) => {
                const active = pathname === href;
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-2 rounded-2xl px-3.5 py-2.5 text-xs font-bold ${
                      active
                        ? "bg-[#0F5C6E] text-white"
                        : "bg-[#FAF7F2] text-zinc-700 hover:bg-[#E6F3F5]"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </Link>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setAuthModalOpen(true);
              }}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-full border border-[#E7DFD3] bg-[#FAF7F2] py-2.5 text-xs font-bold text-zinc-800"
            >
              <Lock className="h-3.5 w-3.5 text-[#0F5C6E]" />
              {authUser ? authUser.email : "Passwordless OTP Login"}
            </button>
          </div>
        )}
      </header>

      {/* Passwordless OTP Auth Modal */}
      {authModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-3xl border border-[#E7DFD3] bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-xl font-bold text-zinc-900">Passwordless OTP</h3>
              <button
                type="button"
                onClick={() => setAuthModalOpen(false)}
                className="rounded-full p-1 text-zinc-400 hover:text-zinc-900 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-xs text-zinc-500">
              Sign in with a 6-digit email code to unlock 30 AI requests/day and direct guide requests.
            </p>
            {otpStatus && (
              <div className="rounded-xl bg-[#E6F3F5] p-3 text-xs font-medium text-[#0F5C6E]">
                {otpStatus}
              </div>
            )}
            {otpStep === "email" ? (
              <div className="space-y-3">
                <input
                  type="email"
                  value={otpEmail}
                  onChange={(e) => setOtpEmail(e.target.value)}
                  placeholder="traveler@example.com"
                  className="w-full rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] p-3 text-sm text-zinc-900"
                />
                <button
                  type="button"
                  onClick={async () => {
                    if (!otpEmail.includes("@")) return;
                    const res = await requestOtp(otpEmail.trim());
                    if (res.ok) {
                      setOtpStep("code");
                      setOtpStatus(
                        res.demo_hint
                          ? `Code sent! Demo code: ${res.demo_hint}`
                          : "OTP code sent to your email."
                      );
                    } else {
                      setOtpStatus(res.detail || "Failed");
                    }
                  }}
                  className="w-full rounded-full bg-[#0F5C6E] py-3 text-xs font-bold text-white hover:bg-[#0B4756] cursor-pointer"
                >
                  Send 6-Digit Code
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <input
                  type="text"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  placeholder="123456"
                  className="w-full rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] p-3 text-center font-mono text-lg tracking-widest text-zinc-900"
                />
                <button
                  type="button"
                  onClick={async () => {
                    const res = await verifyOtp(otpEmail.trim(), otpCode.trim());
                    if (res.ok && res.email) {
                      setAuthUser({ email: res.email, role: res.role });
                      setAuthModalOpen(false);
                      setOtpStatus(null);
                      setOtpStep("email");
                      setOtpCode("");
                    } else {
                      setOtpStatus(res.detail || "Invalid code");
                    }
                  }}
                  className="w-full rounded-full bg-[#0F5C6E] py-3 text-xs font-bold text-white hover:bg-[#0B4756] cursor-pointer"
                >
                  Verify & Sign In
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
