import React from "react";
import { formatMessageTime, getMessageStatus } from "@/helpers/message.helpers";
import MessageMedia from "./MessageMedia";
import MessageActions from "./MessageActions";

function MessageBubble({
  item,
  isSender,
  user,
  conversationData,
  onImageClick,
  onEdit,
  onDelete,
}) {
  if (isSender) {
    return (
      <div className="flex max-w-[72%] items-start gap-3">
        <div className="order-2 mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center border border-border bg-secondary font-mono text-[10px] font-semibold uppercase">
          {user?.name?.charAt(0) || "U"}
        </div>

        <div className="order-1 flex flex-col items-end">
          <p className="mb-1.5 flex items-center gap-2 font-mono text-[9px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
            You
            <span className="text-muted-foreground/60">
              {formatMessageTime(item.createdAt)}
            </span>
          </p>

          <div className="border border-foreground bg-foreground px-4 py-3 text-background">
            {item.isDeleted ? (
              <p className="text-xs italic opacity-60">Message Deleted</p>
            ) : (
              <div>
                <MessageMedia item={item} isSender onOpen={onImageClick} />

                <div className="flex items-center justify-between gap-3">
                  {item.message && (
                    <p className="break-words text-xs leading-relaxed">
                      {item.message}
                    </p>
                  )}

                  <MessageActions
                    onEdit={() => onEdit(item)}
                    onDelete={() => onDelete(item)}
                  />
                </div>
              </div>
            )}

            <p className="mt-2 text-right font-mono text-[8px] uppercase tracking-[0.14em] opacity-50">
              <span>{getMessageStatus(item)}</span>
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex max-w-[72%] items-start gap-3">
      {conversationData?.Profile_img ? (
        <img
          src={conversationData.Profile_img}
          alt={conversationData?.chatName || "Avatar"}
          className="h-8 w-8 shrink-0 border border-border object-cover grayscale"
        />
      ) : (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center border border-border bg-secondary font-mono text-[10px] font-semibold uppercase">
          {conversationData?.chatName?.charAt(0) || "U"}
        </div>
      )}

      <div className="min-w-0">
        {conversationData?.isGroup && (
          <p className="mb-1.5 font-mono text-[9px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
            {item?.sender?.name || "Member"}
          </p>
        )}

        <div className="border border-border bg-card px-4 py-3 text-card-foreground">
          {item.isDeleted ? (
            <p className="text-xs italic text-muted-foreground">
              Message Deleted
            </p>
          ) : (
            <div>
              <MessageMedia item={item} onOpen={onImageClick} />

              {item.message && (
                <p className="break-words text-xs leading-relaxed">
                  {item.message}
                </p>
              )}

              <p className="mt-2 text-left font-mono text-[8px] uppercase tracking-[0.14em] text-muted-foreground">
                {formatMessageTime(item.createdAt)}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default MessageBubble;
