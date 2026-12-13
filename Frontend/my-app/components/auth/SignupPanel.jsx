import React from "react";
import {
  Shield,
  Gamepad2,
  KeyRound,
  Eye,
  EyeOff,
  ArrowRight,
  Check,
  X,
  RotateCcw,
  Swords,
  Terminal,
} from "lucide-react";
import { IconBrandGoogle } from "@tabler/icons-react";
import {
  fieldLabel,
  fieldInput,
  primaryButton,
  secondaryButton,
  errorText,
} from "./auth.constants";
import SignupSecurityAside from "./SignupSecurityAside";

function SignupPanel({
  signupForm,
  signupErrors,
  showSignupPassword,
  setShowSignupPassword,
  showConfirmPassword,
  setShowConfirmPassword,
  isGamerTagAvailable,
  isSubmitting,
  submitSignup,
  handleSignupInput,
  handleGoogleLogin,
  ghostMode,
  setGhostMode,
  hideTelemetry,
  setHideTelemetry,
  antiStalker,
  setAntiStalker,
}) {
  return (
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
              Claim your gamertag, configure your privacy perimeter and join
              encrypted lobbies.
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
              This handle is how fellow party members identify you across the
              arena.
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
                <span className="font-mono text-[11px] leading-none">@</span>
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
              <label
                htmlFor="signup-password"
                className={`${fieldLabel} mb-2`}
              >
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
                  onClick={() => setShowSignupPassword(!showSignupPassword)}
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
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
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
                  Prevent unauthorized players and bots from inspecting your
                  profile.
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
                    Only accepted party companions can view your presence and
                    current game.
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
                    Require a mutual invite before foreign users can send direct
                    messages.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <button type="submit" disabled={isSubmitting} className={primaryButton}>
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

      <SignupSecurityAside />
    </>
  );
}

export default SignupPanel;
