import React, { useContext, useState } from "react";
import { Trash2Icon } from "lucide-react";
import { SocketContext } from "@/context/socketContext";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { EditMessageDialog } from "./EditMessageDialog";
import MessageBubble from "./MessageBubble";

function MessageList({
  showChats,
  bottomRef,
  user,
  handleImageModal,
  conversationData,
}) {
  const [open, setOpen] = useState(false);
  const [editMessage, setEditmessage] = useState(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletedMessage, setDeletedMessage] = useState(null);

  const { socketRef } = useContext(SocketContext);

  function handleEditUserMessage(item) {
    setOpen(true);
    setEditmessage(item);
  }

  function handleDeleteUserMessage(item) {
    setDeleteOpen(true);
    setDeletedMessage(item);
  }

  async function deleteMessage() {
    const socket = socketRef.current;
    if (!socket || !deletedMessage) return;

    socket.emit("delete_message", {
      conversation_id: deletedMessage.conversation_id,
      deletedMessage,
    });
  }

  return (
    <div>
      <ul className="space-y-8">
        {showChats?.data?.map((item) => {
          const isSender = Number(user?.id) === Number(item.senderId);

          return (
            <li
              ref={bottomRef}
              key={item.id}
              className={`flex ${isSender ? "justify-end" : "justify-start"}`}
            >
              <MessageBubble
                item={item}
                isSender={isSender}
                user={user}
                conversationData={conversationData}
                onImageClick={handleImageModal}
                onEdit={handleEditUserMessage}
                onDelete={handleDeleteUserMessage}
              />
            </li>
          );
        })}

        <EditMessageDialog
          open={open}
          setOpen={setOpen}
          editMessage={editMessage}
          setEditmessage={setEditmessage}
        />

        <ConfirmDialog
          open={deleteOpen}
          setOpen={setDeleteOpen}
          deletedMessage={deletedMessage}
          onconfirm={deleteMessage}
          title={"Delete Message?"}
          message={
            "This will permanently delete this Message from this conversation for Everyone."
          }
          icon={<Trash2Icon />}
          confirmMessage={"Delete"}
        />
      </ul>
    </div>
  );
}

export default MessageList;
