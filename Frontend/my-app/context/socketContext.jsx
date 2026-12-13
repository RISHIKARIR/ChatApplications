"use client";

import {
  createContext,
  useContext,
  useRef,
  useCallback,
  useEffect,
  useState,
} from "react";
import { userAuthContext } from "./authContext";
import { io } from "socket.io-client";

export const SocketContext = createContext();

export function SocketProvider({ children }) {
  const { user } = useContext(userAuthContext);
  const socketRef = useRef(null);
  const [deliveredMessages, setDeliveredMessages] = useState(null);
  const [seenMessages, setSeenMessages] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [newConversation, setNewConversation] = useState(null);
  const [updatedGroup, setUpdatedGroup] = useState(null);

  const disconnectSocket = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
    }
  }, []);

  const connectSocket = useCallback(() => {
    if (!user?.id) return;
    if (socketRef.current?.connected) return;

    if (socketRef.current) {
      socketRef.current.disconnect();
    }

    const socket = io(process.env.NEXT_PUBLIC_BACKEND_URL, {
      withCredentials: true,
      query: {
        UserId: user.id,
      },
    });

    socketRef.current = socket;

    socket.on("delivered_messages", (data) => {
      setDeliveredMessages(data?.messageIds || []);
    });

    socket.on("onlineUsers", (data) => {
      setOnlineUsers(data?.currentOnlineMembers || []);
    });

    socket.on("user-online", (data) => {
      if (data?.userId) {
        setOnlineUsers((prev) => {
          const list = prev || [];
          return list.includes(data.userId) ? list : [...list, data.userId];
        });
      }
    });

    socket.on("user-offline", (data) => {
      if (data?.userId) {
        setOnlineUsers((prev) => {
          const list = prev || [];
          return list.filter((item) => item !== data.userId);
        });
      }
    });

    socket.on("seen_messages", (data) => {
      setSeenMessages(data);
    });

    socket.on("new_conversation", (data) => {
      setNewConversation(data?.newConversation || null);
    });

    socket.on("group_updated", (data) => {
      setUpdatedGroup(data?.data || null);
    });
  }, [user?.id]);

  useEffect(() => {
    if (user?.id) {
      connectSocket();
    } else {
      disconnectSocket();
    }

    return () => {
      disconnectSocket();
    };
  }, [user?.id, connectSocket, disconnectSocket]);

  return (
    <SocketContext.Provider
      value={{
        connectSocket,
        socketRef,
        newConversation,
        disconnectSocket,
        deliveredMessages,
        seenMessages,
        onlineUsers,
        updatedGroup,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
}
