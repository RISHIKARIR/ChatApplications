import React, { useContext, useState } from "react";
import { uploadConfig } from "../../config/uploadconfig";
import Dropdown from "../../../components/dropdown";
import { Paperclip, Mic, Send } from "lucide-react";
import { SocketContext } from "../../context/socketContext";
import { toast } from "sonner";
import { Apifetch } from "../../../lib/apifetch";

function ChatInput({
  conversationData,
  selectedConversation,
  handleTyping,
  message,
  setMessage,
  conversationUserData,
}) {
  const [openfile, setOpenFile] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [files, setFiles] = useState([]);

  const { socketRef } = useContext(SocketContext);

  async function uploadFiles() {
    setOpenFile(true);

    if (files.length === 0) return [];
    try {
      setUploading(true);

      const formdata = new FormData();

      files.forEach((file) => {
        formdata.append("files", file);
      });

      const response = await Apifetch("user/media/uploadMedia", {
        method: "POST",
        body: formdata,
      });

      if (!response.ok) {
        console.error("Upload failed with status:", response.status);
        return [];
      }

      const data = await response.json();
      return data;
    } catch (err) {
      console.error("Upload error:", err);
      return [];
    } finally {
      setUploading(false);
    }
  }

  async function handleSendMessage() {
    if (message.trim() === "" && files.length === 0) return;

    if (!selectedConversation) {
      toast.error("Please select a conversation");
      return;
    }

    const socket = socketRef?.current;

    if (!socket?.connected) {
      toast.error("Socket not connected. Reconnecting...");
      return;
    }

    let mediaUrls = [];
    if (files.length > 0) {
      const uploadResult = await uploadFiles();
      mediaUrls = uploadResult?.urls || [];
    }

    setOpenFile(false);
    setFiles([]);

    const isGroup = Boolean(
      conversationUserData?.isGroup || conversationData?.isGroup
    );

    socket.emit(
      "send_message",
      {
        message: message.trim(),
        conversation_id: selectedConversation,
        isGroup,
        media: mediaUrls,
      },
      (res) => {
        if (res && !res.success) {
          toast.error(res.message || "Failed to send message");
        }
      }
    );

    if (setMessage) {
      setMessage("");
    }
  }

  return (
    <>
      {conversationData?.userDetails?.conversation_members?.is_left ? (
        <div className="py-2 text-center font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
          <p>
            You cannot message in this conversation as you are no longer a part
            of it.
          </p>
        </div>
      ) : (
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="flex min-w-0 flex-1 items-center gap-1 border border-border bg-transparent pl-1 transition-colors focus-within:border-foreground">
            <div className="flex items-center justify-center text-muted-foreground transition-colors hover:text-foreground">
              <Dropdown
                open={
                  <span className="flex h-9 w-9 items-center justify-center">
                    <Paperclip size={16} />
                  </span>
                }
                config={uploadConfig}
                selectedConversation={selectedConversation}
                setFiles={setFiles}
                uploading={uploading}
                openfile={openfile}
              />
            </div>

            <input
              onChange={handleTyping}
              value={message}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              placeholder="Type a message..."
              className="h-10 min-w-0 flex-1 bg-transparent text-xs text-foreground outline-none placeholder:text-muted-foreground/60"
            />

            <button
              type="button"
              className="flex h-9 w-9 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
            >
              <Mic size={16} />
            </button>
          </div>

          <button
            onClick={handleSendMessage}
            type="button"
            disabled={message.trim() === "" && (files?.length ?? 0) === 0}
            className="flex h-10 w-10 shrink-0 items-center justify-center bg-foreground text-background transition-colors hover:bg-foreground/90 active:scale-95 disabled:cursor-not-allowed disabled:opacity-30"
          >
            <Send size={16} />
          </button>
        </div>
      )}
    </>
  );
}

export default ChatInput;
