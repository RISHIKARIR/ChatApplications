"use client";

import React, { useEffect, useState, useContext, useMemo } from "react";
import { ModalContext } from "../context/modalContext";
import { userAuthContext } from "../context/authContext";
import { Apifetch } from "../../lib/apifetch";
import { Users, Plus, Search } from "lucide-react";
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
            (member) => Number(member.id) !== Number(user?.id),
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
      <div className="flex h-full w-full items-center justify-center bg-background">
        <Spinner className="size-6 text-muted-foreground" />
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

      <div className="flex h-full bg-background text-foreground">
        {/* Mini icon rail */}
        <div className="hidden h-full w-14 shrink-0 flex-col items-center border-r border-border bg-card py-4 lg:flex">
          <div className="flex h-8 w-8 items-center justify-center bg-foreground font-mono text-xs font-bold text-background">
            P
          </div>

          <div className="mt-8 flex flex-col items-center gap-2">
            <div className="h-px w-4 bg-border" />
            <p className="rotate-180 font-mono text-[8px] font-medium uppercase tracking-[0.25em] text-muted-foreground [writing-mode:vertical-rl]">
              Messages
            </p>
          </div>
        </div>

        {/* Conversation list */}
        <div className="flex h-full min-w-0 flex-1 flex-col bg-background">
          <div className="border-b border-border px-4 pb-4 pt-4">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em]">
                Messages
              </h2>

              <div className="flex items-center gap-1">
                <button
                  onClick={OpenModal}
                  type="button"
                  title="New direct conversation"
                  className="flex h-7 w-7 items-center justify-center border border-border text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
                >
                  <Plus size={14} />
                </button>

                <button
                  onClick={() => setGroupModal(true)}
                  type="button"
                  title="Create group"
                  className="flex h-7 w-7 items-center justify-center border border-border text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
                >
                  <Users size={14} />
                </button>
              </div>
            </div>

            <div className="relative">
              <Search
                size={13}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              />
              <input
                placeholder="Search chats"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-9 w-full border border-border bg-transparent pl-9 pr-3 text-xs text-foreground outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-foreground"
              />
            </div>

            <div className="mt-3 flex items-center gap-1">
              <button
                onClick={filterBy}
                name="All"
                className={`px-2.5 py-1 font-mono text-[9px] font-medium uppercase tracking-[0.16em] transition-colors ${
                  filter === "All"
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                All
              </button>
              <button
                onClick={filterBy}
                name="Unread"
                className={`px-2.5 py-1 font-mono text-[9px] font-medium uppercase tracking-[0.16em] transition-colors ${
                  filter === "Unread"
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Unread
              </button>
              <button
                onClick={filterBy}
                name="Groups"
                className={`px-2.5 py-1 font-mono text-[9px] font-medium uppercase tracking-[0.16em] transition-colors ${
                  filter === "Groups"
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Groups
              </button>
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-2 py-4">
            <p className="mb-3 px-2 font-mono text-[9px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
              {filter === "All" ? "All messages" : `${filter} messages`}
            </p>

            <div className="space-y-0.5">
              {displayedConversations.length === 0 ? (
                <div className="px-2 py-10 text-center font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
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
                      className="group flex w-full items-center gap-3 border border-transparent px-2 py-2.5 text-left transition-colors hover:border-border hover:bg-accent/40"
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
                          className="h-9 w-9 shrink-0 object-cover grayscale"
                        />
                      ) : (
                        <div className="relative flex h-9 w-9 shrink-0 items-center justify-center border border-border bg-secondary font-mono text-[11px] font-semibold uppercase">
                          {chatName?.charAt(0) || "U"}
                          <span className="absolute -bottom-px -right-px h-2 w-2 border border-background bg-foreground" />
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-xs font-medium text-foreground">
                            {chatName}
                          </p>

                          {item.lastmessageDate && (
                            <span className="shrink-0 font-mono text-[8px] uppercase tracking-[0.1em] text-muted-foreground">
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

                        <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                          {subtitle}
                        </p>
                      </div>

                      {unreadCount > 0 && (
                        <div className="flex h-4 min-w-4 items-center justify-center bg-foreground px-1 font-mono text-[9px] font-semibold text-background">
                          {unreadCount}
                        </div>
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>

          <div className="border-t border-border bg-card px-3 py-3">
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
