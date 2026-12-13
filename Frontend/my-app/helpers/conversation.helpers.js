export function filterConversations(
  conversationData,
  filter,
  searchQuery,
  userId
) {
  if (!conversationData) return [];

  return conversationData.filter((item) => {
    if (filter === "Groups" && !item.isGroup) {
      return false;
    }

    const otherUser = item.isGroup
      ? null
      : item.user_members?.find(
          (member) => Number(member.id) !== Number(userId)
        );

    const unreadCount = item.isGroup
      ? item.user_members?.find((m) => Number(m.id) === Number(userId))
          ?.conversation_members?.unread_count || 0
      : otherUser?.conversation_members?.unread_count || 0;

    if (filter === "Unread" && unreadCount <= 0) {
      return false;
    }

    if (!searchQuery.trim()) return true;

    const query = searchQuery.toLowerCase().trim();
    const chatTitle = item.isGroup
      ? item?.group_table?.Group_name || ""
      : otherUser?.name || "";

    return chatTitle.toLowerCase().includes(query);
  });
}

export function getConversationDisplay(item, userId) {
  let chatName = "";
  let profileImg = null;
  let subtitle = "";
  let unreadCount = 0;

  if (item.isGroup) {
    chatName = item?.group_table?.Group_name || "Group";
    profileImg = item?.group_table?.Group_image;
    subtitle = item?.lastmessage || "Group conversation";
    const currentMember = item?.user_members?.find(
      (value) => Number(value?.id) === Number(userId)
    );
    unreadCount = currentMember?.conversation_members?.unread_count || 0;
  } else {
    const otherUser = item?.user_members?.find(
      (value) => Number(value?.id) !== Number(userId)
    );
    chatName = otherUser?.name || "Direct Message";
    profileImg = otherUser?.Profile_img;
    subtitle = item?.lastmessage || otherUser?.email || "";
    unreadCount = otherUser?.conversation_members?.unread_count || 0;
  }

  return { chatName, profileImg, subtitle, unreadCount };
}

export function formatConversationTime(date) {
  return new Date(date).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}
