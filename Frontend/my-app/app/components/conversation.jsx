"use client";

import React, { useEffect, useState, useContext, useMemo } from "react";
import { ModalContext } from "../context/modalContext";
import { userAuthContext } from "../context/authContext";
import { Apifetch } from "../../lib/apifetch";
import { Users } from "lucide-react";
import AddGroupModal from "./AddGroupModal";
import { NavUser } from "../../components/ui/navbar";
import { SocketContext } from "../context/socketContext";
import { Spinner } from "@/components/ui/spinner";
import { useSocketConversation } from "../../hooks/useConversation";

function Conversation({ setSelectedConversation, setConversationUserData }) {
  const [conversationData, setConversationData] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [groupModal, setGroupModal] = useState(false);
  const [filter, setFilter] = useState("All");

  const { OpenModal } = useContext(ModalContext);
  const { user, loading } = useContext(userAuthContext);
  const { socketRef, newConversation, updatedGroup } = useContext(SocketContext);

  useSocketConversation(socketRef, setConversationData, () => {}, user?.id);

  useEffect(() => {
    if (loading) return;
    async function fetchdata() {
      try {
        const response = await Apifetch("user/conversations", {});
        if (!response.ok) return;
        const data = await response.json();
        const convos = data?.data?.conversations || [];
        setConversationData(convos);
      } catch (err) {
        console.error("Failed to fetch conversations:", err);
      }
    }

    fetchdata();
  }, [loading]);

  useEffect(() => {
    if (loading) return;
    if (!newConversation && !updatedGroup) return;

    if (newConversation) {
      setConversationData((prev) => {
        if (!prev) return [newConversation];
        const exists = prev.some((item) => item.id === newConversation.id);
        return exists ? prev : [newConversation, ...prev];
      });
    }

    if (updatedGroup) {
      setConversationData((prev) => {
        if (!prev) return [];
        return prev.map((item) => {
          if (item.id === updatedGroup.id) {
            return updatedGroup;
          }
          return item;
        });
      });
    }
  }, [loading, newConversation, updatedGroup]);

  const displayedConversations = useMemo(() => {
    if (!conversationData) return [];

    return conversationData.filter((item) => {
      // 1. Filter by category
      if (filter === "Groups" && !item.isGroup) {
        return false;
      }

      const otherUser = item.isGroup
        ? null
        : item.user_members?.find(
            (member) => Number(member.id) !== Number(user?.id)
          );

      const unreadCount = item.isGroup
        ? item.user_members?.find((m) => Number(m.id) === Number(user?.id))
            ?.conversation_members?.unread_count || 0
        : otherUser?.conversation_members?.unread_count || 0;

      if (filter === "Unread" && unreadCount <= 0) {
        return false;
      }

      // 2. Filter by search query
      if (!searchQuery.trim()) return true;

      const query = searchQuery.toLowerCase().trim();
      const chatTitle = item.isGroup
        ? item?.group_table?.Group_name || ""
        : otherUser?.name || "";

      return chatTitle.toLowerCase().includes(query);
    });
  }, [conversationData, filter, searchQuery, user?.id]);

  if (loading) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#1d241b]">
        <Spinner className="size-10 text-white" />
      </div>
    );
  }

  function filterBy(e) {
    const name = e.currentTarget.name;
    if (filter === name) return;
    setFilter(name);
  }

  return (
    <>
      {groupModal && (
        <AddGroupModal
          setGroupModal={setGroupModal}
          groupModal={groupModal}
          user={user}
          conversationData={conversationData || []}
        />
      )}

      <div className="flex h-full bg-[#1f261d] text-white">
        {/* Mini Icon Rail */}
        <div className="hidden h-full w-14.5 shrink-0 flex-col items-center bg-[#121811] py-4 lg:flex">
          <div className="mb-8 flex h-9 w-9 items-center justify-center rounded-md bg-white text-sm font-black text-black">
            C
          </div>

          <div className="mb-3 flex flex-col items-center gap-3">
            <p className="text-[8px] font-bold uppercase text-white">
              Messages
            </p>
          </div>
        </div>

        {/* Conversation List */}
        <div className="flex h-full min-w-0 flex-1 flex-col bg-[#1d241b]">
          <div className="px-4 pt-4">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-end gap-2">
                <h2 className="text-[15px] font-bold tracking-tight text-white">
                  Message
                </h2>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={OpenModal}
                  type="button"
                  title="New direct conversation"
                  className="flex h-7 w-7 items-center justify-center rounded-md text-base font-bold text-zinc-300 transition hover:cursor-pointer hover:bg-white/10 hover:text-white"
                >
                  +
                </button>

                <button
                  onClick={() => setGroupModal(true)}
                  type="button"
                  title="Create group"
                  className="flex h-7 w-7 items-center justify-center rounded-md text-white transition hover:cursor-pointer hover:bg-white/10"
                >
                  <Users size={14} />
                </button>
              </div>
            </div>

            <div className="relative">
              <input
                placeholder="Search Chat..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-8 w-full rounded-md border-none bg-white px-3 pr-8 text-[10px] font-semibold text-black outline-none placeholder:text-zinc-500"
              />

              <span className="absolute right-2 top-1/2 -translate-y-1/2 text-sm text-black">
                ⌕
              </span>
            </div>

            <div className="mt-4 flex items-center gap-2">
              <button
                onClick={filterBy}
                name="All"
                className={`${
                  filter === "All"
                    ? "rounded-md bg-white px-3 py-1.5 text-[9px] font-black uppercase text-black"
                    : "text-[9px] font-black uppercase text-zinc-400 hover:text-white"
                }`}
              >
                All
              </button>
              <button
                onClick={filterBy}
                name="Unread"
                className={`${
                  filter === "Unread"
                    ? "rounded-md bg-white px-3 py-1.5 text-[9px] font-black uppercase text-black"
                    : "text-[9px] font-black uppercase text-zinc-400 hover:text-white"
                }`}
              >
                Unread
              </button>
              <button
                onClick={filterBy}
                name="Groups"
                className={`${
                  filter === "Groups"
                    ? "rounded-md bg-white px-3 py-1.5 text-[9px] font-black uppercase text-black"
                    : "text-[9px] font-black uppercase text-zinc-400 hover:text-white"
                }`}
              >
                Groups
              </button>
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5">
            <div className="mb-3">
              <p className="text-[10px] font-bold uppercase tracking-wide text-zinc-300">
                {filter === "All" ? "All Messages" : `${filter} Messages`}
              </p>
            </div>

            <div className="space-y-1">
              {displayedConversations.length === 0 ? (
                <div className="py-8 text-center text-xs text-zinc-500">
                  No conversations found
                </div>
              ) : (
                displayedConversations.map((item) => {
                  let chatName = "";
                  let profileImg = null;
                  let subtitle = "";
                  let unreadCount = 0;

                  if (item.isGroup) {
                    chatName = item?.group_table?.Group_name || "Group";
                    profileImg = item?.group_table?.Group_image;
                    subtitle = item?.lastmessage || "Group conversation";
                    const currentMember = item?.user_members?.find(
                      (value) => Number(value?.id) === Number(user?.id)
                    );
                    unreadCount =
                      currentMember?.conversation_members?.unread_count || 0;
                  } else {
                    const otherUser = item?.user_members?.find(
                      (value) => Number(value?.id) !== Number(user?.id)
                    );
                    chatName = otherUser?.name || "Direct Message";
                    profileImg = otherUser?.Profile_img;
                    subtitle = item?.lastmessage || otherUser?.email || "";
                    unreadCount =
                      otherUser?.conversation_members?.unread_count || 0;
                  }

                  return (
                    <button
                      type="button"
                      className="group flex w-full items-center gap-2 rounded-md px-1.5 py-2 text-left transition hover:bg-white/10 active:scale-[0.99]"
                      onClick={() => {
                        setSelectedConversation(item.id);
                        setConversationUserData(item);
                      }}
                      key={item.id}
                    >
                      {profileImg ? (
                        <img
                          src={profileImg}
                          alt={chatName}
                          className="h-10 w-10 shrink-0 rounded-full object-cover text-xl font-bold text-zinc-500"
                        />
                      ) : (
                        <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#d8d0b8] text-[11px] font-black uppercase text-black">
                          {chatName?.charAt(0) || "U"}
                          <span className="absolute bottom-[-1px] right-[-1px] h-2.5 w-2.5 rounded-full border-2 border-[#1d241b] bg-[#22c55e]" />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-[11px] font-bold text-white">
                            {chatName}
                          </p>

                          {item.lastmessageDate && (
                            <span className="text-[8px] font-semibold uppercase text-zinc-300">
                              {new Date(item.lastmessageDate).toLocaleTimeString(
                                "en-IN",
                                {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                }
                              )}
                            </span>
                          )}
                        </div>

                        <p className="mt-0.5 truncate text-[9px] font-medium text-zinc-400">
                          {subtitle}
                        </p>
                      </div>

                      {unreadCount > 0 && (
                        <div className="h-4 min-w-4 rounded-full bg-[#7c5cff] px-1 text-center text-[9px] font-bold leading-4 text-white">
                          {unreadCount}
                        </div>
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>

          <div className="border-t border-black/20 bg-[#1b2119] px-3 py-3">
            <div className="flex items-center gap-2">
              <div className="min-w-0 flex-1">
                <NavUser user={user} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Conversation;