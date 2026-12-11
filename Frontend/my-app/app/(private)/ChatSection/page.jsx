"use client";

import Conversations from "../../components/conversation";
import ChatArea from "../../components/chatArea/chatarea";
import { useEffect, useRef, useState } from "react";

const ChatSectionPage = () => {
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [conversationUserData, setConversationUserData] = useState(null);
  const [width, setWidth] = useState(360);
  const isDraggable = useRef(false);

  useEffect(() => {
    function allowdrag(e) {
      if (!isDraggable.current) return;
      // Clamp sidebar width between 260px and 600px
      const newWidth = Math.max(260, Math.min(e.clientX, 600));
      setWidth(newWidth);
    }

    function handleisDraggable() {
      isDraggable.current = false;
      document.body.style.userSelect = "";
    }

    window.addEventListener("mousemove", allowdrag);
    window.addEventListener("mouseup", handleisDraggable);

    return () => {
      window.removeEventListener("mouseup", handleisDraggable);
      window.removeEventListener("mousemove", allowdrag);
      document.body.style.userSelect = "";
    };
  }, []);

  return (
    <div className="h-screen w-full overflow-hidden bg-background text-foreground">
      <div className="flex h-full w-full overflow-hidden">
        <aside
          style={{ width }}
          className="h-full min-w-[260px] overflow-hidden border-r border-border bg-background"
        >
          <Conversations
            setSelectedConversation={setSelectedConversation}
            setConversationUserData={setConversationUserData}
          />
        </aside>

        <div
          role="separator"
          tabIndex={0}
          aria-orientation="vertical"
          className="w-px cursor-col-resize bg-border transition-colors hover:bg-foreground/40"
          onMouseDown={() => {
            isDraggable.current = true;
            document.body.style.userSelect = "none";
          }}
        />

        <main className="h-full min-w-0 flex-1 overflow-hidden bg-background">
          <ChatArea
            selectedConversation={selectedConversation}
            conversationUserData={conversationUserData}
          />
        </main>
      </div>
    </div>
  );
};

export default ChatSectionPage;
