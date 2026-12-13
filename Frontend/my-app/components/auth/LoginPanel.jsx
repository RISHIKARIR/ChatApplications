import React from "react";
import {
  Gamepad2,
  KeyRound,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Check,
  X,
} from "lucide-react";
import { IconBrandGoogle } from "@tabler/icons-react";
import { toast } from "sonner";
import {
  fieldLabel,
  fieldInput,
  primaryButton,
  secondaryButton,
  errorText,
} from "./auth.constants";
import LoginPrivacyAside from "./LoginPrivacyAside";

function LoginPanel({
  loginForm,
  loginErrors,
  showLoginPassword,
  setShowLoginPassword,
  autoLogout,
  setAutoLogout,
  isSubmitting,
  submitLogin,
  handleLoginInput,
  handleGoogleLogin,
}) {
  return (
    <>
      <section className="flex flex-col justify-center px-6 py-10 sm:px-10 lg:col-span-7 lg:px-12">
        <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
          Welcome back
        </p>
        <h1 className="mt-3 text-2xl font-medium tracking-tight sm:text-3xl">
          Access your workspace
        </h1>
        <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
          Sign in to continue your encrypted conversations. Your session stays
          sealed to this device.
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
                    "Passcode recovery signal dispatched to linked terminal."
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
                {showLoginPassword ? <EyeOff size={16} /> : <Eye size={16} />}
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
                Wipes session tokens automatically after 15m idle on shared or
                public machines.
              </p>
            </div>
          </div>

          <button type="submit" disabled={isSubmitting} className={primaryButton}>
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

      <LoginPrivacyAside />
    </>
  );
}

export default LoginPanel;
