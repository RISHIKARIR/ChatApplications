export function createIncomingMessage(data) {
  return {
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
}

export function appendIncomingMessage(prev, newMessage) {
  if (!prev) return { data: [newMessage] };
  return {
    ...prev,
    data: [...(prev.data || []), newMessage],
  };
}

export function replaceMessage(prev, updatedMessage) {
  if (!prev?.data) return prev;
  return {
    ...prev,
    data: prev.data.map((item) =>
      item.id === updatedMessage.id ? updatedMessage : item
    ),
  };
}

export function applyMessageReceipts(prev, deliveredMessages, seenMessages) {
  if (!prev?.data) return prev;

  let updatedData = prev.data;

  if (deliveredMessages && deliveredMessages.length > 0) {
    updatedData = updatedData.map((item) =>
      deliveredMessages.includes(item.id)
        ? { ...item, isDelivered: true }
        : item
    );
  }

  if (seenMessages?.MessageIds && seenMessages.MessageIds.length > 0) {
    updatedData = updatedData.map((item) =>
      seenMessages.MessageIds.includes(item.id)
        ? { ...item, isSeen: true }
        : item
    );
  }

  return {
    ...prev,
    data: updatedData,
  };
}

export function prependMessages(prev, messages) {
  return {
    ...prev,
    data: [...messages, ...(prev?.data || [])],
  };
}

export function buildConversationData(conversationUserData, userId) {
  const otherUser = conversationUserData.user_members?.find(
    (u) => u.id !== userId
  );

  return {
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
      (member) => member.id === userId
    ),
  };
}

export function buildUpdatedConversation(
  conversationData,
  updatedGroup,
  receiverUser
) {
  return {
    id: conversationData.id,
    chatName: conversationData.isGroup
      ? updatedGroup.group_table?.Group_name
      : receiverUser?.name,
    users: updatedGroup.user_members,
    isGroup: updatedGroup.isGroup,
    Profile_img: updatedGroup.isGroup
      ? updatedGroup.group_table?.Group_image
      : receiverUser?.Profile_img,
  };
}

export function getTypingMemberNames(typingList, userId) {
  return typingList
    .filter((member) => Number(member.userId) !== userId)
    .map((item) => item.name);
}

export function getNextTypingUser(prev, stopUserId, conversationId) {
  if (!prev) return null;
  if (prev.userId === stopUserId && prev.conversationId === conversationId) {
    return null;
  }
  return prev;
}

export function isReceiverOnline(receiverUser, onlineUsers) {
  return Boolean(
    receiverUser?.id && onlineUsers?.includes(Number(receiverUser.id))
  );
}

export function isUserTyping(typingUser, selectedConversation) {
  return Boolean(
    typingUser &&
      Number(selectedConversation) === Number(typingUser.conversationId)
  );
}

export function getConversationStatus({
  selectedConversation,
  conversationData,
  typingMembers,
  isTyping,
  isReceiverOnline,
}) {
  if (!selectedConversation) return "Please select a conversation";

  if (conversationData?.isGroup) {
    if ((typingMembers?.length || 0) > 1) {
      return `${typingMembers.length} members are typing`;
    }
    if (typingMembers?.length === 1) {
      return `${typingMembers[0]} is typing`;
    }
    return `${conversationData?.users?.length || 0} members`;
  }

  if (isTyping) return "Typing...";
  if (isReceiverOnline) return "Active now";
  return "Offline";
}
