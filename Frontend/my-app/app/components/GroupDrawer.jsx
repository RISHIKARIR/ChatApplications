import React, { useContext, useMemo, useState, useEffect } from "react";
import { X, Pencil, Camera, Trash2, Check, DoorOpen, SquareArrowRightExit } from "lucide-react";
import { useImageUpload } from "../../hooks/usePreviewImage";
import { Apifetch } from "../../lib/apifetch";
import { userAuthContext } from "../context/authContext";
import { AlertDialogDestructive } from "../../components/ui/deleteDialog";
import { Spinner } from "../../components/ui/spinner";
import { MakeAdmin, removeUser } from "../services/group.service.js";
import { toast } from "sonner";

function GroupDrawer({ open, setOpen, data }) {
  const { preview, File: imageFile, uploadRef, previewImage, removeImage } =
    useImageUpload();
  const { user } = useContext(userAuthContext);

  const [editing, setEditing] = useState(false);
  const [openLeave, setOpenLeave] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (data?.group_table) {
      setName(data.group_table.Group_name || "");
      setDescription(data.group_table.Group_Description || "");
    }
  }, [data]);

  const role = useMemo(() => {
    if (!data?.user_members || !user?.id) return null;
    const currentUser = data.user_members.find(
      (m) => Number(m.id) === Number(user.id)
    );
    return (
      currentUser?.conversation_members?.role ||
      currentUser?.conversation_members_table?.role ||
      "MEMBER"
    );
  }, [data, user?.id]);

  if (!data) {
    return null;
  }

  function enterEdit() {
    setName(data?.group_table?.Group_name || "");
    setDescription(data?.group_table?.Group_Description || "");
    setEditing(true);
  }

  function cancelEdit() {
    setName(data?.group_table?.Group_name || "");
    setDescription(data?.group_table?.Group_Description || "");
    removeImage();
    setEditing(false);
  }

  async function leaveGroup() {
    try {
      const response = await Apifetch(`user/${data.id}/leave`, {
        method: "PUT",
      });
      if (!response.ok) {
        toast.error("Failed to leave group");
        return;
      }
      toast.success("Left group successfully");
      setOpen(false);
    } catch (err) {
      toast.error(err?.message || "Failed to leave group");
    }
  }

  async function removeUserFromGroup(member, conversation) {
    const MemberId = member.id;
    const conversationId = conversation.id;

    try {
      const response = await removeUser({ MemberId, conversationId });

      if (!response || response.success === false) {
        throw new Error(response?.message || "Failed to remove user");
      }

      toast.success(response.message || "User removed successfully");
    } catch (err) {
      toast.error(err.message || "Something went wrong");
    }
  }

  async function makeUserAdmin(member, conversation) {
    const memberId = member.id;
    const conversationId = conversation.id;

    try {
      const response = await MakeAdmin({ memberId, conversationId });

      if (!response || response.success === false) {
        throw new Error(response?.message || "Failed to promote user");
      }

      toast.success(response.message || "User promoted to admin");
    } catch (err) {
      toast.error(err.message || "Something went wrong");
    }
  }

  async function handleSave() {
    if (saving) return;
    if (!name.trim()) {
      toast.error("Group name cannot be empty");
      return;
    }

    try {
      setSaving(true);
      const formData = new FormData();
      formData.append("name", name.trim());
      formData.append("description", description.trim());
      if (imageFile instanceof File) {
        formData.append("group_image", imageFile);
      }

      const res = await Apifetch(`user/${data.id}/update`, {
        method: "PUT",
        body: formData,
      });

      if (!res.ok) {
        toast.error("Failed to update group");
        return;
      }

      toast.success("Group updated successfully");
      setEditing(false);
    } catch (err) {
      toast.error(err?.message || "Failed to update group");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      onClick={() => setOpen(false)}
      className={`fixed inset-0 z-50 bg-black/50 transition-opacity duration-300 ${
        open ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`fixed right-0 top-0 z-50 flex h-screen w-full max-w-sm flex-col border-l border-white/10 bg-[#111815] shadow-2xl transition-transform duration-300 ease-in-out ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* header */}
        <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
          <span className="text-[13px] font-medium uppercase tracking-wide text-white/40">
            Group info
          </span>

          <div className="flex items-center gap-3">
            {role === "ADMIN" && (
              <>
                {!editing ? (
                  <button
                    type="button"
                    onClick={enterEdit}
                    className="flex items-center gap-1.5 text-[13px] text-white/50 transition-colors hover:text-white"
                  >
                    <Pencil size={13} />
                    Edit
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={cancelEdit}
                    className="text-[13px] text-white/40 transition-colors hover:text-white/70"
                  >
                    Cancel
                  </button>
                )}
              </>
            )}

            <button
              type="button"
              onClick={() => setOpen(false)}
              className="cursor-pointer text-white/40 transition-colors hover:text-white"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* scrollable content */}
        <div className="flex-1 overflow-y-auto px-5 py-6">
          <div className="mb-4 flex items-center justify-between">
            <button
              type="button"
              title="Leave Group"
              onClick={() => setOpenLeave(true)}
              className="text-red-400 hover:text-red-300"
            >
              <SquareArrowRightExit size={20} />
            </button>
          </div>

          <AlertDialogDestructive
            open={openLeave}
            setOpen={setOpenLeave}
            onconfirm={leaveGroup}
            title={"Leave Group?"}
            message={
              "Are you sure that you want to leave this group? This action cannot be undone."
            }
            icon={<DoorOpen />}
            confirmMessage={"Leave"}
          />

          {/* avatar */}
          <div className="flex flex-col items-center">
            <div className="relative">
              <div
                className={`h-20 w-20 shrink-0 overflow-hidden rounded-full ring-1 ${
                  editing ? "ring-white/20" : "ring-white/[0.06]"
                }`}
              >
                {preview || data?.group_table?.Group_image ? (
                  <img
                    src={preview ? preview : data?.group_table?.Group_image}
                    alt="group"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-[#2b2934] text-2xl font-semibold text-white/70">
                    {data?.group_table?.Group_name?.charAt(0)?.toUpperCase() || "G"}
                  </div>
                )}
              </div>

              {editing && (
                <button
                  type="button"
                  onClick={() => {
                    uploadRef.current?.click();
                  }}
                  className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-white text-black shadow-md hover:bg-white/90"
                >
                  <Camera size={13} />
                </button>
              )}
            </div>

            <input
              type="file"
              accept="image/*"
              ref={uploadRef}
              onChange={previewImage}
              className="hidden"
            />

            {editing && preview && (
              <button
                type="button"
                onClick={removeImage}
                className="mt-2 flex items-center gap-1 text-[12px] text-white/35 transition-colors hover:text-red-400/80"
              >
                <Trash2 size={11} />
                Remove photo
              </button>
            )}
          </div>

          {/* name */}
          <div className="mt-6">
            <p className="mb-1.5 text-[11px] font-medium uppercase tracking-wide text-white/30">
              Name
            </p>
            {editing ? (
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full border-b border-white/15 bg-transparent pb-1.5 text-[15px] text-white outline-none focus:border-white/40"
                placeholder="Group name"
                autoFocus
              />
            ) : (
              <p className="text-[15px] text-white">
                {name || data?.group_table?.Group_name}
              </p>
            )}
          </div>

          {/* description */}
          <div className="mt-5">
            <p className="mb-1.5 text-[11px] font-medium uppercase tracking-wide text-white/30">
              Description
            </p>
            {editing ? (
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="w-full resize-none border-b border-white/15 bg-transparent pb-1.5 text-[14px] leading-relaxed text-white/80 outline-none focus:border-white/40"
                placeholder="Add a description"
              />
            ) : (
              <p className="text-[14px] leading-relaxed text-white/60">
                {description || data?.group_table?.Group_Description || "No description"}
              </p>
            )}
          </div>

          {/* members */}
          <div className="mt-7">
            <p className="mb-2.5 text-[11px] font-medium uppercase tracking-wide text-white/30">
              Members · {data?.user_members?.length || 0}
            </p>
            <div className="flex flex-col gap-0.5">
              {data?.user_members?.map((member, index) => {
                const memberRole =
                  member.conversation_members?.role ||
                  member.conversation_members_table?.role ||
                  "MEMBER";

                return (
                  <div
                    key={member.id ?? index}
                    className="flex items-center gap-3 rounded-lg px-2 py-2 text-white/85 transition-colors hover:bg-white/5"
                  >
                    {member.Profile_img ? (
                      <img
                        src={member.Profile_img}
                        alt={member.name}
                        className="h-8 w-8 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/[0.08] text-[13px] font-medium text-white/70">
                        {member.name?.charAt(0)?.toUpperCase() || "U"}
                      </div>
                    )}
                    <span className="flex-1 truncate">{member.name}</span>

                    <span className="text-xs text-gray-500">
                      {memberRole}
                    </span>

                    {role === "ADMIN" && Number(member.id) !== Number(user?.id) && (
                      <button
                        type="button"
                        onClick={() => removeUserFromGroup(member, data)}
                        className="text-[10px] font-semibold text-red-500 hover:underline"
                      >
                        REMOVE
                      </button>
                    )}

                    {role === "ADMIN" &&
                      Number(member.id) !== Number(user?.id) &&
                      memberRole === "MEMBER" && (
                        <button
                          type="button"
                          onClick={() => makeUserAdmin(member, data)}
                          className="text-[10px] font-semibold text-white hover:underline"
                        >
                          MAKE ADMIN
                        </button>
                      )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* save bar — only in edit mode */}
        {editing && (
          <div className="border-t border-white/[0.06] px-5 py-4">
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-white py-2.5 text-[14px] font-medium text-black transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {saving ? (
                <>
                  <Spinner className="size-4" />
                  Saving...
                </>
              ) : (
                <>
                  <Check size={15} />
                  Save changes
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default GroupDrawer;
