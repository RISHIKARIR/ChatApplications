import { Apifetch } from "../../lib/apifetch";

const loadchats = async (selectedConversation, lastMessageId = null) => {
  if (!selectedConversation) return { data: [] };

  let url = `user/${selectedConversation}/messages`;

  if (lastMessageId) {
    url += `?lastMessageId=${lastMessageId}`;
  }

  try {
    const response = await Apifetch(url, {
      method: "GET",
    });

    if (!response.ok) {
      return { data: [] };
    }

    const data = await response.json();
    return data;
  } catch (err) {
    console.error("Failed to load chats:", err);
    return { data: [] };
  }
};

export { loadchats };