import React from "react";

function AuthFooter({ mode, switchMode }) {
  return (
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
  );
}

export default AuthFooter;
