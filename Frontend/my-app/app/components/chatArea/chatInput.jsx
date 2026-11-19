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
        <div className="text-center text-sm font-semibold text-zinc-400">
          <p>
            You cannot message in this conversation as you are no longer a part
            of it.
          </p>
        </div>
      ) : (
        <div className="flex items-center gap-3">
          <div className="flex min-w-0 flex-1 items-center gap-3 rounded-md bg-[#e7e5d8] px-4 shadow-sm">
            <div className="flex items-center justify-center text-black/70 transition hover:text-black">
              <Dropdown
                open={<Paperclip size={17} />}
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
              placeholder="Type something here..."
              className="h-11 flex-1 bg-transparent text-[12px] font-semibold text-black outline-none placeholder:text-zinc-600"
            />

            <button
              type="button"
              className="flex items-center justify-center text-black/60 transition hover:text-black"
            >
              <Mic size={17} />
            </button>
          </div>

          <button
            onClick={handleSendMessage}
            type="button"
            disabled={message.trim() === "" && (files?.length ?? 0) === 0}
            className="flex h-11 w-11 items-center justify-center rounded-md bg-[#8a947f] text-white shadow-lg shadow-black/20 transition hover:bg-[#a6b19a] active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Send size={18} />
          </button>
        </div>
      )}
    </>
  );
}

export default ChatInput;