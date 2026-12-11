import React, { useContext, useMemo, useState, useEffect } from "react";
import {
  X,
  Pencil,
  Camera,
  Trash2,
  Check,
  DoorOpen,
  SquareArrowRightExit,
} from "lucide-react";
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
      className={`fixed inset-0 z-50 bg-black/70 backdrop-blur-sm transition-opacity duration-300 ${
        open ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`fixed right-0 top-0 z-50 flex h-screen w-full max-w-sm flex-col border-l border-border bg-background shadow-2xl shadow-black/50 transition-transform duration-300 ease-in-out ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <span className="font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
            Group info
          </span>

          <div className="flex items-center gap-3">
            {role === "ADMIN" && (
              <>
                {!editing ? (
                  <button
                    type="button"
                    onClick={enterEdit}
                    className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <Pencil size={12} />
                    Edit
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={cancelEdit}
                    className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-foreground"
                  >
                    Cancel
                  </button>
                )}
              </>
            )}

            <button
              type="button"
              onClick={() => setOpen(false)}
              className="flex h-7 w-7 items-center justify-center border border-border text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
            >
              <X size={14} />
            </button>
          </div>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto px-5 py-5">
          <div className="mb-4 flex items-center justify-between">
            <button
              type="button"
              title="Leave Group"
              onClick={() => setOpenLeave(true)}
              className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-foreground"
            >
              <SquareArrowRightExit size={14} />
              Leave group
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

          {/* Avatar */}
          <div className="flex flex-col items-center border-b border-border pb-5">
            <div className="relative">
              <div
                className={`h-20 w-20 shrink-0 overflow-hidden border p-0.5 ${
                  editing ? "border-foreground" : "border-border"
                }`}
              >
                {preview || data?.group_table?.Group_image ? (
                  <img
                    src={preview ? preview : data?.group_table?.Group_image}
                    alt="group"
                    className="h-full w-full object-cover grayscale"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-secondary font-mono text-2xl font-semibold">
                    {data?.group_table?.Group_name?.charAt(0)?.toUpperCase() ||
                      "G"}
                  </div>
                )}
              </div>

              {editing && (
                <button
                  type="button"
                  onClick={() => {
                    uploadRef.current?.click();
                  }}
                  className="absolute -bottom-1.5 -right-1.5 flex h-7 w-7 items-center justify-center border border-background bg-foreground text-background"
                >
                  <Camera size={12} />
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
                className="mt-3 flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-foreground"
              >
                <Trash2 size={11} />
                Remove photo
              </button>
            )}
          </div>

          {/* Name */}
          <div className="mt-5">
            <p className="mb-2 font-mono text-[9px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
              Name
            </p>
            {editing ? (
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full border-b border-border bg-transparent pb-2 text-sm text-foreground outline-none transition-colors focus:border-foreground"
                placeholder="Group name"
                autoFocus
              />
            ) : (
              <p className="text-sm">
                {name || data?.group_table?.Group_name}
              </p>
            )}
          </div>

          {/* Description */}
          <div className="mt-5">
            <p className="mb-2 font-mono text-[9px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
              Description
            </p>
            {editing ? (
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="w-full resize-none border-b border-border bg-transparent pb-2 text-sm leading-6 text-foreground outline-none transition-colors focus:border-foreground"
                placeholder="Add a description"
              />
            ) : (
              <p className="text-sm leading-6 text-muted-foreground">
                {description ||
                  data?.group_table?.Group_Description ||
                  "No description"}
              </p>
            )}
          </div>

          {/* Members */}
          <div className="mt-6">
            <p className="mb-2.5 font-mono text-[9px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
              Members · {data?.user_members?.length || 0}
            </p>
            <div className="flex flex-col divide-y divide-border border-y border-border">
              {data?.user_members?.map((member, index) => {
                const memberRole =
                  member.conversation_members?.role ||
                  member.conversation_members_table?.role ||
                  "MEMBER";

                return (
                  <div
                    key={member.id ?? index}
                    className="flex items-center gap-3 py-2.5"
                  >
                    {member.Profile_img ? (
                      <img
                        src={member.Profile_img}
                        alt={member.name}
                        className="h-8 w-8 border border-border object-cover grayscale"
                      />
                    ) : (
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center border border-border bg-secondary font-mono text-[11px] font-medium">
                        {member.name?.charAt(0)?.toUpperCase() || "U"}
                      </div>
                    )}
                    <span className="flex-1 truncate text-xs">{member.name}</span>

                    <span className="font-mono text-[8px] uppercase tracking-[0.14em] text-muted-foreground">
                      {memberRole}
                    </span>

                    {role === "ADMIN" &&
                      Number(member.id) !== Number(user?.id) && (
                        <button
                          type="button"
                          onClick={() => removeUserFromGroup(member, data)}
                          className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                        >
                          Remove
                        </button>
                      )}

                    {role === "ADMIN" &&
                      Number(member.id) !== Number(user?.id) &&
                      memberRole === "MEMBER" && (
                        <button
                          type="button"
                          onClick={() => makeUserAdmin(member, data)}
                          className="font-mono text-[9px] uppercase tracking-[0.12em] text-foreground underline-offset-4 hover:underline"
                        >
                          Make admin
                        </button>
                      )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Save bar — only in edit mode */}
        {editing && (
          <div className="border-t border-border px-5 py-4">
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="flex h-10 w-full items-center justify-center gap-2 bg-foreground font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-background transition-colors hover:bg-foreground/90 disabled:opacity-40"
            >
              {saving ? (
                <>
                  <Spinner className="size-3.5" />
                  Saving...
                </>
              ) : (
                <>
                  <Check size={14} />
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
