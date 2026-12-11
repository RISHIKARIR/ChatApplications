"use client";

import React, { useState, useEffect, useContext } from "react";
import {
  Filter,
  Search,
  Trash2,
  Upload,
  User,
  SquarePen,
} from "lucide-react";
import { Apifetch } from "../../../lib/apifetch";
import { toast } from "sonner";
import { userAuthContext } from "../../context/authContext";
import { profileUser } from "../../config/profile";
import { Spinner } from "@/components/ui/spinner";
import { useImageUpload } from "../../../hooks/usePreviewImage";

const labelClass =
  "font-mono text-[9px] font-medium uppercase tracking-[0.16em] text-muted-foreground";

function ProfilePage() {
  const { user, loading } = useContext(userAuthContext);

  const { preview, uploadRef, previewImage, removeImage } = useImageUpload(
    user?.user_image
  );

  const [editing, setEditing] = useState(null);
  const [form, setFormData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    image: null,
  });

  const [saveForm, setSaveForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    image: user?.user_image || "",
  });

  const [notAllowed, setNotAllowed] = useState(true);
  const [saveLoading, setSaveLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || "",
        email: user.email || "",
        image: null,
      });
      setSaveForm({
        name: user.name || "",
        email: user.email || "",
        image: user.user_image || "",
      });
    }
  }, [user]);

  const userArray = profileUser(user);

  if (loading) {
    return (
      <div className="flex h-screen w-screen flex-col items-center justify-center gap-3 bg-background">
        <Spinner className="size-6 text-muted-foreground" />
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
          Loading profile
        </p>
      </div>
    );
  }

  function handleFileChange(file) {
    setNotAllowed(false);
    setFormData((prev) => ({
      ...prev,
      image: file,
    }));
    setSaveForm((prev) => ({
      ...prev,
      image: file,
    }));
  }

  function handleFieldInputChange(e, item) {
    const val = e.target.value;
    setFormData((prev) => ({
      ...prev,
      [item.name]: val,
    }));
  }

  function saveFieldChanges(item) {
    const newFieldVal = form[item.name];
    const updatedSaveForm = {
      ...saveForm,
      [item.name]: newFieldVal,
    };
    setSaveForm(updatedSaveForm);

    const hasChanged =
      updatedSaveForm.name !== (user?.name || "") ||
      updatedSaveForm.email !== (user?.email || "") ||
      Boolean(updatedSaveForm.image instanceof File);

    setNotAllowed(!hasChanged);
    setEditing(null);
  }

  async function saveChanges() {
    try {
      setNotAllowed(true);
      setSaveLoading(true);
      const formdata = new FormData();
      if (saveForm.image instanceof File) {
        formdata.append("image", saveForm.image);
      }
      formdata.append("email", saveForm.email);
      formdata.append("name", saveForm.name);

      const response = await Apifetch("user/profile/save", {
        method: "POST",
        body: formdata,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        toast.error(errorData.message || "Profile not updated");
        setNotAllowed(false);
        return;
      }

      toast.success("Profile updated successfully");
    } catch (err) {
      toast.error(err?.message || "Something went wrong");
      setNotAllowed(false);
    } finally {
      setSaveLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto flex min-h-screen w-full max-w-3xl flex-col border-x border-border">
        <main className="min-w-0 flex-1">
          {/* Top Bar */}
          <div className="flex flex-col gap-4 border-b border-border px-5 py-5 sm:px-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center border border-border bg-secondary">
                <User size={16} />
              </div>
              <div>
                <h1 className="text-base font-medium tracking-tight">
                  Account settings
                </h1>
                <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
                  Manage your identity and profile
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative w-full sm:w-64">
                <Search
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                />
                <input
                  type="text"
                  placeholder="Search..."
                  className="h-9 w-full border border-border bg-transparent pl-9 pr-12 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-foreground"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 border border-border px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.1em] text-muted-foreground">
                  ⌘F
                </span>
              </div>

              <button
                type="button"
                className="flex h-9 items-center justify-center gap-2 border border-border bg-transparent px-4 font-mono text-[9px] font-medium uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
              >
                <Filter size={13} />
                Filter
              </button>
            </div>
          </div>

          {/* Form Area */}
          <div className="px-5 py-6 sm:px-8">
            <section className="max-w-2xl">
              {/* Profile Upload */}
              <div className="flex flex-col gap-5 border-b border-border pb-6 sm:flex-row sm:items-start">
                <div className="h-16 w-16 shrink-0 overflow-hidden border border-border bg-secondary">
                  {preview || user?.user_image ? (
                    <img
                      src={preview || user?.user_image}
                      alt="Profile"
                      className="flex h-full w-full object-cover grayscale"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center font-mono text-lg font-semibold text-muted-foreground">
                      {user?.name?.charAt(0)?.toUpperCase() || "U"}
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-xs leading-5 text-foreground">
                    Upload a profile picture to personalize your workspace and
                    help collaborators identify you.
                  </p>
                  <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
                    Recommended 400 × 400px · under 1MB
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        uploadRef.current?.click();
                      }}
                      className="flex h-8 items-center gap-2 border border-border bg-transparent px-3 font-mono text-[9px] font-medium uppercase tracking-[0.12em] text-foreground transition-colors hover:border-foreground"
                    >
                      <Upload size={12} />
                      Change profile
                    </button>
                    <input
                      name="upload"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      ref={uploadRef}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          previewImage(e);
                          handleFileChange(file);
                        }
                      }}
                    />

                    <button
                      type="button"
                      disabled={preview == null && !user?.user_image}
                      name="remove"
                      onClick={() => {
                        removeImage();
                        handleFileChange(null);
                      }}
                      className="flex h-8 items-center gap-2 border border-border bg-transparent px-3 font-mono text-[9px] font-medium uppercase tracking-[0.12em] text-muted-foreground transition-colors hover:border-foreground hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Trash2 size={12} />
                      Remove profile
                    </button>
                  </div>
                </div>
              </div>

              {/* Inputs */}
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-5">
                  {userArray?.map((item, idx) => {
                    const isEditing = editing === idx;

                    return (
                      <div key={item.name || idx} className="border border-border p-4">
                        <div className="flex items-start gap-3">
                          <label className="mt-0.5 text-muted-foreground">
                            {item.icon}
                          </label>

                          <div className="flex min-w-0 flex-1 flex-col gap-2">
                            <p className={labelClass}>{item.label}</p>

                            {isEditing ? (
                              <div>
                                <input
                                  className="h-10 w-full border border-border bg-transparent px-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/50 focus:border-foreground"
                                  placeholder={`Enter ${item.label.toLowerCase()}`}
                                  value={form[item.name] || ""}
                                  name={item.name}
                                  onChange={(e) => {
                                    handleFieldInputChange(e, item);
                                  }}
                                />
                                <div className="my-3 flex gap-2">
                                  <button
                                    type="button"
                                    disabled={
                                      !form[item.name] ||
                                      form[item.name].trim() === ""
                                    }
                                    className="h-8 border border-foreground bg-foreground px-3 font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-background transition-colors hover:bg-foreground/90 disabled:cursor-not-allowed disabled:opacity-40"
                                    onClick={() => {
                                      saveFieldChanges(item);
                                    }}
                                  >
                                    Save
                                  </button>
                                  <button
                                    type="button"
                                    className="h-8 border border-border bg-transparent px-3 font-mono text-[9px] font-medium uppercase tracking-[0.12em] text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
                                    onClick={() => {
                                      setFormData((prev) => ({
                                        ...prev,
                                        [item.name]: saveForm[item.name],
                                      }));
                                      setEditing(null);
                                    }}
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="flex items-center justify-between gap-3">
                                <p className="truncate text-sm">
                                  {saveForm[item.name]?.trim() !== ""
                                    ? saveForm[item.name]
                                    : item.user || "Not set"}
                                </p>
                                <button
                                  type="button"
                                  className="text-muted-foreground transition-colors hover:text-foreground"
                                  onClick={() => {
                                    setFormData((prev) => ({
                                      ...prev,
                                      [item.name]: saveForm[item.name] || "",
                                    }));
                                    setEditing(idx);
                                  }}
                                >
                                  <SquarePen size={15} />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                disabled={notAllowed || saveLoading}
                onClick={saveChanges}
                className="mt-6 flex h-10 items-center gap-2 bg-foreground px-4 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-background transition-colors hover:bg-foreground/90 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Save changes {saveLoading && <Spinner className="size-3.5" />}
              </button>

              {/* Divider */}
              <div className="my-8 h-px w-full bg-border" />

              {/* Danger Zone */}
              <div className="relative border border-border px-4 py-5">
                <span className="absolute -top-2.5 left-3 bg-background px-2 font-mono text-[9px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                  Danger zone
                </span>

                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-sm font-medium">Delete account</h2>
                    <p className="mt-2 text-xs leading-5 text-muted-foreground">
                      Delete your account and all of your data. This action is
                      permanent and irreversible.
                    </p>
                  </div>

                  <button
                    type="button"
                    className="h-8 shrink-0 border border-border bg-transparent px-4 font-mono text-[9px] font-medium uppercase tracking-[0.12em] text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
                  >
                    Delete account
                  </button>
                </div>
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}

export default ProfilePage;
