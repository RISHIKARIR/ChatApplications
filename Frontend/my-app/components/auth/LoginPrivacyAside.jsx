import React from "react";
import {
  Shield,
  Lock,
  ShieldAlert,
} from "lucide-react";

function LoginPrivacyAside() {
  return (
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
          Pixel Chat is engineered like a sealed cartridge. Your communication
          belongs solely to you and your selected members.
        </p>

        <div className="mt-6 divide-y divide-border border-y border-border">
          <div className="flex gap-3 py-4">
            <Shield size={16} className="mt-0.5 shrink-0" />
            <div>
              <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em]">
                Ghost identity
              </h3>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                Real identity, IP coordinates and connection node stay fully
                masked from lobby members.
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
                Outsiders cannot view your stash, linked credentials or past
                logs without a verified invite.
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
                Direct messages, pings and transfers are locked with client-side
                cryptographic keys.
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
            <p className="mt-1 font-mono text-[10px] font-medium">12 ms</p>
          </div>
          <div className="px-3 py-2.5">
            <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-muted-foreground">
              Defense
            </p>
            <p className="mt-1 font-mono text-[10px] font-medium">Maximum</p>
          </div>
        </div>
      </div>
    </aside>
  );
}

export default LoginPrivacyAside;
