import React from "react";
import { MessageSquare } from "lucide-react";

function EmptyChatState() {
  return (
    <div className="flex h-full items-center justify-center">
      <div className="max-w-sm text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center border border-border bg-card text-muted-foreground">
          <MessageSquare size={22} strokeWidth={1.5} />
        </div>

        <h2 className="mt-5 text-lg font-medium tracking-tight">
          Select a conversation
        </h2>

        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Choose any conversation from the sidebar to view messages here.
        </p>
      </div>
    </div>
  );
}

export default EmptyChatState;
