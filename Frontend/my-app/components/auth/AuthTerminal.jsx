"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Apifetch } from "@/lib/apifetch";
import { validateLoginForm, validateSignupForm } from "@/helpers/auth.helpers";
import AuthHeader from "./AuthHeader";
import AuthModeSwitch from "./AuthModeSwitch";
import LoginPanel from "./LoginPanel";
import SignupPanel from "./SignupPanel";
import AuthFooter from "./AuthFooter";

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
        newMode === "login"
          ? "/login"
          : newMode === "Room"
            ? "/room-Mode"
            : "/signup",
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
    const newErrors = validateLoginForm(loginForm);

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
    const newErrors = validateSignupForm(signupForm);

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
        <AuthHeader />

        <AuthModeSwitch mode={mode} switchMode={switchMode} />

        {/* Main panel */}
        <div className="mt-6 grid flex-1 grid-cols-1 border border-border lg:grid-cols-12">
          {mode === "login" && (
            <LoginPanel
              loginForm={loginForm}
              loginErrors={loginErrors}
              showLoginPassword={showLoginPassword}
              setShowLoginPassword={setShowLoginPassword}
              autoLogout={autoLogout}
              setAutoLogout={setAutoLogout}
              isSubmitting={isSubmitting}
              submitLogin={submitLogin}
              handleLoginInput={handleLoginInput}
              handleGoogleLogin={handleGoogleLogin}
            />
          )}

          {mode === "signup" && (
            <SignupPanel
              signupForm={signupForm}
              signupErrors={signupErrors}
              showSignupPassword={showSignupPassword}
              setShowSignupPassword={setShowSignupPassword}
              showConfirmPassword={showConfirmPassword}
              setShowConfirmPassword={setShowConfirmPassword}
              isGamerTagAvailable={isGamerTagAvailable}
              isSubmitting={isSubmitting}
              submitSignup={submitSignup}
              handleSignupInput={handleSignupInput}
              handleGoogleLogin={handleGoogleLogin}
              ghostMode={ghostMode}
              setGhostMode={setGhostMode}
              hideTelemetry={hideTelemetry}
              setHideTelemetry={setHideTelemetry}
              antiStalker={antiStalker}
              setAntiStalker={setAntiStalker}
            />
          )}
        </div>

        <AuthFooter mode={mode} switchMode={switchMode} />
      </div>
    </div>
  );
}
