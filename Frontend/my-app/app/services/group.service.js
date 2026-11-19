import { Apifetch } from "../../lib/apifetch";

const removeUser = async (data) => {
  const memberId = data.MemberId || data.memberId;
  const conversationId = data.conversationId;

  try {
    const response = await Apifetch(
      `user/${conversationId}/members/${memberId}`,
      {
        method: "PUT",
      }
    );

    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      return {
        success: false,
        message: result.message || "Failed to remove user",
      };
    }
    return result;
  } catch (err) {
    return {
      success: false,
      message: err?.message || "Failed to remove user",
    };
  }
};

const MakeAdmin = async (data) => {
  const memberId = data.memberId || data.MemberId;
  const conversationId = data.conversationId;

  try {
    const response = await Apifetch(
      `user/${conversationId}/makeAdmin/${memberId}`,
      {
        method: "PUT",
      }
    );

    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      return {
        success: false,
        message: result.message || "Failed to make user admin",
      };
    }
    return result;
  } catch (err) {
    return {
      success: false,
      message: err?.message || "Failed to make user admin",
    };
  }
};

export { removeUser, MakeAdmin };
