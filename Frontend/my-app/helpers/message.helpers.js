export function formatMessageTime(createdAt) {
  return createdAt
    ? new Date(createdAt).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";
}

export function getMessageStatus(item) {
  if (item.isSeen) return "seen";
  if (item.isDelivered) return "Delivered";
  return "Sent";
}
