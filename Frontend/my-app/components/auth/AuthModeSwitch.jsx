import React from "react";

function AuthModeSwitch({ mode, switchMode }) {
  return (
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
        <button
          type="button"
          onClick={() => switchMode("Room")}
          className={`h-8 px-4 font-mono text-[10px] font-medium uppercase tracking-[0.16em] transition-colors ${
            mode === "Room"
              ? "bg-foreground text-background"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Room Mode
        </button>
      </div>

      <span className="hidden font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground sm:block">
        {mode === "login"
          ? "Gateway / 01"
          : mode === "signup"
          ? "Gateway / 02"
          : "Gateway / 03"}
      </span>
    </div>
  );
}

export default AuthModeSwitch;
