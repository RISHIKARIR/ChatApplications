"use client";

import React, { useMemo, useRef, useState, useEffect } from "react";
import {
  Camera,
  Plus,
  X,
  Search,
  Users,
  CirclePlus,
  CircleCheck,
  CircleX,
} from "lucide-react";
import { toast } from "sonner";
import { Apifetch } from "../../lib/apifetch";
import { Spinner } from "@/components/ui/spinner";

const inputClass =
  "h-11 w-full border border-border bg-transparent px-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/50 focus:border-foreground";

function NewGroupChatModal({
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
    if (!conversationData || !Array.isArray(conversationData)) return [];

    const nonGroups = conversationData.filter((c) => !c.isGroup);
    const memberList = nonGroups.flatMap((c) => {
      return (c.user_members || []).filter((m) => {
        return Number(m.id) !== Number(user?.id);
      });
    });

    // Deduplicate members by id
    const uniqueMap = new Map();
    memberList.forEach((member) => {
      if (member?.id && !uniqueMap.has(member.id)) {
        uniqueMap.set(member.id, member);
      }
    });

    return Array.from(uniqueMap.values());
  }, [conversationData, user?.id]);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchMembers(allMembers);
    } else {
      const q = searchQuery.toLowerCase().trim();
      setSearchMembers(allMembers.filter((m) => m?.name?.toLowerCase().includes(q)));
    }
  }, [allMembers, searchQuery]);

  function AddOrRemoveMembers(member) {
    setSelectedMembers((prev) => {
      const alreadyExists = prev.some((item) => item.id === member.id);
      if (alreadyExists) {
        return prev.filter((item) => item.id !== member.id);
      }
      return [...prev, member];
    });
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
      const formData = new FormData();
      if (groupDetails.group_image instanceof File) {
        formData.append("groupImage", groupDetails.group_image);
      }
      formData.append("groupDescription", groupDetails.description.trim());
      formData.append("groupName", groupDetails.title.trim());
      formData.append("Members", JSON.stringify(selectedMembers));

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
          {/* Group info */}
          <div className="flex gap-4">
            {preview != null ? (
              <img
                src={preview}
                alt="Group preview"
                onClick={() => {
                  uploadRef.current?.click();
                }}
                className="h-20 w-20 shrink-0 cursor-pointer border border-border object-cover grayscale"
              />
            ) : (
              <div className="relative shrink-0">
                <div
                  onClick={() => {
                    uploadRef.current?.click();
                  }}
                  className="flex h-20 w-20 cursor-pointer items-center justify-center border border-dashed border-border text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
                >
                  <Camera size={20} />
                </div>
                <input
                  type="file"
                  accept="image/*"
                  ref={uploadRef}
                  onChange={uploadImage}
                  className="hidden"
                />

                <button
                  type="button"
                  onClick={() => uploadRef.current?.click()}
                  className="absolute -bottom-2 -right-2 flex h-6 w-6 items-center justify-center border border-background bg-foreground text-background"
                >
                  <Plus size={13} />
                </button>
              </div>
            )}

            <div className="min-w-0 flex-1 space-y-3">
              <div>
                <label className="mb-1.5 block font-mono text-[9px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                  Group name
                </label>

                <input
                  type="text"
                  onChange={handleInput}
                  value={groupDetails.title}
                  name="Title"
                  placeholder="What is the name of the group?"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-[9px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                  Description
                </label>

                <input
                  type="text"
                  onChange={handleInput}
                  value={groupDetails.description}
                  name="Description"
                  placeholder="What is this group about?"
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          {/* Members added */}
          <div className="mt-6">
            <div className="mb-2 flex items-center justify-between">
              <p className="font-mono text-[9px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                Members added
              </p>

              <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-foreground">
                {selectedMembers.length} added
              </span>
            </div>

            <div
              className={
                selectedMembers.length === 0
                  ? "flex h-20 items-center justify-center border border-dashed border-border font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground"
                  : "h-32 overflow-y-auto border border-border"
              }
            >
              {selectedMembers.length === 0 ? (
                <div>No members added yet</div>
              ) : (
                <div className="flex flex-col divide-y divide-border">
                  {selectedMembers.map((member) => {
                    return (
                      <div
                        key={member.id}
                        className="flex items-center justify-between px-3 py-2.5"
                      >
                        <div className="flex items-center gap-3">
                          {member.Profile_img ? (
                            <img
                              src={member.Profile_img}
                              alt={member.name}
                              className="h-7 w-7 border border-border object-cover grayscale"
                            />
                          ) : (
                            <div className="flex h-7 w-7 items-center justify-center border border-border bg-secondary font-mono text-[10px] font-semibold">
                              {member.name?.charAt(0) || "U"}
                            </div>
                          )}

                          <p className="text-xs font-medium">{member.name}</p>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            AddOrRemoveMembers(member);
                          }}
                          className="text-muted-foreground transition-colors hover:text-foreground"
                        >
                          <CircleX className="h-4 w-4 shrink-0" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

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

          {/* Suggested */}
          <div className="mt-5 max-h-48 overflow-y-auto">
            <p className="mb-2 font-mono text-[9px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
              Suggested
            </p>

            <div className="flex flex-col divide-y divide-border border border-border">
              {searchMembers.length === 0 ? (
                <div className="py-5 text-center font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                  No contacts found
                </div>
              ) : (
                searchMembers.map((member) => {
                  const isSelected = selectedMembers.some(
                    (item) => item.id === member.id
                  );
                  return (
                    <div
                      key={member.id}
                      onClick={() => {
                        AddOrRemoveMembers(member);
                      }}
                      className="flex cursor-pointer items-center justify-between px-3 py-2.5 transition-colors hover:bg-accent/50"
                    >
                      <div className="flex items-center gap-3">
                        {member.Profile_img ? (
                          <img
                            src={member.Profile_img}
                            alt={member.name}
                            className="h-7 w-7 border border-border object-cover grayscale"
                          />
                        ) : (
                          <div className="flex h-7 w-7 items-center justify-center border border-border bg-secondary font-mono text-[10px] font-semibold">
                            {member.name?.charAt(0) || "U"}
                          </div>
                        )}

                        <p className="text-xs font-medium">{member.name}</p>
                      </div>

                      {isSelected ? (
                        <CircleCheck className="h-4 w-4 shrink-0 text-foreground" />
                      ) : (
                        <CirclePlus className="h-4 w-4 shrink-0 text-muted-foreground" />
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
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

export default NewGroupChatModal;
