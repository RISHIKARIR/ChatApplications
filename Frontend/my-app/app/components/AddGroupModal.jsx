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
      setSearchMembers(
        allMembers.filter((m) => m?.name?.toLowerCase().includes(q))
      );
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4"
      onClick={() => {
        setGroupModal(false);
      }}
    >
      <div
        className="flex h-[760px] max-h-[90vh] w-full max-w-[520px] flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#101821] text-white shadow-2xl"
        onClick={(e) => {
          e.stopPropagation();
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <h2 className="text-lg font-bold">New Group Chat</h2>

          <button
            onClick={() => {
              setGroupModal(false);
            }}
            type="button"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white/60 hover:bg-white/15 hover:text-white"
          >
            <X size={17} />
          </button>
        </div>

        {/* Body */}
        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
          {/* Group Info */}
          <div className="flex gap-4">
            {preview != null ? (
              <img
                src={preview}
                alt="Group preview"
                onClick={() => {
                  uploadRef.current?.click();
                }}
                className="h-18.5 w-18.5 cursor-pointer rounded-3xl object-cover"
              />
            ) : (
              <div className="relative shrink-0">
                <div
                  onClick={() => {
                    uploadRef.current?.click();
                  }}
                  className="flex h-18.5 w-18.5 cursor-pointer items-center justify-center rounded-3xl bg-blue-500/15 text-blue-400 hover:bg-blue-500/20"
                >
                  <Camera size={26} />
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
                  className="absolute -right-1 bottom-5 top-14 flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-white"
                >
                  <Plus size={15} />
                </button>

                <p className="mt-2 text-center text-[11px] text-white/40">
                  Add photo
                </p>
              </div>
            )}

            <div className="min-w-0 flex-1 space-y-3">
              <div>
                <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wide text-white/40">
                  Group Name
                </label>

                <input
                  type="text"
                  onChange={handleInput}
                  value={groupDetails.title}
                  name="Title"
                  placeholder="What is the name of the group?"
                  className="h-11 w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 text-sm text-white outline-none placeholder:text-white/30 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wide text-white/40">
                  Description
                </label>

                <input
                  type="text"
                  onChange={handleInput}
                  value={groupDetails.description}
                  name="Description"
                  placeholder="What's this group about?"
                  className="h-12 w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 text-sm text-white outline-none placeholder:text-white/30 focus:border-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Members Added */}
          <div className="mt-6">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-[11px] font-bold uppercase tracking-wide text-white/40">
                Members Added
              </p>

              <span className="text-xs font-medium text-blue-400">
                {selectedMembers.length} Added
              </span>
            </div>

            <div
              className={
                selectedMembers.length === 0
                  ? "flex h-24 items-center justify-center rounded-xl border border-white/5 bg-white/[0.02] text-xs text-zinc-500"
                  : "h-32 overflow-y-auto rounded-xl border border-white/10 bg-white/[0.03]"
              }
            >
              {selectedMembers.length === 0 ? (
                <div>No members added yet</div>
              ) : (
                <div className="flex flex-col">
                  {selectedMembers.map((member) => {
                    return (
                      <div
                        key={member.id}
                        className="flex items-center justify-between border-b border-white/10 px-4 py-2.5 last:border-b-0"
                      >
                        <div className="flex items-center gap-3">
                          {member.Profile_img ? (
                            <img
                              src={member.Profile_img}
                              alt={member.name}
                              className="h-8 w-8 rounded-full object-cover"
                            />
                          ) : (
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white font-semibold text-black">
                              {member.name?.charAt(0) || "U"}
                            </div>
                          )}

                          <p className="text-sm font-medium text-white">
                            {member.name}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            AddOrRemoveMembers(member);
                          }}
                          className="text-white/60 hover:text-red-400"
                        >
                          <CircleX className="h-5 w-5 shrink-0" />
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
              size={16}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-white/35"
            />

            <input
              type="text"
              placeholder="Search contacts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-11 w-full rounded-2xl border border-white/10 bg-white/[0.04] pl-11 pr-4 text-sm text-white outline-none placeholder:text-white/35 focus:border-blue-500"
            />
          </div>

          {/* Suggested */}
          <div className="mt-5 max-h-40 overflow-y-auto">
            <p className="mb-2 text-[11px] font-bold uppercase tracking-wide text-white/40">
              Suggested
            </p>

            <div className="flex flex-col rounded-xl border border-white/10 bg-white/[0.03]">
              {searchMembers.length === 0 ? (
                <div className="py-4 text-center text-xs text-zinc-500">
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
                      className="flex cursor-pointer items-center justify-between border-b border-white/10 px-4 py-2.5 transition hover:bg-white/5 last:border-b-0"
                    >
                      <div className="flex items-center gap-3">
                        {member.Profile_img ? (
                          <img
                            src={member.Profile_img}
                            alt={member.name}
                            className="h-8 w-8 rounded-full object-cover"
                          />
                        ) : (
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white font-semibold text-black">
                            {member.name?.charAt(0) || "U"}
                          </div>
                        )}

                        <p className="text-sm font-medium text-white">
                          {member.name}
                        </p>
                      </div>

                      {isSelected ? (
                        <CircleCheck className="h-5 w-5 shrink-0 text-green-400" />
                      ) : (
                        <CirclePlus className="h-5 w-5 shrink-0 text-white/60" />
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-white/10 px-6 py-4">
          <p className="text-[11px] text-white/35">
            You can add more people later
          </p>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setGroupModal(false);
              }}
              type="button"
              className="rounded-xl border border-white/10 bg-white/[0.04] px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
            >
              Cancel
            </button>

            <button
              type="button"
              disabled={selectedMembers.length <= 0 || creating}
              onClick={createGroup}
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-600/40"
            >
              {creating ? (
                <>
                  <Spinner className="size-4" /> Creating...
                </>
              ) : (
                <>
                  <Users size={15} /> Create Group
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
