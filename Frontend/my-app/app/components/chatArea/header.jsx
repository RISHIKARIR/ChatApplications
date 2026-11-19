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
    <div className="flex h-16 items-center justify-between border-b border-black/20 bg-[#182017]/95 px-6">
      <div className="flex items-center gap-3">
        <div className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-[#d8d0b8] text-sm font-black uppercase text-black ring-1 ring-white/10">
          {selectedConversation ? (
            conversationData?.Profile_img ? (
              <img
                src={conversationData.Profile_img}
                alt={conversationData?.chatName || "Avatar"}
                className="h-10 w-10 rounded-full object-cover text-xl font-bold text-zinc-500"
              />
            ) : (
              conversationData?.chatName?.charAt(0) || "C"
            )
          ) : (
            "C"
          )}

          {selectedConversation && isReceiverOnline && (
            <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-[#182017] bg-[#22c55e]" />
          )}
        </div>

        <div>
          <h3 className="text-sm font-bold leading-none text-white">
            {selectedConversation
              ? conversationData?.chatName || "Conversation"
              : "No Conversation Selected"}
          </h3>

          <p className="mt-1 text-[10px] font-medium text-zinc-400">
            {selectedConversation
              ? conversationData?.isGroup
                ? (typingMembers?.length || 0) > 1
                  ? `${typingMembers.length} members are typing`
                  : typingMembers?.length === 1
                  ? `${typingMembers[0]} is typing`
                  : `${conversationData?.users?.length || 0} members`
                : isTyping
                ? "typing..."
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
            className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-300 transition hover:bg-white/10 hover:text-white"
          >
            <EllipsisVertical size={17} />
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