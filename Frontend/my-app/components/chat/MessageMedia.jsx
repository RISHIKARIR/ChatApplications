import React from "react";

function MessageMedia({ item, isSender, onOpen }) {
  const hasMedia = item.media && item.media.length > 0;

  if (!hasMedia) return null;

  if (item.media.length === 1) {
    return (
      <div className="mb-2 flex flex-wrap gap-2">
        <img
          src={item.media[0].url}
          alt="media"
          onClick={() => onOpen(item.media)}
          className={
            isSender
              ? "h-32 w-32 cursor-pointer border border-background/20 object-cover opacity-95 hover:opacity-100"
              : "h-32 w-32 cursor-pointer border border-border object-cover grayscale hover:grayscale-0"
          }
        />
      </div>
    );
  }

  return (
    <div className="mb-2 flex flex-wrap gap-2">
      <div onClick={() => onOpen(item.media)} className="flex cursor-pointer gap-2">
        <img
          src={item.media[0].url}
          className={
            isSender
              ? "h-20 w-20 border border-background/20 object-cover"
              : "h-20 w-20 border border-border object-cover grayscale"
          }
          alt="media preview"
        />
        <div
          className={
            isSender
              ? "flex h-20 w-20 items-center justify-center border border-background/20 font-mono text-[10px] font-medium uppercase tracking-[0.1em]"
              : "flex h-20 w-20 items-center justify-center border border-border bg-secondary font-mono text-[10px] font-medium uppercase tracking-[0.1em]"
          }
        >
          +{item.media.length - 1}
        </div>
      </div>
    </div>
  );
}

export default MessageMedia;
