import React from "react";

function AuthHeader() {
  return (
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
  );
}

export default AuthHeader;
