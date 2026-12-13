import React, {
  useEffect,
  useState,
  useContext,
  useRef,
  useMemo,
} from "react";
import { toast } from "sonner";
import { userAuthContext } from "@/context/authContext";
import { SocketContext } from "@/context/socketContext";
import { loadchats } from "@/services/message.service";
import { useMessage } from "@/hooks/useMessage";
import {
  createIncomingMessage,
  appendIncomingMessage,
  replaceMessage,
  applyMessageReceipts,
  prependMessages,
  buildConversationData,
  buildUpdatedConversation,
  getTypingMemberNames,
  getNextTypingUser,
} from "@/helpers/chat.helpers";

import ImageShowModal from "./ImageShowModal";
import ChatInput from "./ChatInput";
import MessageList from "./MessageList";
import ChatHeader from "./ChatHeader";
import EmptyChatState from "./EmptyChatState";

function ChatArea({ selectedConversation, conversationUserData }) {
  const { user } = useContext(userAuthContext);
  const {
    connectSocket,
    socketRef,
    deliveredMessages,
    seenMessages,
    updatedGroup,
  } = useContext(SocketContext);

  useEffect(() => {
    if (user) {
      connectSocket();
    }
  }, [user, connectSocket]);

  const bottomRef = useRef(null);

  const [imageDetails, setImageDetails] = useState(null);
  const [typingMembers, setTypingMembers] = useState([]);
  const [typingUser, setTypingUser] = useState(null);
  const [showChats, setShowChats] = useState(null);
  const [message, setMessage] = useState("");
  const [openImage, setOpenImage] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const timeOutRef = useRef(null);
  const chatMessageRef = useRef(null);
  const [hasMore, setHasMore] = useState(true);

  const [conversationData, setConversationData] = useState(null);

  const receiverUser = useMemo(() => {
    return conversationData?.users?.find((u) => u.id !== user?.id);
  }, [conversationData, user?.id]);

  useEffect(() => {
    if (!conversationUserData) return;
    setConversationData(buildConversationData(conversationUserData, user?.id));
  }, [conversationUserData, user?.id]);

  useMessage(setShowChats, setTypingUser, selectedConversation);

  useEffect(() => {
    const socket = socketRef.current;
    if (!socket) return;

    const handleNewMessage = (data) => {
      console.log("new message ayaaaa");

      if (!data?.data) return;
      const newMessage = createIncomingMessage(data);

      setShowChats((prev) => appendIncomingMessage(prev, newMessage));
    };

    function handleditedmessage(data) {
      if (!data?.updatedMessage) return;
      setShowChats((prev) => replaceMessage(prev, data.updatedMessage));
    }

    function handleDeletedMessage(data) {
      if (!data?.deletedMessage) return;
      setShowChats((prev) => replaceMessage(prev, data.deletedMessage));
    }

    function handleusertyping(data) {
      const typingUserId = Number(data?.userId);
      const conversationId = Number(data?.conversationId);
      const typing = data?.typingMembers || {};

      if (user?.id && typingUserId !== user.id) {
        setTypingUser({
          userId: typingUserId,
          conversationId,
        });
      }

      if (typing[selectedConversation]) {
        setTypingMembers(
          getTypingMemberNames(typing[selectedConversation], user?.id)
        );
      }
    }

    function hanldeStopTyping(data) {
      const stopUserId = Number(data?.userId);
      const conversationId = Number(data?.conversationId);
      const typing = data?.typingMembers || {};

      setTypingUser((prev) =>
        getNextTypingUser(prev, stopUserId, conversationId)
      );

      if (typing[selectedConversation]) {
        setTypingMembers(
          getTypingMemberNames(typing[selectedConversation], user?.id)
        );
      } else {
        setTypingMembers([]);
      }
    }

    socket.on("new_message", handleNewMessage);
    socket.on("edited_message", handleditedmessage);
    socket.on("deleted_message", handleDeletedMessage);
    socket.on("typing", handleusertyping);
    socket.on("stop_typing", hanldeStopTyping);

    return () => {
      socket.off("new_message", handleNewMessage);
      socket.off("edited_message", handleditedmessage);
      socket.off("deleted_message", handleDeletedMessage);
      socket.off("typing", handleusertyping);
      socket.off("stop_typing", hanldeStopTyping);
    };
  }, [selectedConversation, user?.id, socketRef]);

  useEffect(() => {
    if (!selectedConversation) {
      setShowChats(null);
      return;
    }

    async function showChatsOfcurrentUser() {
      try {
        socketRef?.current?.emit("mark_seen", {
          conversationId: selectedConversation,
        });

        socketRef?.current?.emit("join_conversation", selectedConversation);

        const response = await loadchats(selectedConversation);
        if (response && response.data) {
          setShowChats(response);
          setHasMore(response.data.length > 0);
        }
      } catch (err) {
        toast.error(err?.message || "Failed to load chats");
      }
    }

    showChatsOfcurrentUser();

    return () => {
      socketRef?.current?.emit("leave_conversation", selectedConversation);
    };
  }, [selectedConversation, socketRef]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [selectedConversation, showChats?.data?.length]);

  useEffect(() => {
    if (!deliveredMessages && !seenMessages) return;

    setShowChats((prev) =>
      applyMessageReceipts(prev, deliveredMessages, seenMessages)
    );
  }, [deliveredMessages, seenMessages]);

  function handleTyping(e) {
    const value = e.target.value;
    setMessage(value);

    if (!socketRef.current) return;

    if (!isTyping) {
      setIsTyping(true);
      socketRef.current.emit("typing", {
        conversationId: selectedConversation,
        isGroup: conversationData?.isGroup,
        user: user,
      });
    }

    if (timeOutRef.current) {
      clearTimeout(timeOutRef.current);
    }

    timeOutRef.current = setTimeout(() => {
      socketRef.current?.emit("stop_typing", {
        conversationId: selectedConversation,
        user: user,
        isGroup: conversationData?.isGroup,
      });
      setIsTyping(false);
    }, 3000);
  }

  function handleImageModal(item) {
    setOpenImage(true);
    setImageDetails(item);
  }

  useEffect(() => {
    if (!updatedGroup || !conversationData) return;
    if (updatedGroup.id !== conversationData.id) return;

    setConversationData(
      buildUpdatedConversation(conversationData, updatedGroup, receiverUser)
    );
  }, [updatedGroup, conversationData?.id, receiverUser]);

  const handlePagination = async () => {
    if (!showChats?.data || !selectedConversation || !chatMessageRef.current)
      return;

    if (chatMessageRef.current.scrollTop === 0) {
      const lastMessageId = showChats.data[0]?.id;
      if (!lastMessageId) return;

      if (hasMore) {
        try {
          const response = await loadchats(selectedConversation, lastMessageId);

          if (!response?.data || response.data.length === 0) {
            setHasMore(false);
            return;
          }

          setShowChats((prev) => prependMessages(prev, response.data));
        } catch (err) {
          console.error("Pagination error:", err);
        }
      }
    }
  };

  return (
    <div className="flex h-full bg-background text-foreground">
      <div className="flex h-full min-w-0 flex-1 flex-col bg-background">
        <ChatHeader
          selectedConversation={selectedConversation}
          conversationData={conversationData}
          conversationUserData={conversationUserData}
          receiverUser={receiverUser}
          typingMembers={typingMembers}
          typingUser={typingUser}
        />
        <div
          ref={chatMessageRef}
          onScroll={handlePagination}
          className="min-h-0 flex-1 overflow-y-auto bg-background px-4 py-6 sm:px-8"
        >
          {!selectedConversation && <EmptyChatState />}

          {selectedConversation && (
            <MessageList
              showChats={showChats}
              bottomRef={bottomRef}
              user={user}
              handleImageModal={handleImageModal}
              conversationData={conversationData}
            />
          )}
        </div>

        {selectedConversation && (
          <div className="border-t border-border bg-background px-4 py-3 sm:px-6 sm:py-4">
            <ChatInput
              conversationData={conversationData}
              selectedConversation={selectedConversation}
              handleTyping={handleTyping}
              message={message}
              setMessage={setMessage}
              conversationUserData={conversationUserData}
            />
          </div>
        )}
      </div>

      <ImageShowModal
        setOpenImage={setOpenImage}
        openImage={openImage}
        imageDetails={imageDetails}
        setImageDetails={setImageDetails}
      />
    </div>
  );
}

export default ChatArea;
