"use client";

import React, { useEffect, useState, useContext, useMemo } from "react";
import { Users, Plus } from "lucide-react";
import { ModalContext } from "@/context/modalContext";
import { userAuthContext } from "@/context/authContext";
import { SocketContext } from "@/context/socketContext";
import { Apifetch } from "@/lib/apifetch";
import { Spinner } from "@/components/ui/spinner";
import { NavUser } from "@/components/user/NavUser";
import AddGroupModal from "@/components/group/AddGroupModal";
import { useSocketConversation } from "@/hooks/useConversation";
import { filterConversations } from "@/helpers/conversation.helpers";
import ConversationRail from "./ConversationRail";
import ConversationFilters from "./ConversationFilters";
import ConversationListItem from "./ConversationListItem";

function ConversationList({
  setSelectedConversation,
  setConversationUserData,
}) {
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
    return filterConversations(
      conversationData,
      filter,
      searchQuery,
      user?.id
    );
  }, [conversationData, filter, searchQuery, user?.id]);

  if (loading) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-background">
        <Spinner className="size-6 text-muted-foreground" />
      </div>
    );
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
        <ConversationRail />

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

            <ConversationFilters
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              filter={filter}
              setFilter={setFilter}
            />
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
                displayedConversations.map((item) => (
                  <ConversationListItem
                    key={item.id}
                    item={item}
                    userId={user?.id}
                    onSelect={() => {
                      setSelectedConversation(item.id);
                      setConversationUserData(item);
                    }}
                  />
                ))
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

export default ConversationList;
