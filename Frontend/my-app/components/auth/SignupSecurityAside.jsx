import React from "react";
import { Lock, ShieldAlert, Terminal } from "lucide-react";

function SignupSecurityAside() {
  return (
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
          Your account ships with a hardened default posture. You can relax any
          of these controls later from your profile.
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
  );
}

export default SignupSecurityAside;
