import React, { useContext, useState } from "react";
import { SocketContext } from "../../context/socketContext";
import { EllipsisVertical } from "lucide-react";
import GroupDrawer from "../GroupDrawer";

function Header({
  selectedConversation,
  conversationData,
  conversationUserData,
  receiverUser,
  typingMembers,
  typingUser,
}) {
  const [openDrawer, setOpenDrawer] = useState(false);
  const { onlineUsers } = useContext(SocketContext);

  const isReceiverOnline = Boolean(
    receiverUser?.id && onlineUsers?.includes(Number(receiverUser.id))
  );

  const isTyping = Boolean(
    typingUser && Number(selectedConversation) === Number(typingUser.conversationId)
  );

  return (
    <div className="flex h-16 shrink-0 items-center justify-between border-b border-border bg-background px-4 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <div className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden border border-border bg-secondary font-mono text-[11px] font-semibold uppercase">
          {selectedConversation ? (
            conversationData?.Profile_img ? (
              <img
                src={conversationData.Profile_img}
                alt={conversationData?.chatName || "Avatar"}
                className="h-9 w-9 object-cover grayscale"
              />
            ) : (
              conversationData?.chatName?.charAt(0) || "C"
            )
          ) : (
            "C"
          )}

          {selectedConversation && isReceiverOnline && (
            <span className="absolute bottom-0 right-0 h-2 w-2 border border-background bg-foreground" />
          )}
        </div>

        <div className="min-w-0">
          <h3 className="truncate text-sm font-medium leading-none">
            {selectedConversation
              ? conversationData?.chatName || "Conversation"
              : "No conversation selected"}
          </h3>

          <p className="mt-1.5 truncate font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
            {selectedConversation
              ? conversationData?.isGroup
                ? (typingMembers?.length || 0) > 1
                  ? `${typingMembers.length} members are typing`
                  : typingMembers?.length === 1
                  ? `${typingMembers[0]} is typing`
                  : `${conversationData?.users?.length || 0} members`
                : isTyping
                ? "Typing..."
                : isReceiverOnline
                ? "Active now"
                : "Offline"
              : "Please select a conversation"}
          </p>
        </div>
      </div>

      {selectedConversation && conversationData?.isGroup && (
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => {
              setOpenDrawer(true);
            }}
            className="flex h-8 w-8 items-center justify-center border border-border text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
          >
            <EllipsisVertical size={15} />
          </button>

          <GroupDrawer
            open={openDrawer}
            setOpen={setOpenDrawer}
            data={conversationUserData}
          />
        </div>
      )}
    </div>
  );
}

export default Header;
