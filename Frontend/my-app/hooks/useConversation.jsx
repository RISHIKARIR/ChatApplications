import { useEffect } from "react";

export const useSocketConversation = (
  socketRef,
  setConversationUserData,
  setFilteredData,
  userId
) => {
  useEffect(() => {
    const socket = socketRef?.current;
    if (!socket) return;

    const updateLastMessage = (data) => {
      const updateList = (prev) => {
        return prev?.map((item) => {
          if (item.id == data.conversationId) {
            return {
              ...item,
              lastmessage: data.lastmessage,
              lastmessageDate: data.lastmessageDate,
              user_members: item.user_members?.map((member) => {
                if (data.senderId == member.id && data.senderId != userId) {
                  const currentUnread =
                    member.conversation_members?.unread_count || 0;
                  return {
                    ...member,
                    conversation_members: {
                      ...member.conversation_members,
                      unread_count: currentUnread + 1,
                    },
                  };
                }
                return member;
              }),
            };
          }
          return item;
        });
      };

      setConversationUserData(updateList);
      setFilteredData(updateList);
    };

    const removeUnreadCount = (data) => {
      const { conversationId } = data;

      const clearUnread = (prev) => {
        return prev?.map((conversation) => {
          if (conversation.id == conversationId) {
            return {
              ...conversation,
              user_members: conversation.user_members?.map((item) => ({
                ...item,
                conversation_members: {
                  ...item.conversation_members,
                  unread_count: 0,
                },
              })),
            };
          }
          return conversation;
        });
      };

      setConversationUserData(clearUnread);
      setFilteredData(clearUnread);
    };

    socket.on("update_Conversation", updateLastMessage);
    socket.on("remove_unread_count", removeUnreadCount);

    return () => {
      socket.off("update_Conversation", updateLastMessage);
      socket.off("remove_unread_count", removeUnreadCount);
    };
  }, [socketRef?.current, userId, setConversationUserData, setFilteredData]);
};
