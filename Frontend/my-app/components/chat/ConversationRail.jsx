import React from "react";

function ConversationRail() {
  return (
    <div className="hidden h-full w-14 shrink-0 flex-col items-center border-r border-border bg-card py-4 lg:flex">
      <div className="flex h-8 w-8 items-center justify-center bg-foreground font-mono text-xs font-bold text-background">
        P
      </div>

      <div className="mt-8 flex flex-col items-center gap-2">
        <div className="h-px w-4 bg-border" />
        <p className="rotate-180 font-mono text-[8px] font-medium uppercase tracking-[0.25em] text-muted-foreground [writing-mode:vertical-rl]">
          Messages
        </p>
      </div>
    </div>
  );
}

export default ConversationRail;
