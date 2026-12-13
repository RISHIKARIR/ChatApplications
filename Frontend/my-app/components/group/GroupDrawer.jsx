import React, { useContext, useMemo, useState, useEffect } from "react";
import { Check, DoorOpen, SquareArrowRightExit } from "lucide-react";
import { toast } from "sonner";
import { useImageUpload } from "@/hooks/usePreviewImage";
import { Apifetch } from "@/lib/apifetch";
import { userAuthContext } from "@/context/authContext";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { Spinner } from "@/components/ui/spinner";
import { MakeAdmin, removeUser } from "@/services/group.service";
import {
  getCurrentUserRole,
  buildGroupUpdateFormData,
} from "@/helpers/group.helpers";
import GroupDrawerHeader from "./GroupDrawerHeader";
import GroupAvatarEditor from "./GroupAvatarEditor";
import GroupInfoFields from "./GroupInfoFields";
import GroupMembersList from "./GroupMembersList";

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
    return getCurrentUserRole(data, user?.id);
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
      const formData = buildGroupUpdateFormData(name, description, imageFile);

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
        <GroupDrawerHeader
          role={role}
          editing={editing}
          onEdit={enterEdit}
          onCancel={cancelEdit}
          onClose={() => setOpen(false)}
        />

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

          <ConfirmDialog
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

          <GroupAvatarEditor
            preview={preview}
            data={data}
            editing={editing}
            uploadRef={uploadRef}
            previewImage={previewImage}
            removeImage={removeImage}
          />

          <GroupInfoFields
            editing={editing}
            name={name}
            setName={setName}
            description={description}
            setDescription={setDescription}
            data={data}
          />

          <GroupMembersList
            data={data}
            role={role}
            userId={user?.id}
            onRemove={removeUserFromGroup}
            onMakeAdmin={makeUserAdmin}
          />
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
