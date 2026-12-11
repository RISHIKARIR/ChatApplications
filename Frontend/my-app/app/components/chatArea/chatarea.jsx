import React, {
  useEffect,
  useState,
  useContext,
  useRef,
  useMemo,
} from "react";
import { toast } from "sonner";
import { MessageSquare } from "lucide-react";
import { userAuthContext } from "../../context/authContext";
import { SocketContext } from "../../context/socketContext";

import ImageShowModal from "../modals/ImageShowModal";
import { loadchats } from "../../services/message.service";
import ChatInput from "./chatInput";
import Messages from "./messages";
import Header from "./header";
import { useMessage } from "../../../hooks/useMessage";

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

    const otherUser = conversationUserData.user_members?.find(
      (u) => u.id !== user?.id
    );

    setConversationData({
      id: conversationUserData.id,
      chatName: conversationUserData.isGroup
        ? conversationUserData.group_table?.Group_name
        : otherUser?.name,
      users: conversationUserData.user_members,
      isGroup: conversationUserData.isGroup,
      Profile_img: conversationUserData.isGroup
        ? conversationUserData.group_table?.Group_image
        : otherUser?.Profile_img,
      userDetails: conversationUserData.user_members?.find(
        (member) => member.id === user?.id
      ),
    });
  }, [conversationUserData, user?.id]);

  useMessage(setShowChats, setTypingUser, selectedConversation);

  useEffect(() => {

   

   
    const socket = socketRef.current;
    if (!socket) return;

    const handleNewMessage = (data) => {

      console.log("new message ayaaaa");

      if (!data?.data) return;
      const newMessage = {
        id: data.data.id,
        senderId: data.data.senderId,
        conversation_id: data.data.conversation_id,
        message: data.data.message,
        isDelivered: data.data.isDelivered,
        isSeen: data.data.isSeen,
        isSent: data.data.isSent,
        createdAt: data.data.createdAt,
        updatedAt: data.data.updatedAt,
        sender: data.data.sender,
        isDeleted: data.data.isDeleted,
        media: data.data.media || [],
      };

      setShowChats((prev) => {
        if (!prev) return { data: [newMessage] };
        return {
          ...prev,
          data: [...(prev.data || []), newMessage],
        };
      });
    };

    function handleditedmessage(data) {
      if (!data?.updatedMessage) return;
      setShowChats((prev) => {
        if (!prev?.data) return prev;
        return {
          ...prev,
          data: prev.data.map((item) =>
            item.id === data.updatedMessage.id ? data.updatedMessage : item
          ),
        };
      });
    }

    function handleDeletedMessage(data) {
      if (!data?.deletedMessage) return;
      setShowChats((prev) => {
        if (!prev?.data) return prev;
        return {
          ...prev,
          data: prev.data.map((item) =>
            item.id === data.deletedMessage.id ? data.deletedMessage : item
          ),
        };
      });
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
          typing[selectedConversation]
            .filter((Member) => Number(Member.userId) !== user?.id)
            .map((item) => item.name)
        );
      }
    }

    function hanldeStopTyping(data) {
      const stopUserId = Number(data?.userId);
      const conversationId = Number(data?.conversationId);
      const typing = data?.typingMembers || {};

      setTypingUser((prev) => {
        if (!prev) return null;
        if (prev.userId === stopUserId && prev.conversationId === conversationId) {
          return null;
        }
        return prev;
      });

      if (typing[selectedConversation]) {
        setTypingMembers(
          typing[selectedConversation]
            .filter((member) => Number(member.userId) !== user?.id)
            .map((member) => member.name)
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

    setShowChats((prev) => {
      if (!prev?.data) return prev;
      let updatedData = prev.data;

      if (deliveredMessages && deliveredMessages.length > 0) {
        updatedData = updatedData.map((item) => {
          return deliveredMessages.includes(item.id)
            ? { ...item, isDelivered: true }
            : item;
        });
      }

      if (seenMessages?.MessageIds && seenMessages.MessageIds.length > 0) {
        updatedData = updatedData.map((item) => {
          return seenMessages.MessageIds.includes(item.id)
            ? { ...item, isSeen: true }
            : item;
        });
      }

      return {
        ...prev,
        data: updatedData,
      };
    });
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

    setConversationData({
      id: conversationData.id,
      chatName: conversationData.isGroup
        ? updatedGroup.group_table?.Group_name
        : receiverUser?.name,
      users: updatedGroup.user_members,
      isGroup: updatedGroup.isGroup,
      Profile_img: updatedGroup.isGroup
        ? updatedGroup.group_table?.Group_image
        : receiverUser?.Profile_img,
    });
  }, [updatedGroup, conversationData?.id, receiverUser]);

  const handlePagination = async () => {
    if (!showChats?.data || !selectedConversation || !chatMessageRef.current) return;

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

          setShowChats((prev) => {
            return {
              ...prev,
              data: [...response.data, ...(prev?.data || [])],
            };
          });
        } catch (err) {
          console.error("Pagination error:", err);
        }
      }
    }
  };

  return (
    <div className="flex h-full bg-background text-foreground">
      <div className="flex h-full min-w-0 flex-1 flex-col bg-background">
        <Header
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
          {!selectedConversation && (
            <div className="flex h-full items-center justify-center">
              <div className="max-w-sm text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center border border-border bg-card text-muted-foreground">
                  <MessageSquare size={22} strokeWidth={1.5} />
                </div>

                <h2 className="mt-5 text-lg font-medium tracking-tight">
                  Select a conversation
                </h2>

                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  Choose any conversation from the sidebar to view messages
                  here.
                </p>
              </div>
            </div>
          )}

          {selectedConversation && (
            <Messages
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
