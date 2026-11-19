"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Apifetch } from "@/lib/apifetch";
import {
  Shield,
  Gamepad2,
  KeyRound,
  Lock,
  Eye,
  EyeOff,
  EyeOff as GhostIcon,
  ShieldAlert,
  ArrowRight,
  Check,
  X,
  RotateCcw,
  Sparkles,
  Terminal,
  Swords,
  Radio,
  Wifi,
} from "lucide-react";
import {
  IconBrandDiscord,
  IconBrandSteam,
  IconHeartFilled,
} from "@tabler/icons-react";

export default function AuthTerminal({ initialMode = "login" }) {
  const [mode, setMode] = useState(initialMode);
  const router = useRouter();

  // Login form state
  const [loginForm, setLoginForm] = useState({
    email: "",
    password: "",
  });
  const [loginErrors, setLoginErrors] = useState({});
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [autoLogout, setAutoLogout] = useState(true);

  // Signup form state
  const [signupForm, setSignupForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmpassword: "",
  });
  const [signupErrors, setSignupErrors] = useState({});
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Privacy vault toggles
  const [ghostMode, setGhostMode] = useState(true);
  const [hideTelemetry, setHideTelemetry] = useState(true);
  const [antiStalker, setAntiStalker] = useState(true);

  // GamerTag availability
  const [isGamerTagAvailable, setIsGamerTagAvailable] = useState(true);

  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sync mode with route if needed
  const switchMode = (newMode) => {
    setMode(newMode);
    setIsGamerTagAvailable(true);
    if (typeof window !== "undefined") {
      window.history.pushState(
        null,
        "",
        newMode === "login" ? "/login" : "/signup",
      );
    }
  };

  function handleLoginInput(e) {
    setLoginForm({ ...loginForm, [e.target.name]: e.target.value });
    if (loginErrors[e.target.name]) {
      setLoginErrors({ ...loginErrors, [e.target.name]: "" });
    }
  }

  function handleSignupInput(e) {
    setSignupForm({ ...signupForm, [e.target.name]: e.target.value });
    if (signupErrors[e.target.name]) {
      setSignupErrors({ ...signupErrors, [e.target.name]: "" });
    }
    if (e.target.name === "name") {
      setIsGamerTagAvailable(true);
    }
  }

  async function submitLogin(event) {
    event.preventDefault();
    let newErrors = {};

    if (!loginForm.email.trim()) {
      newErrors.email = "Gamertag or email is required";
    }

    if (!loginForm.password) {
      newErrors.password = "Secret passcode cannot be empty";
    } else if (loginForm.password.length < 6) {
      newErrors.password = "Passcode must be at least 6 characters";
    }

    if (Object.keys(newErrors).length > 0) {
      setLoginErrors(newErrors);
      toast.error(newErrors.email || newErrors.password);
      return;
    }

    setLoginErrors({});
    setIsSubmitting(true);

    try {
      const response = await Apifetch("auth/login", {
        method: "POST",
        body: JSON.stringify(loginForm),
      });

      const data = await response.json();

      if (!response.ok) {
        toast.error(data.message || "Access denied. Check credentials.");
        setIsSubmitting(false);
        return;
      }

      toast.success(data.message || "Player authentication confirmed!");
      router.push("/ChatSection");
    } catch (err) {
      console.error("Login error:", err);
      toast.error(err?.message || "Connection failure with security gateway");
      setIsSubmitting(false);
    }
  }

  async function submitSignup(event) {
    event.preventDefault();
    let newErrors = {};

    if (!signupForm.name.trim()) {
      newErrors.name = "Gamertag is required";
    }

    if (!signupForm.email.trim()) {
      newErrors.email = "Player email is required";
    }

    if (!signupForm.password) {
      newErrors.password = "Passcode cannot be empty";
    } else if (signupForm.password.length < 8) {
      newErrors.password = "Passcode must be at least 8 characters";
    }

    if (!signupForm.confirmpassword) {
      newErrors.confirmpassword = "Confirm passcode is required";
    } else if (signupForm.password !== signupForm.confirmpassword) {
      newErrors.confirmpassword = "Passcodes do not match";
    }

    if (Object.keys(newErrors).length > 0) {
      setSignupErrors(newErrors);
      toast.error(
        newErrors.name ||
          newErrors.email ||
          newErrors.password ||
          newErrors.confirmpassword,
      );
      return;
    }

    setSignupErrors({});
    setIsSubmitting(true);

    try {
      const response = await Apifetch("auth/register", {
        method: "POST",
        body: JSON.stringify(signupForm),
      });

      const data = await response.json();

      if (!response.ok) {
        toast.error(data.message || "Hero registration failed");
        if (data.reason && (data.reason === "GAMER_TAG" || data.reason === "GAMERTAG_EXIST")) {
          setIsGamerTagAvailable(false);
          setSignupErrors((prev) => ({
            ...prev,
            name: "Gamer Tag not available",
          }));
        }

        setIsSubmitting(false);
        return;
      }

      toast.success(data.message || "Hero character created successfully!");
      router.push("/ChatSection");
    } catch (err) {
      console.error("Signup error:", err);
      toast.error(err?.message || "Failed to spawn new player account");
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen w-full bg-[#080a11] text-white flex items-center justify-center p-3 sm:p-6 lg:p-10 select-none font-sans overflow-x-hidden">
      {/* Ambient background glow lights */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 left-1/3 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-[#00ff66]/5 rounded-full blur-[140px]" />
        <div className="absolute bottom-1/4 right-1/3 translate-x-1/2 translate-y-1/2 w-96 h-96 bg-[#3b82f6]/5 rounded-full blur-[140px]" />
      </div>

      {/* ========================================================================= */}
      {/* MODE 1: LOGIN TERMINAL (SCREENSHOT 1) */}
      {/* ========================================================================= */}
      {mode === "login" && (
        <div className="relative w-full max-w-[1020px] rounded-[24px] sm:rounded-[28px] border border-[#1a2133] bg-[#0f1422]/95 shadow-[0_20px_80px_rgba(0,0,0,0.85)] p-5 sm:p-8 lg:p-9 backdrop-blur-md animate-terminal-switch">
          {/* Top Header Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1b2337] pb-6">
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#00ff66]/30 bg-[#00ff66]/10 text-[#00ff66] shadow-[0_0_15px_rgba(0,255,102,0.15)] animate-arcade-glow">
                <Shield size={24} className="stroke-[2.2]" />
              </div>
              <div>
                <p className="font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.2em] text-[#7487a3]">
                  GATEWAY PROTOCOL V2.4
                </p>
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                  Welcome back, Player 1
                </h1>
              </div>
            </div>

            {/* Right Status Badge */}

            <div className="flex">
              <div className="flex items-center gap-2 rounded-xl border border-[#1e2840] bg-[#0a0e19] px-3.5 py-1.5 font-mono text-xs">
                <span className="text-[11px] font-bold tracking-wider text-[#7e90aa]">
                  Region:
                </span>

                <span className="text-[11px] font-bold text-[#00ff66] tracking-wider pl-1 animate-pulse">
                 {Intl.DateTimeFormat().resolvedOptions().timeZone}
                </span>
              </div>

              <div className="flex items-center gap-2 rounded-xl border border-[#1e2840] bg-[#0a0e19] px-3.5 py-1.5 font-mono text-xs">
                <span className="text-[11px] font-bold tracking-wider text-[#7e90aa]">
                  Ping:
                </span>
                <div className="flex items-center gap-1 text-[#00ff66]">
                  <IconHeartFilled
                    size={13}
                    className="text-[#00ff66] animate-arcade-heart-beat"
                  />
                  <IconHeartFilled
                    size={13}
                    className="text-[#00ff66] animate-arcade-heart-beat [animation-delay:0.2s]"
                  />
                  <IconHeartFilled
                    size={13}
                    className="text-[#00ff66] animate-arcade-heart-beat [animation-delay:0.4s]"
                  />
                </div>
                <span className="text-[11px] font-bold text-[#00ff66] tracking-wider pl-1 animate-arcade-blink">
                  12ms
                </span>
              </div>
            </div>
          </div>

          {/* Tab & Currency Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-5 pb-6">
            <div className="flex items-center gap-2 font-mono text-xs font-bold">
              <button
                type="button"
                onClick={() => switchMode("login")}
                className="flex items-center gap-1.5 rounded-lg bg-[#00ff66] px-3.5 py-1.5 text-black shadow-[0_0_12px_rgba(0,255,102,0.25)] transition hover:bg-[#20ff77] active:scale-95"
              >
                <span className="h-2 w-2 rounded-full bg-black animate-arcade-blink" />
                <span>[ 1P LOGIN ]</span>
              </button>

              <button
                type="button"
                onClick={() => switchMode("signup")}
                className="rounded-lg px-3.5 py-1.5 text-[#7e90aa] hover:text-[#00ff66] hover:bg-white/5 transition active:scale-95 cursor-pointer"
              >
                [ SIGN UP (NEW HERO) ]
              </button>
            </div>

            <div className="flex items-center gap-1.5 font-mono text-xs font-bold text-[#facc15]">
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#facc15] text-[10px] font-black text-black">
                $
              </span>
              <span>CREDITS: ∞</span>
            </div>
          </div>

          {/* Main 2-Column Section */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-7 items-stretch">
            {/* Left Column: Form */}
            <div className="lg:col-span-7 flex flex-col justify-between space-y-5">
              <form onSubmit={submitLogin} className="space-y-4">
                {/* Field 1: Gamertag or Email */}
                <div>
                  <div className="flex items-center justify-between mb-2 font-mono text-[11px] font-bold uppercase tracking-wider">
                    <div className="flex items-center gap-1.5 text-[#8899b3]">
                      <Gamepad2 size={14} className="text-[#00ff66]" />
                      <span>GAMERTAG OR REGISTERED EMAIL</span>
                    </div>
                    <span className="text-[#00ff66] flex items-center gap-1">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#00ff66] animate-arcade-blink" />
                      READY
                    </span>
                  </div>

                  <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#4e5f7a]">
                      <Gamepad2 size={18} />
                    </div>
                    <input
                      type="text"
                      name="email"
                      value={loginForm.email}
                      onChange={handleLoginInput}
                      placeholder="e.g. StarKnight_99 or hero@pixel.net"
                      className="h-12 w-full rounded-xl border border-[#1f283e] bg-[#090d18] pl-11 pr-4 font-mono text-sm text-white placeholder-[#3e4d68] outline-none transition focus:border-[#00ff66] focus:shadow-[0_0_15px_rgba(0,255,102,0.15)]"
                    />
                  </div>
                  {loginErrors.email && (
                    <p className="mt-1.5 font-mono text-xs text-red-400">
                      ⚠ {loginErrors.email}
                    </p>
                  )}
                </div>

                {/* Field 2: Secret Passcode */}
                <div>
                  <div className="flex items-center justify-between mb-2 font-mono text-[11px] font-bold uppercase tracking-wider">
                    <div className="flex items-center gap-1.5 text-[#8899b3]">
                      <KeyRound size={13} className="text-[#00ff66]" />
                      <span>SECRET PASSCODE</span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        toast.info(
                          "Passcode recovery signal dispatched to linked terminal.",
                        )
                      }
                      className="text-[#facc15] hover:underline"
                    >
                      [ FORGOT PASSCODE? ]
                    </button>
                  </div>

                  <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#4e5f7a]">
                      <Lock size={16} />
                    </div>
                    <input
                      type={showLoginPassword ? "text" : "password"}
                      name="password"
                      value={loginForm.password}
                      onChange={handleLoginInput}
                      placeholder="••••••••••••"
                      className="h-12 w-full rounded-xl border border-[#1f283e] bg-[#090d18] pl-11 pr-11 font-mono text-sm tracking-wider text-white placeholder-[#3e4d68] outline-none transition focus:border-[#00ff66] focus:shadow-[0_0_15px_rgba(0,255,102,0.15)]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword(!showLoginPassword)}
                      className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-[#5e718f] hover:text-white transition cursor-pointer"
                    >
                      {showLoginPassword ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  </div>
                  {loginErrors.password && (
                    <p className="mt-1.5 font-mono text-xs text-red-400">
                      ⚠ {loginErrors.password}
                    </p>
                  )}
                </div>

                {/* Checkbox: Private Session Auto-Logout */}
                <div
                  onClick={() => setAutoLogout(!autoLogout)}
                  className="flex items-start gap-3 pt-1 cursor-pointer select-none"
                >
                  <div
                    className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition ${
                      autoLogout
                        ? "border-[#00ff66] bg-[#00ff66]/20 text-[#00ff66]"
                        : "border-[#2b3752] bg-[#090d18]"
                    }`}
                  >
                    {autoLogout && <Check size={12} className="stroke-[3]" />}
                  </div>

                  <div>
                    <div className="flex items-center gap-2 font-mono text-xs font-bold text-white">
                      <span>PRIVATE SESSION AUTO-LOGOUT</span>
                      <span className="rounded bg-[#072814] px-1.5 py-0.5 text-[9px] font-black text-[#00ff66] border border-[#00ff66]/30">
                        ANTI-SNOOP
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-[#7586a0]">
                      Protects your rank and stats on shared or public PCs by
                      automatically wiping session tokens after 15m idle.
                    </p>
                  </div>
                </div>

                {/* Main Submit Button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="mt-4 flex h-13 w-full items-center justify-center gap-2 rounded-xl bg-[#00ff66] py-3.5 font-mono text-sm font-black uppercase tracking-widest text-black shadow-[0_4px_25px_rgba(0,255,102,0.3)] transition hover:bg-[#20ff77] active:scale-[0.99] disabled:opacity-50 cursor-pointer"
                >
                  {isSubmitting ? (
                    <span className="animate-pulse">
                      AUTHENTICATING GATEWAY...
                    </span>
                  ) : (
                    <>
                      <span>PRESS START [ LOGIN ]</span>
                      <span className="text-base font-black">▷</span>
                    </>
                  )}
                </button>
              </form>

              {/* Bottom Guild Connect */}
              <div className="pt-2">
                <p className="mb-3 text-center font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#556782]">
                  OR CONNECT VIA GUILD
                </p>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      toast.info("Discord Guild sync is active in v2.5")
                    }
                    className="flex h-11 items-center justify-center gap-2 rounded-xl border border-[#1d263a] bg-[#0a0e19] font-mono text-xs font-bold text-[#b4c3d8] transition hover:border-[#5865f2] hover:text-white cursor-pointer active:scale-95"
                  >
                    <IconBrandDiscord size={18} className="text-[#5865f2]" />
                    <span>DISCORD</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => toast.info("Steam ID integration ready")}
                    className="flex h-11 items-center justify-center gap-2 rounded-xl border border-[#1d263a] bg-[#0a0e19] font-mono text-xs font-bold text-[#b4c3d8] transition hover:border-[#f43f5e] hover:text-white cursor-pointer active:scale-95"
                  >
                    <IconBrandSteam size={18} className="text-[#f43f5e]" />
                    <span>STEAM ID</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Right Column: Shield Protocol Card */}
            <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-[#1d263c] bg-[#090d18] p-5 sm:p-6">
              <div>
                {/* Card Header */}
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#00ff66]/30 bg-[#00ff66]/10 text-[#00ff66]">
                    <Shield size={22} className="stroke-[2.2]" />
                  </div>
                  <div>
                    <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#00ff66]">
                      SHIELD PROTOCOL ACTIVE
                    </p>
                    <h2 className="text-lg sm:text-xl font-bold text-white leading-snug">
                      Zero-Knowledge Profile Privacy
                    </h2>
                  </div>
                </div>

                <p className="mt-3.5 text-xs leading-relaxed text-[#7c8ea8]">
                  PIXEL CHAT is engineered like a sealed memory cartridge. Your
                  communication belongs solely to you and your selected party
                  members.
                </p>

                {/* 3 Privacy Protocol Badges */}
                <div className="mt-4 space-y-2.5">
                  {/* 1. Ghost Identity */}
                  <div className="flex items-start gap-3 rounded-xl border border-[#182136] bg-[#0d1222] p-3 transition hover:border-[#00ff66]/40">
                    <div className="mt-0.5 text-[#00ff66]">
                      <GhostIcon size={18} />
                    </div>
                    <div>
                      <h3 className="font-mono text-xs font-bold tracking-wider text-[#00ff66]">
                        GHOST IDENTITY MODE
                      </h3>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-[#70819c]">
                        Your real identity, IP coordinates, and connection node
                        stay fully masked from lobby members.
                      </p>
                    </div>
                  </div>

                  {/* 2. Zero Stranger Inspection */}
                  <div className="flex items-start gap-3 rounded-xl border border-[#182136] bg-[#0d1222] p-3 transition hover:border-[#facc15]/40">
                    <div className="mt-0.5 text-[#facc15]">
                      <Lock size={18} />
                    </div>
                    <div>
                      <h3 className="font-mono text-xs font-bold tracking-wider text-[#facc15]">
                        ZERO STRANGER INSPECTION
                      </h3>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-[#70819c]">
                        Outsiders cannot view your stash, linked credentials, or
                        past campaign logs without a verified 2-Way Party
                        Invite.
                      </p>
                    </div>
                  </div>

                  {/* 3. E2E Squad Encrypted */}
                  <div className="flex items-start gap-3 rounded-xl border border-[#182136] bg-[#0d1222] p-3 transition hover:border-[#f43f5e]/40">
                    <div className="mt-0.5 text-[#f43f5e]">
                      <ShieldAlert size={18} />
                    </div>
                    <div>
                      <h3 className="font-mono text-xs font-bold tracking-wider text-[#f43f5e]">
                        E2E SQUAD ENCRYPTED
                      </h3>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-[#70819c]">
                        All direct messages, squad pings, and cartridge
                        transfers are locked with client-side cryptographic
                        keys.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Card Bottom Status */}
              <div className="mt-5 flex items-center justify-between border-t border-[#182136] pt-3.5 font-mono text-xs font-bold">
                <div className="flex items-center gap-2 text-white">
                  <span className="h-2 w-2 rounded-full bg-[#00ff66] shadow-[0_0_8px_#00ff66] animate-arcade-blink" />
                  <span className="text-[11px] tracking-wider">
                    DEFENSE LEVEL: MAX
                  </span>
                </div>
                <span className="text-[11px] text-[#00ff66] tracking-wider animate-pulse">
                  SYS OK
                </span>
              </div>
            </div>
          </div>

          {/* Bottom Footer Bar */}
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-[#1b2337] pt-5 font-mono text-xs">
            <div className="text-[#7487a3]">
              <span>Not registered yet? </span>
              <button
                type="button"
                onClick={() => switchMode("signup")}
                className="font-bold text-[#00ff66] hover:underline cursor-pointer"
              >
                CREATE A FREE HERO ACCOUNT →
              </button>
            </div>

            <div className="text-[11px] font-bold text-[#64748b] tracking-wider">
              SAFE_BOOT // CHECKSUM: PASS
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODE 2: SIGNUP TERMINAL (SCREENSHOT 2) */}
      {/* ========================================================================= */}
      {mode === "signup" && (
        <div className="relative w-full max-w-[780px] rounded-[24px] sm:rounded-[28px] border border-[#1a2133] bg-[#0d111d]/95 shadow-[0_20px_80px_rgba(0,0,0,0.85)] p-5 sm:p-7 lg:p-8 backdrop-blur-md animate-terminal-switch">
          {/* Retro Arcade Window Top Bar */}
          <div className="flex items-center justify-between border-b border-[#182136] pb-4 text-xs font-mono">
            {/* 3 Arcade Dots */}
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#ef4444]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#f59e0b]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#22c55e]" />
            </div>

            {/* Cabinet Identifier */}
            <div className="text-[10px] sm:text-[11px] font-bold tracking-[0.2em] text-[#486358] uppercase">
              CABINET #842 // NET-LINK SECURE
            </div>

            {/* Encryption status */}
            <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] font-bold text-[#22c55e] tracking-wider">
              <Lock size={12} className="animate-arcade-blink" />
              <span>256-BIT ENCRYPTED</span>
            </div>
          </div>

          {/* Hero Header */}
          <div className="mt-5 flex flex-col items-center text-center">
            {/* Initiation Badge */}
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#00ff66]/30 bg-[#072416] px-3.5 py-1 font-mono text-[10px] font-bold tracking-widest text-[#00ff66] shadow-[0_0_12px_rgba(0,255,102,0.2)]">
              <Terminal size={12} />
              <span>NEW GAME+ INITIATION</span>
            </div>

            {/* Hero Title */}
            <h1 className="mt-3 text-2xl sm:text-3xl lg:text-[32px] font-black uppercase tracking-tight text-white">
              CREATE YOUR PLAYER 1 ACCOUNT
            </h1>

            {/* Hero Subtitle */}
            <p className="mt-2 max-w-lg text-xs leading-relaxed text-[#7c8ea8]">
              Claim your retro gamertag, configure your ironclad privacy
              perimeter, and jump straight into encrypted multiplayer lobbies.
            </p>

            {/* Mode Switcher Tabs */}
            <div className="mt-5 flex items-center justify-center gap-2 font-mono text-xs font-bold">
              <button
                type="button"
                onClick={() => switchMode("login")}
                className="rounded-lg border border-[#1d263b] bg-[#0a0e19] px-4 py-2 text-[#7e90aa] hover:text-[#00ff66] transition cursor-pointer active:scale-95"
              >
                [ 1P LOGIN ]
              </button>

              <button
                type="button"
                onClick={() => switchMode("signup")}
                className="flex items-center gap-1.5 rounded-lg bg-[#00ff66] px-4 py-2 text-black shadow-[0_0_15px_rgba(0,255,102,0.3)] transition hover:bg-[#20ff77] active:scale-95 cursor-pointer font-black"
              >
                <Sparkles size={13} className="fill-black" />
                <span>[ SIGN UP (NEW HERO) ]</span>
              </button>
            </div>
          </div>

          {/* Guild Links */}
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => toast.info("Discord OAuth sync initiated")}
              className="flex h-11 items-center justify-center gap-2 rounded-xl border border-[#26213b] bg-[#141224] font-mono text-xs font-bold text-[#d8b4fe] transition hover:border-[#a855f7] hover:bg-[#1a1730] cursor-pointer active:scale-95"
            >
              <Gamepad2 size={16} className="text-[#c084fc]" />
              <span>LINK DISCORD</span>
            </button>

            <button
              type="button"
              onClick={() => toast.info("Steam ID sync initiated")}
              className="flex h-11 items-center justify-center gap-2 rounded-xl border border-[#2f2b1d] bg-[#181611] font-mono text-xs font-bold text-[#fde047] transition hover:border-[#eab308] hover:bg-[#221f14] cursor-pointer active:scale-95"
            >
              <IconBrandSteam size={17} className="text-[#facc15]" />
              <span>LINK STEAM ID</span>
            </button>
          </div>

          {/* Divider */}
          <div className="my-5 flex items-center gap-4">
            <div className="h-px flex-1 bg-[#1a2235]" />
            <span className="font-mono text-[10px] font-bold tracking-[0.2em] text-[#4b5c77] uppercase">
              OR MANUAL SPAWN PROTOCOL
            </span>
            <div className="h-px flex-1 bg-[#1a2235]" />
          </div>

          {/* Form */}
          <form onSubmit={submitSignup} className="space-y-4">
            {/* 1. CHOOSE GAMERTAG */}
            <div>
              <div className="mb-2 flex items-center justify-between font-mono text-[11px] font-bold uppercase tracking-wider">
                <div className={`flex items-center gap-1.5 ${isGamerTagAvailable ? "text-[#00ff66]" : "text-[#f43f5e]"}`}>
                  <Gamepad2 size={14} className={isGamerTagAvailable ? "text-[#00ff66]" : "text-[#f43f5e]"} />
                  <span>CHOOSE GAMERTAG</span>
                </div>
                {isGamerTagAvailable ? (
                  <span className="flex items-center gap-1 rounded bg-[#072416] px-2 py-0.5 text-[10px] font-mono font-black text-[#00ff66] border border-[#00ff66]/30">
                    <Check size={11} className="stroke-3" />
                    <span>AVAILABLE ON SERVER</span>
                  </span>
                ) : (
                  <span className="flex items-center gap-1 rounded bg-[#281120] px-2 py-0.5 text-[10px] font-mono font-black text-[#f43f5e] border border-[#f43f5e]/30">
                    <X size={11} className="stroke-3" />
                    <span>GAMER TAG NOT AVAILABLE</span>
                  </span>
                )}
              </div>

              <div className="relative">
                <span className={`pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 font-mono text-sm font-bold ${isGamerTagAvailable ? "text-[#00ff66]" : "text-[#f43f5e]"} animate-arcade-blink`}>
                  &gt;
                </span>
                <input
                  type="text"
                  name="name"
                  value={signupForm.name}
                  onChange={handleSignupInput}
                  placeholder="PixelKnight_99"
                  className={`h-12 w-full rounded-xl border ${
                    !isGamerTagAvailable
                      ? "border-[#f43f5e] focus:border-[#f43f5e]"
                      : "border-[#1f283e] focus:border-[#00ff66]"
                  } bg-[#090d18] pl-8 pr-4 font-mono text-sm text-white placeholder-[#3e4d68] outline-none transition focus:shadow-[0_0_15px_rgba(0,255,102,0.15)]`}
                />
              </div>
              <p className="mt-1.5 text-[11px] text-[#6b7c96]">
                This handle is how fellow party members identify you in arcade
                arenas.
              </p>
              {signupErrors.name && (
                <p className="mt-1 font-mono text-xs text-red-400">
                  ⚠ {signupErrors.name}
                </p>
              )}
            </div>

            {/* 2. PLAYER EMAIL */}
            <div>
              <div className="mb-2 flex items-center justify-between font-mono text-[11px] font-bold uppercase tracking-wider">
                <div className="flex items-center gap-1.5 text-[#d8b4fe]">
                  <span>✉</span>
                  <span>PLAYER EMAIL</span>
                </div>
                <span className="flex items-center gap-1 rounded bg-[#281120] px-2 py-0.5 text-[10px] font-mono font-black text-[#f43f5e] border border-[#f43f5e]/30">
                  <Shield size={10} />
                  <span>NEVER SHARED PUBLICLY</span>
                </span>
              </div>

              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 font-mono text-sm font-bold text-[#d8b4fe]">
                  &gt;
                </span>
                <input
                  type="email"
                  name="email"
                  value={signupForm.email}
                  onChange={handleSignupInput}
                  placeholder="hero@pixelchat.realm"
                  className="h-12 w-full rounded-xl border border-[#1f283e] bg-[#090d18] pl-8 pr-4 font-mono text-sm text-white placeholder-[#3e4d68] outline-none transition focus:border-[#00ff66] focus:shadow-[0_0_15px_rgba(0,255,102,0.15)]"
                />
              </div>
              <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-[#6b7c96]">
                <Shield size={12} className="text-[#6b7c96]" />
                <span>
                  Strictly reserved for 2FA passkey verification and emergency
                  account restoration.
                </span>
              </p>
              {signupErrors.email && (
                <p className="mt-1 font-mono text-xs text-red-400">
                  ⚠ {signupErrors.email}
                </p>
              )}
            </div>

            {/* 3. PASSCODES ROW */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* CREATE PASSCODE */}
              <div>
                <div className="mb-2 flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#facc15]">
                  <KeyRound size={13} />
                  <span>CREATE PASSCODE</span>
                </div>

                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 font-mono text-sm font-bold text-[#facc15]">
                    &gt;
                  </span>
                  <input
                    type={showSignupPassword ? "text" : "password"}
                    name="password"
                    value={signupForm.password}
                    onChange={handleSignupInput}
                    placeholder="••••••••••••••••"
                    className="h-12 w-full rounded-xl border border-[#1f283e] bg-[#090d18] pl-8 pr-11 font-mono text-sm tracking-wider text-white placeholder-[#3e4d68] outline-none transition focus:border-[#00ff66]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSignupPassword(!showSignupPassword)}
                    className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-[#5e718f] hover:text-white transition cursor-pointer"
                  >
                    {showSignupPassword ? (
                      <EyeOff size={16} />
                    ) : (
                      <Eye size={16} />
                    )}
                  </button>
                </div>
                {signupErrors.password && (
                  <p className="mt-1 font-mono text-xs text-red-400">
                    ⚠ {signupErrors.password}
                  </p>
                )}
              </div>

              {/* CONFIRM PASSCODE */}
              <div>
                <div className="mb-2 flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#facc15]">
                  <RotateCcw size={13} />
                  <span>CONFIRM PASSCODE</span>
                </div>

                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 font-mono text-sm font-bold text-[#facc15]">
                    &gt;
                  </span>
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmpassword"
                    value={signupForm.confirmpassword}
                    onChange={handleSignupInput}
                    placeholder="••••••••••••••••"
                    className="h-12 w-full rounded-xl border border-[#1f283e] bg-[#090d18] pl-8 pr-11 font-mono text-sm tracking-wider text-white placeholder-[#3e4d68] outline-none transition focus:border-[#00ff66]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-[#5e718f] hover:text-white transition cursor-pointer"
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={16} />
                    ) : (
                      <Eye size={16} />
                    )}
                  </button>
                </div>
                {signupErrors.confirmpassword && (
                  <p className="mt-1 font-mono text-xs text-red-400">
                    ⚠ {signupErrors.confirmpassword}
                  </p>
                )}
              </div>
            </div>

            {/* Defense Shield Health Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-xl border border-[#1a2339] bg-[#0a0e19] px-4 py-3 font-mono text-xs">
              <div className="flex items-center gap-2">
                <span className="font-bold tracking-wider text-[#8899b3]">
                  DEFENSE SHIELD:
                </span>
                <div className="flex items-center gap-1.5 text-[#f43f5e]">
                  <IconHeartFilled
                    size={14}
                    className="text-[#f43f5e] animate-arcade-heart-beat"
                  />
                  <IconHeartFilled
                    size={14}
                    className="text-[#f43f5e] animate-arcade-heart-beat [animation-delay:0.2s]"
                  />
                  <IconHeartFilled
                    size={14}
                    className="text-[#f43f5e] animate-arcade-heart-beat [animation-delay:0.4s]"
                  />
                </div>
              </div>

              <div className="self-start sm:self-auto rounded bg-[#072416] px-2.5 py-1 text-[10px] font-black tracking-wider text-[#00ff66] border border-[#00ff66]/30">
                LVL 3 // MAXIMUM RESISTANCE
              </div>
            </div>

            {/* Player Privacy Vault Box */}
            <div className="rounded-2xl border border-[#1c263c] bg-[#0a0e1a] p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#182136]">
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#00ff66]/30 bg-[#00ff66]/10 text-[#00ff66]">
                    <Shield size={18} className="stroke-[2.2]" />
                  </div>
                  <div>
                    <h3 className="font-mono text-xs sm:text-sm font-bold uppercase tracking-wider text-white">
                      PLAYER PRIVACY VAULT
                    </h3>
                    <p className="mt-0.5 text-[11px] text-[#71829e]">
                      Prevent unauthorized players and bots from scraping or
                      inspecting your profile.
                    </p>
                  </div>
                </div>

                <div className="shrink-0 rounded bg-[#00ff66] px-2 py-1 font-mono text-[9px] font-black uppercase text-black">
                  DEFAULT: ACTIVE
                </div>
              </div>

              {/* 3 Checkbox Toggles */}
              <div className="mt-3.5 space-y-2.5">
                {/* 1. Ghost Mode */}
                <div
                  onClick={() => setGhostMode(!ghostMode)}
                  className="flex items-start gap-3 rounded-xl border border-[#172138] bg-[#0d1222] p-3 cursor-pointer select-none transition hover:border-[#00ff66]/40"
                >
                  <div
                    className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition ${
                      ghostMode
                        ? "border-[#00ff66] bg-[#00ff66]/20 text-[#00ff66]"
                        : "border-[#2b3752] bg-[#090d18]"
                    }`}
                  >
                    {ghostMode && <Check size={12} className="stroke-[3]" />}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 font-mono text-xs font-bold text-white">
                      <span>GHOST MODE / INCOGNITO</span>
                      <span className="text-sm">🪪</span>
                    </div>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-[#6d7e99]">
                      Only accepted party companions can view your active online
                      badge and current game title.
                    </p>
                  </div>
                </div>

                {/* 2. Hide Profile Telemetry */}
                <div
                  onClick={() => setHideTelemetry(!hideTelemetry)}
                  className="flex items-start gap-3 rounded-xl border border-[#172138] bg-[#0d1222] p-3 cursor-pointer select-none transition hover:border-[#00ff66]/40"
                >
                  <div
                    className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition ${
                      hideTelemetry
                        ? "border-[#00ff66] bg-[#00ff66]/20 text-[#00ff66]"
                        : "border-[#2b3752] bg-[#090d18]"
                    }`}
                  >
                    {hideTelemetry && (
                      <Check size={12} className="stroke-[3]" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 font-mono text-xs font-bold text-white">
                      <span>HIDE PROFILE TELEMETRY &amp; STATS</span>
                      <span className="text-sm">📈</span>
                    </div>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-[#6d7e99]">
                      Lock chat logs, play hours, achievements, and equipment
                      loot from unverified strangers.
                    </p>
                  </div>
                </div>

                {/* 3. Anti-Stalker DM Firewall */}
                <div
                  onClick={() => setAntiStalker(!antiStalker)}
                  className="flex items-start gap-3 rounded-xl border border-[#172138] bg-[#0d1222] p-3 cursor-pointer select-none transition hover:border-[#00ff66]/40"
                >
                  <div
                    className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition ${
                      antiStalker
                        ? "border-[#00ff66] bg-[#00ff66]/20 text-[#00ff66]"
                        : "border-[#2b3752] bg-[#090d18]"
                    }`}
                  >
                    {antiStalker && <Check size={12} className="stroke-[3]" />}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 font-mono text-xs font-bold text-white">
                      <span>ANTI-STALKER DM FIREWALL</span>
                      <span className="text-sm">⛔</span>
                    </div>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-[#6d7e99]">
                      Require a mutual guild/friend invite before foreign users
                      can send direct messages.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Create Account CTA Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-4 flex h-13 sm:h-14 w-full items-center justify-center gap-2 rounded-xl bg-[#00ff66] py-3.5 font-mono text-sm font-black uppercase tracking-widest text-black shadow-[0_4px_25px_rgba(0,255,102,0.3)] transition hover:bg-[#20ff77] active:scale-[0.99] disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? (
                <span className="animate-pulse">SPAWNING PLAYER HERO...</span>
              ) : (
                <>
                  <Swords size={18} className="stroke-[2.5]" />
                  <span>PRESS START [ CREATE ACCOUNT ]</span>
                  <span className="text-base font-black">▶</span>
                </>
              )}
            </button>
          </form>

          {/* Footer Notice */}
          <div className="mt-5 text-center text-[11px] leading-relaxed text-[#64748b]">
            <p>
              By spawning your hero, you accept our{" "}
              <span className="font-bold text-white hover:underline cursor-pointer">
                Fair Play Rules
              </span>{" "}
              and{" "}
              <span className="font-bold text-white hover:underline cursor-pointer">
                Player Data Protection Charter
              </span>
              . All personal telemetry remains your property forever.
            </p>

            <div className="mt-3 pt-3 border-t border-[#182136] flex flex-col sm:flex-row items-center justify-between gap-2 text-[#7487a3] font-mono">
              <div>
                <span>Already have an account? </span>
                <button
                  type="button"
                  onClick={() => switchMode("login")}
                  className="font-bold text-[#00ff66] hover:underline cursor-pointer"
                >
                  ENTER TERMINAL LOGIN →
                </button>
              </div>

              <div className="text-[10px] text-[#4b5c77]">
                NET_NODE // ACTIVE
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
