import React from "react";
import {
  formatConversationTime,
  getConversationDisplay,
} from "@/helpers/conversation.helpers";

function ConversationListItem({ item, userId, onSelect }) {
  const { chatName, profileImg, subtitle, unreadCount } = getConversationDisplay(
    item,
    userId
  );

  return (
    <button
      type="button"
      className="group flex w-full items-center gap-3 border border-transparent px-2 py-2.5 text-left transition-colors hover:border-border hover:bg-accent/40"
      onClick={onSelect}
    >
      {profileImg ? (
        <img
          src={profileImg}
          alt={chatName}
          className="h-9 w-9 shrink-0 object-cover grayscale"
        />
      ) : (
        <div className="relative flex h-9 w-9 shrink-0 items-center justify-center border border-border bg-secondary font-mono text-[11px] font-semibold uppercase">
          {chatName?.charAt(0) || "U"}
          <span className="absolute -bottom-px -right-px h-2 w-2 border border-background bg-foreground" />
        </div>
      )}

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-xs font-medium text-foreground">
            {chatName}
          </p>

          {item.lastmessageDate && (
            <span className="shrink-0 font-mono text-[8px] uppercase tracking-[0.1em] text-muted-foreground">
              {formatConversationTime(item.lastmessageDate)}
            </span>
          )}
        </div>

        <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
          {subtitle}
        </p>
      </div>

      {unreadCount > 0 && (
        <div className="flex h-4 min-w-4 items-center justify-center bg-foreground px-1 font-mono text-[9px] font-semibold text-background">
          {unreadCount}
        </div>
      )}
    </button>
  );
}

export default ConversationListItem;
