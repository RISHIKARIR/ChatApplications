"use client";

import React, { useMemo, useRef, useState, useEffect } from "react";
import { X, Search, Users } from "lucide-react";
import { toast } from "sonner";
import { Apifetch } from "@/lib/apifetch";
import { Spinner } from "@/components/ui/spinner";
import {
  getUniqueDirectMessageMembers,
  filterMembersByName,
  toggleSelectedMember,
  buildCreateGroupFormData,
} from "@/helpers/group.helpers";
import { inputClass } from "./group.constants";
import GroupInfoSection from "./GroupInfoSection";
import SelectedMembersPanel from "./SelectedMembersPanel";
import SuggestedMembersPanel from "./SuggestedMembersPanel";

function AddGroupModal({
  setGroupModal,
  groupModal,
  user,
  conversationData,
}) {
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [searchMembers, setSearchMembers] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [creating, setCreating] = useState(false);
  const [groupDetails, setGroupDetails] = useState({
    title: "",
    description: "",
    group_image: null,
  });
  const [preview, setPreview] = useState(null);
  const uploadRef = useRef(null);

  const allMembers = useMemo(() => {
    return getUniqueDirectMessageMembers(conversationData, user?.id);
  }, [conversationData, user?.id]);

  useEffect(() => {
    setSearchMembers(filterMembersByName(allMembers, searchQuery));
  }, [allMembers, searchQuery]);

  function AddOrRemoveMembers(member) {
    setSelectedMembers((prev) => toggleSelectedMember(prev, member));
  }

  async function createGroup() {
    if (creating) return;
    if (
      groupDetails.title.trim() === "" ||
      groupDetails.description.trim() === ""
    ) {
      toast.error("Group title and description are required");
      return;
    }

    if (selectedMembers.length === 0) {
      toast.error("Please add at least one member to the group");
      return;
    }

    try {
      setCreating(true);
      const formData = buildCreateGroupFormData(
        groupDetails,
        selectedMembers
      );

      const response = await Apifetch("user/conversations/group", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        toast.error(data.message || "Failed to create group");
        return;
      }

      toast.success(data.message || "Group created successfully");
      setGroupModal(false);
    } catch (err) {
      toast.error(err?.message || "Something went wrong");
    } finally {
      setCreating(false);
    }
  }

  function handleInput(e) {
    const { name, value } = e.target;
    if (name === "Title") {
      setGroupDetails((prev) => ({ ...prev, title: value }));
    }
    if (name === "Description") {
      setGroupDetails((prev) => ({ ...prev, description: value }));
    }
  }

  function uploadImage(e) {
    const imageFile = e.target.files?.[0];
    if (!imageFile) return;

    const previewUrl = URL.createObjectURL(imageFile);
    setPreview(previewUrl);

    setGroupDetails((prev) => ({
      ...prev,
      group_image: imageFile,
    }));
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4 backdrop-blur-sm"
      onClick={() => {
        setGroupModal(false);
      }}
    >
      <div
        className="flex h-[760px] max-h-[90vh] w-full max-w-[540px] flex-col overflow-hidden border border-border bg-background text-foreground"
        onClick={(e) => {
          e.stopPropagation();
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
              New group
            </p>
            <h2 className="mt-1 text-base font-medium tracking-tight">
              Create a group chat
            </h2>
          </div>

          <button
            onClick={() => {
              setGroupModal(false);
            }}
            type="button"
            className="flex h-8 w-8 items-center justify-center border border-border text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
          >
            <X size={15} />
          </button>
        </div>

        {/* Body */}
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
          <GroupInfoSection
            preview={preview}
            uploadRef={uploadRef}
            groupDetails={groupDetails}
            handleInput={handleInput}
            uploadImage={uploadImage}
          />

          <SelectedMembersPanel
            selectedMembers={selectedMembers}
            onRemove={AddOrRemoveMembers}
          />

          {/* Search */}
          <div className="relative mt-5">
            <Search
              size={14}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />

            <input
              type="text"
              placeholder="Search contacts"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`${inputClass} pl-9`}
            />
          </div>

          <SuggestedMembersPanel
            searchMembers={searchMembers}
            selectedMembers={selectedMembers}
            onToggle={AddOrRemoveMembers}
          />
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 border-t border-border px-5 py-4">
          <p className="hidden font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground sm:block">
            You can add more people later
          </p>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setGroupModal(false);
              }}
              type="button"
              className="h-10 border border-border px-4 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
            >
              Cancel
            </button>

            <button
              type="button"
              disabled={selectedMembers.length <= 0 || creating}
              onClick={createGroup}
              className="flex h-10 items-center gap-2 bg-foreground px-4 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-background transition-colors hover:bg-foreground/90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {creating ? (
                <>
                  <Spinner className="size-3.5" /> Creating...
                </>
              ) : (
                <>
                  <Users size={14} /> Create group
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AddGroupModal;
