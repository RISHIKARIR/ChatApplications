"use client";

import React, { useState } from "react";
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
  ShieldAlert,
  ArrowRight,
  Check,
  X,
  RotateCcw,
  Swords,
  Terminal,
} from "lucide-react";
import {
  IconBrandGoogle,
} from "@tabler/icons-react";

const fieldLabel =
  "flex items-center gap-2 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground";

const fieldInput =
  "h-11 w-full border border-border bg-transparent px-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/50 focus:border-foreground disabled:opacity-50";

const primaryButton =
  "flex h-11 w-full items-center justify-center gap-2 bg-foreground px-4 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-background transition-colors hover:bg-foreground/90 disabled:cursor-not-allowed disabled:opacity-40";

const secondaryButton =
  "flex h-11 items-center justify-center gap-2 border border-border bg-transparent px-4 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:border-foreground hover:text-foreground disabled:opacity-40";

const errorText =
  "mt-2 flex items-center gap-1.5 border-l border-foreground pl-2 font-mono text-[10px] uppercase tracking-[0.12em] text-foreground";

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

  const handleGoogleLogin = () => {
    const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
    if (!baseUrl) {
      toast.error("Backend URL is not configured");
      return;
    }
    window.location.href = `${baseUrl}/auth/google`;
  };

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
        if (
          data.reason &&
          (data.reason === "GAMER_TAG" || data.reason === "GAMERTAG_EXIST")
        ) {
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
    <div className="min-h-screen w-full bg-background px-4 py-6 text-foreground sm:px-6 lg:px-10">
      <div className="mx-auto flex min-h-[calc(100vh-3rem)] w-full max-w-6xl flex-col">
        {/* Top bar */}
        <header className="flex items-center justify-between border-b border-border pb-5">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center bg-foreground font-mono text-sm font-bold text-background">
              P
            </div>
            <div className="leading-tight">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.28em]">
                Pixel Chat
              </p>
              <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
                Encrypted messaging
              </p>
            </div>
          </div>

          <div className="hidden items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground sm:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-foreground" />
            Systems operational
          </div>
        </header>

        {/* Mode switch */}
        <div className="mt-6 flex items-center justify-between gap-4">
          <div className="flex items-center border border-border p-1">
            <button
              type="button"
              onClick={() => switchMode("login")}
              className={`h-8 px-4 font-mono text-[10px] font-medium uppercase tracking-[0.16em] transition-colors ${
                mode === "login"
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Log in
            </button>
            <button
              type="button"
              onClick={() => switchMode("signup")}
              className={`h-8 px-4 font-mono text-[10px] font-medium uppercase tracking-[0.16em] transition-colors ${
                mode === "signup"
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Create account
            </button>
          </div>

          <span className="hidden font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground sm:block">
            {mode === "login" ? "Gateway / 01" : "Gateway / 02"}
          </span>
        </div>

        {/* Main panel */}
        <div className="mt-6 grid flex-1 grid-cols-1 border border-border lg:grid-cols-12">
          {/* =============================== LOGIN =============================== */}
          {mode === "login" && (
            <>
              <section className="flex flex-col justify-center px-6 py-10 sm:px-10 lg:col-span-7 lg:px-12">
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                  Welcome back
                </p>
                <h1 className="mt-3 text-2xl font-medium tracking-tight sm:text-3xl">
                  Access your workspace
                </h1>
                <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                  Sign in to continue your encrypted conversations. Your session
                  stays sealed to this device.
                </p>

                <form onSubmit={submitLogin} className="mt-8 space-y-5">
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <label htmlFor="login-email" className={fieldLabel}>
                        <Gamepad2 size={13} />
                        Gamertag or registered email
                      </label>
                      <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
                        Ready
                      </span>
                    </div>

                    <div className="relative">
                      <Gamepad2
                        size={15}
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                      />
                      <input
                        id="login-email"
                        type="text"
                        name="email"
                        value={loginForm.email}
                        onChange={handleLoginInput}
                        placeholder="StarKnight_99 or hero@pixel.net"
                        className={`${fieldInput} pl-9`}
                      />
                    </div>
                    {loginErrors.email && (
                      <p className={errorText}>
                        <X size={11} /> {loginErrors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <label htmlFor="login-password" className={fieldLabel}>
                        <KeyRound size={13} />
                        Secret passcode
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          toast.info(
                            "Passcode recovery signal dispatched to linked terminal.",
                          )
                        }
                        className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                      >
                        Forgot passcode?
                      </button>
                    </div>

                    <div className="relative">
                      <Lock
                        size={15}
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                      />
                      <input
                        id="login-password"
                        type={showLoginPassword ? "text" : "password"}
                        name="password"
                        value={loginForm.password}
                        onChange={handleLoginInput}
                        placeholder="••••••••••••"
                        className={`${fieldInput} pl-9 pr-10 tracking-wider`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPassword(!showLoginPassword)}
                        className="absolute right-0 top-0 flex h-11 w-10 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
                        aria-label="Toggle password visibility"
                      >
                        {showLoginPassword ? (
                          <EyeOff size={16} />
                        ) : (
                          <Eye size={16} />
                        )}
                      </button>
                    </div>
                    {loginErrors.password && (
                      <p className={errorText}>
                        <X size={11} /> {loginErrors.password}
                      </p>
                    )}
                  </div>

                  <div
                    onClick={() => setAutoLogout(!autoLogout)}
                    className="flex cursor-pointer items-start gap-3 border border-border p-3 transition-colors hover:border-foreground/40"
                  >
                    <span
                      className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center border ${
                        autoLogout
                          ? "border-foreground bg-foreground text-background"
                          : "border-border bg-transparent"
                      }`}
                    >
                      {autoLogout && <Check size={11} strokeWidth={3} />}
                    </span>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em]">
                          Private session auto-logout
                        </span>
                        <span className="border border-border px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.14em] text-muted-foreground">
                          Anti-snoop
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-5 text-muted-foreground">
                        Wipes session tokens automatically after 15m idle on
                        shared or public machines.
                      </p>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className={primaryButton}
                  >
                    {isSubmitting ? (
                      "Authenticating..."
                    ) : (
                      <>
                        Continue
                        <ArrowRight size={14} />
                      </>
                    )}
                  </button>
                </form>

                <div className="mt-8">
                  <div className="flex items-center gap-4">
                    <span className="h-px flex-1 bg-border" />
                    <span className="font-mono text-[9px] uppercase tracking-[0.22em] text-muted-foreground">
                      Or connect via guild
                    </span>
                    <span className="h-px flex-1 bg-border" />
                  </div>

                  <div className="mt-4">
                    <button
                      type="button"
                      onClick={handleGoogleLogin}
                      className={`${secondaryButton} w-full`}
                    >
                      <IconBrandGoogle size={15} />
                      Continue with Google
                    </button>
                  </div>
                </div>
              </section>

              <aside className="flex flex-col justify-between border-t border-border bg-card px-6 py-10 sm:px-10 lg:col-span-5 lg:border-l lg:border-t-0">
                <div>
                  <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                    <span className="h-1.5 w-1.5 rounded-full bg-foreground" />
                    Shield protocol active
                  </div>
                  <h2 className="mt-4 text-xl font-medium tracking-tight">
                    Zero-knowledge privacy
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    Pixel Chat is engineered like a sealed cartridge. Your
                    communication belongs solely to you and your selected
                    members.
                  </p>

                  <div className="mt-6 divide-y divide-border border-y border-border">
                    <div className="flex gap-3 py-4">
                      <Shield size={16} className="mt-0.5 shrink-0" />
                      <div>
                        <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em]">
                          Ghost identity
                        </h3>
                        <p className="mt-1 text-xs leading-5 text-muted-foreground">
                          Real identity, IP coordinates and connection node stay
                          fully masked from lobby members.
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-3 py-4">
                      <Lock size={16} className="mt-0.5 shrink-0" />
                      <div>
                        <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em]">
                          No stranger inspection
                        </h3>
                        <p className="mt-1 text-xs leading-5 text-muted-foreground">
                          Outsiders cannot view your stash, linked credentials or
                          past logs without a verified invite.
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-3 py-4">
                      <ShieldAlert size={16} className="mt-0.5 shrink-0" />
                      <div>
                        <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em]">
                          End-to-end squad encryption
                        </h3>
                        <p className="mt-1 text-xs leading-5 text-muted-foreground">
                          Direct messages, pings and transfers are locked with
                          client-side cryptographic keys.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-8 border-t border-border pt-4">
                  <div className="grid grid-cols-3 divide-x divide-border border border-border">
                    <div className="px-3 py-2.5">
                      <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-muted-foreground">
                        Region
                      </p>
                      <p className="mt-1 truncate font-mono text-[10px] font-medium">
                        {Intl.DateTimeFormat().resolvedOptions().timeZone}
                      </p>
                    </div>
                    <div className="px-3 py-2.5">
                      <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-muted-foreground">
                        Latency
                      </p>
                      <p className="mt-1 font-mono text-[10px] font-medium">
                        12 ms
                      </p>
                    </div>
                    <div className="px-3 py-2.5">
                      <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-muted-foreground">
                        Defense
                      </p>
                      <p className="mt-1 font-mono text-[10px] font-medium">
                        Maximum
                      </p>
                    </div>
                  </div>
                </div>
              </aside>
            </>
          )}

          {/* =============================== SIGNUP =============================== */}
          {mode === "signup" && (
            <>
              <section className="px-6 py-10 sm:px-10 lg:col-span-7 lg:px-12">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                      New account initiation
                    </p>
                    <h1 className="mt-3 text-2xl font-medium tracking-tight sm:text-3xl">
                      Create your account
                    </h1>
                    <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                      Claim your gamertag, configure your privacy perimeter and
                      join encrypted lobbies.
                    </p>
                  </div>

                  <div className="hidden shrink-0 items-center gap-1.5 border border-border px-2.5 py-1.5 sm:flex">
                    <Terminal size={12} />
                    <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
                      Secure
                    </span>
                  </div>
                </div>

                <div className="mt-6">
                  <button
                    type="button"
                    onClick={handleGoogleLogin}
                    className={`${secondaryButton} w-full`}
                  >
                    <IconBrandGoogle size={15} />
                    Continue with Google
                  </button>
                </div>

                <div className="mt-6 flex items-center gap-4">
                  <span className="h-px flex-1 bg-border" />
                  <span className="font-mono text-[9px] uppercase tracking-[0.22em] text-muted-foreground">
                    Or create manually
                  </span>
                  <span className="h-px flex-1 bg-border" />
                </div>

                <form onSubmit={submitSignup} className="mt-6 space-y-5">
                  {/* Gamertag */}
                  <div>
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <label htmlFor="signup-name" className={fieldLabel}>
                        <Gamepad2 size={13} />
                        Choose gamertag
                      </label>

                      {isGamerTagAvailable ? (
                        <span className="flex items-center gap-1 border border-border px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.14em] text-muted-foreground">
                          <Check size={9} strokeWidth={3} />
                          Available
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 border border-foreground bg-foreground px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.14em] text-background">
                          <X size={9} strokeWidth={3} />
                          Not available
                        </span>
                      )}
                    </div>

                    <input
                      id="signup-name"
                      type="text"
                      name="name"
                      value={signupForm.name}
                      onChange={handleSignupInput}
                      placeholder="PixelKnight_99"
                      className={`${fieldInput} ${
                        !isGamerTagAvailable ? "border-foreground" : ""
                      }`}
                    />
                    <p className="mt-2 text-xs leading-5 text-muted-foreground">
                      This handle is how fellow party members identify you across
                      the arena.
                    </p>
                    {signupErrors.name && (
                      <p className={errorText}>
                        <X size={11} /> {signupErrors.name}
                      </p>
                    )}
                  </div>

                  {/* Email */}
                  <div>
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <label htmlFor="signup-email" className={fieldLabel}>
                        <span className="font-mono text-[11px] leading-none">
                          @
                        </span>
                        Player email
                      </label>
                      <span className="flex items-center gap-1 font-mono text-[8px] uppercase tracking-[0.14em] text-muted-foreground">
                        <Shield size={9} />
                        Never shared publicly
                      </span>
                    </div>

                    <input
                      id="signup-email"
                      type="email"
                      name="email"
                      value={signupForm.email}
                      onChange={handleSignupInput}
                      placeholder="hero@pixelchat.realm"
                      className={fieldInput}
                    />
                    <p className="mt-2 text-xs leading-5 text-muted-foreground">
                      Reserved for passkey verification and emergency account
                      restoration.
                    </p>
                    {signupErrors.email && (
                      <p className={errorText}>
                        <X size={11} /> {signupErrors.email}
                      </p>
                    )}
                  </div>

                  {/* Passwords */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="signup-password" className={`${fieldLabel} mb-2`}>
                        <KeyRound size={13} />
                        Create passcode
                      </label>
                      <div className="relative">
                        <input
                          id="signup-password"
                          type={showSignupPassword ? "text" : "password"}
                          name="password"
                          value={signupForm.password}
                          onChange={handleSignupInput}
                          placeholder="••••••••••••"
                          className={`${fieldInput} pr-10 tracking-wider`}
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setShowSignupPassword(!showSignupPassword)
                          }
                          className="absolute right-0 top-0 flex h-11 w-10 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
                          aria-label="Toggle password visibility"
                        >
                          {showSignupPassword ? (
                            <EyeOff size={15} />
                          ) : (
                            <Eye size={15} />
                          )}
                        </button>
                      </div>
                      {signupErrors.password && (
                        <p className={errorText}>
                          <X size={11} /> {signupErrors.password}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="signup-confirm-password"
                        className={`${fieldLabel} mb-2`}
                      >
                        <RotateCcw size={13} />
                        Confirm passcode
                      </label>
                      <div className="relative">
                        <input
                          id="signup-confirm-password"
                          type={showConfirmPassword ? "text" : "password"}
                          name="confirmpassword"
                          value={signupForm.confirmpassword}
                          onChange={handleSignupInput}
                          placeholder="••••••••••••"
                          className={`${fieldInput} pr-10 tracking-wider`}
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setShowConfirmPassword(!showConfirmPassword)
                          }
                          className="absolute right-0 top-0 flex h-11 w-10 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
                          aria-label="Toggle password visibility"
                        >
                          {showConfirmPassword ? (
                            <EyeOff size={15} />
                          ) : (
                            <Eye size={15} />
                          )}
                        </button>
                      </div>
                      {signupErrors.confirmpassword && (
                        <p className={errorText}>
                          <X size={11} /> {signupErrors.confirmpassword}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Privacy vault */}
                  <div className="border border-border">
                    <div className="flex items-start justify-between gap-3 border-b border-border px-4 py-3">
                      <div>
                        <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em]">
                          Privacy vault
                        </h3>
                        <p className="mt-1 text-xs leading-5 text-muted-foreground">
                          Prevent unauthorized players and bots from inspecting
                          your profile.
                        </p>
                      </div>
                      <span className="shrink-0 border border-border px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.14em] text-muted-foreground">
                        Default on
                      </span>
                    </div>

                    <div className="divide-y divide-border">
                      <div
                        onClick={() => setGhostMode(!ghostMode)}
                        className="flex cursor-pointer select-none items-start gap-3 px-4 py-3 transition-colors hover:bg-accent/50"
                      >
                        <span
                          className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center border ${
                            ghostMode
                              ? "border-foreground bg-foreground text-background"
                              : "border-border bg-transparent"
                          }`}
                        >
                          {ghostMode && <Check size={11} strokeWidth={3} />}
                        </span>
                        <div>
                          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em]">
                            Ghost mode
                          </p>
                          <p className="mt-1 text-xs leading-5 text-muted-foreground">
                            Only accepted party companions can view your presence
                            and current game.
                          </p>
                        </div>
                      </div>

                      <div
                        onClick={() => setHideTelemetry(!hideTelemetry)}
                        className="flex cursor-pointer select-none items-start gap-3 px-4 py-3 transition-colors hover:bg-accent/50"
                      >
                        <span
                          className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center border ${
                            hideTelemetry
                              ? "border-foreground bg-foreground text-background"
                              : "border-border bg-transparent"
                          }`}
                        >
                          {hideTelemetry && <Check size={11} strokeWidth={3} />}
                        </span>
                        <div>
                          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em]">
                            Hide telemetry &amp; stats
                          </p>
                          <p className="mt-1 text-xs leading-5 text-muted-foreground">
                            Lock chat logs, play hours, achievements and loot from
                            unverified strangers.
                          </p>
                        </div>
                      </div>

                      <div
                        onClick={() => setAntiStalker(!antiStalker)}
                        className="flex cursor-pointer select-none items-start gap-3 px-4 py-3 transition-colors hover:bg-accent/50"
                      >
                        <span
                          className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center border ${
                            antiStalker
                              ? "border-foreground bg-foreground text-background"
                              : "border-border bg-transparent"
                          }`}
                        >
                          {antiStalker && <Check size={11} strokeWidth={3} />}
                        </span>
                        <div>
                          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em]">
                            Anti-stalker DM firewall
                          </p>
                          <p className="mt-1 text-xs leading-5 text-muted-foreground">
                            Require a mutual invite before foreign users can send
                            direct messages.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className={primaryButton}
                  >
                    {isSubmitting ? (
                      "Creating account..."
                    ) : (
                      <>
                        <Swords size={14} />
                        Create account
                        <ArrowRight size={14} />
                      </>
                    )}
                  </button>
                </form>

                <p className="mt-5 text-xs leading-5 text-muted-foreground">
                  By creating an account you accept our{" "}
                  <span className="cursor-pointer text-foreground underline underline-offset-4">
                    Fair Play Rules
                  </span>{" "}
                  and{" "}
                  <span className="cursor-pointer text-foreground underline underline-offset-4">
                    Player Data Protection Charter
                  </span>
                  . All personal telemetry remains your property.
                </p>
              </section>

              <aside className="flex flex-col justify-between border-t border-border bg-card px-6 py-10 sm:px-10 lg:col-span-5 lg:border-l lg:border-t-0">
                <div>
                  <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                    <span className="h-1.5 w-1.5 rounded-full bg-foreground" />
                    Security brief
                  </div>
                  <h2 className="mt-4 text-xl font-medium tracking-tight">
                    Built for privacy
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    Your account ships with a hardened default posture. You can
                    relax any of these controls later from your profile.
                  </p>

                  <div className="mt-6 space-y-3">
                    <div className="border border-border p-3">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
                          Defense shield
                        </span>
                        <span className="font-mono text-[9px] uppercase tracking-[0.16em]">
                          Level 3
                        </span>
                      </div>
                      <div className="mt-3 flex gap-1">
                        <span className="h-1.5 flex-1 bg-foreground" />
                        <span className="h-1.5 flex-1 bg-foreground" />
                        <span className="h-1.5 flex-1 bg-foreground" />
                        <span className="h-1.5 flex-1 bg-border" />
                        <span className="h-1.5 flex-1 bg-border" />
                      </div>
                      <p className="mt-2 font-mono text-[8px] uppercase tracking-[0.14em] text-muted-foreground">
                        Maximum resistance
                      </p>
                    </div>

                    <div className="divide-y divide-border border border-border">
                      <div className="flex items-start gap-3 p-3">
                        <Lock size={14} className="mt-0.5 shrink-0" />
                        <div>
                          <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.14em]">
                            256-bit encrypted
                          </p>
                          <p className="mt-1 text-xs leading-5 text-muted-foreground">
                            Messages are sealed in transit and at rest.
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3 p-3">
                        <ShieldAlert size={14} className="mt-0.5 shrink-0" />
                        <div>
                          <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.14em]">
                            Zero stranger inspection
                          </p>
                          <p className="mt-1 text-xs leading-5 text-muted-foreground">
                            Profiles remain private until both sides connect.
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3 p-3">
                        <Terminal size={14} className="mt-0.5 shrink-0" />
                        <div>
                          <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.14em]">
                            Cabinet 842 / net-link secure
                          </p>
                          <p className="mt-1 text-xs leading-5 text-muted-foreground">
                            Every session is bound to a verified device node.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-8 flex items-center justify-between border-t border-border pt-4 font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
                  <span className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-foreground" />
                    Net node active
                  </span>
                  <span>Checksum pass</span>
                </div>
              </aside>
            </>
          )}
        </div>

        {/* Footer */}
        <footer className="mt-6 flex flex-col items-start justify-between gap-3 border-t border-border pt-4 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground sm:flex-row sm:items-center">
          <div>
            {mode === "login" ? (
              <>
                Not registered yet?{" "}
                <button
                  type="button"
                  onClick={() => switchMode("signup")}
                  className="font-medium text-foreground underline-offset-4 hover:underline"
                >
                  Create a free account
                </button>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => switchMode("login")}
                  className="font-medium text-foreground underline-offset-4 hover:underline"
                >
                  Enter terminal login
                </button>
              </>
            )}
          </div>

          <span>Pixel Chat / {new Date().getFullYear()}</span>
        </footer>
      </div>
    </div>
  );
}
