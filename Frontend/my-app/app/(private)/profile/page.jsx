"use client";

import React, { useRef, useState, useEffect, useContext } from "react";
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
      <div className="flex h-screen w-screen flex-col items-center justify-center bg-black">
        <Spinner className="size-10 text-white" />
        <h1 className="ml-3 mt-2 text-white">Loading...</h1>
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
    <div className="flex min-h-screen justify-center bg-[#222126] text-white">
      <div className="mx-auto flex w-full items-center justify-center rounded-2xl border border-white/5 bg-[#0d0b10] shadow-2xl shadow-black/30">
        <main className="min-w-0 justify-center bg-[#0d0b10]">
          {/* Top Bar */}
          <div className="flex flex-col items-center gap-4 border-b border-white/5 px-5 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#282633] text-zinc-300">
                <User size={22} />
              </div>
              <div>
                <h1 className="text-lg font-semibold text-white">
                  Account Settings
                </h1>
                <p className="mt-1 text-sm text-zinc-500">
                  Here you can update information about your account
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative w-full sm:w-65">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
                />
                <input
                  type="text"
                  placeholder="Search..."
                  className="h-9 w-full rounded-md border border-white/5 bg-[#25222b] pl-9 pr-12 text-sm text-white outline-none placeholder:text-zinc-500 focus:border-[#6d35ff]/60"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-zinc-500">
                  ⌘F
                </span>
              </div>

              <button
                type="button"
                className="flex h-9 items-center justify-center gap-2 rounded-md border border-white/5 bg-[#272530] px-4 text-sm font-semibold text-white transition hover:bg-[#322f3c]"
              >
                <Filter size={15} />
                Filter
              </button>
            </div>
          </div>

          {/* Form Area */}
          <div className="px-5 py-6 sm:px-6 lg:px-7">
            <section className="max-w-135">
              {/* Profile Upload */}
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full bg-[#2b2934]">
                  {preview || user?.user_image ? (
                    <img
                      src={preview || user?.user_image}
                      alt="Profile"
                      className="flex h-full w-full object-cover text-xl font-bold text-zinc-500"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center rounded-full bg-zinc-500 text-xl font-bold text-zinc-900">
                      <p>{user?.name?.charAt(0) || "U"}</p>
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-zinc-200">
                    Upload a profile picture to personalize your workspace and
                    help collaborators identify you.
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    The recommended size is 400x400px and less than 1Mb.
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        uploadRef.current?.click();
                      }}
                      className="flex h-8 items-center gap-2 rounded-md bg-[#2a2731] px-3 text-xs font-semibold text-zinc-100 transition hover:bg-[#34313d]"
                    >
                      <Upload size={13} />
                      Change Profile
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
                      className="flex h-8 items-center gap-2 rounded-md bg-[#2a2731] px-3 text-xs font-semibold text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
                    >
                      <Trash2 size={13} />
                      Remove Profile
                    </button>
                  </div>
                </div>
              </div>

              {/* Inputs */}
              <div className="mt-7 grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-5">
                  {userArray?.map((item, idx) => {
                    const isEditing = editing === idx;

                    return (
                      <div key={item.name || idx}>
                        <div className="flex gap-5 text-xs font-medium">
                          <label className="mb-2 flex items-center text-xs font-medium text-zinc-500">
                            {item.icon}
                          </label>

                          <div className="flex flex-col gap-1 text-xs font-medium">
                            {item.label}

                            {isEditing ? (
                              <div>
                                <input
                                  className="h-10 w-full rounded-md border border-white/5 bg-[#24212a] px-3 text-sm text-white outline-none placeholder:text-zinc-500 focus:border-[#6d35ff]/60"
                                  placeholder={`Enter ${item.label.toLowerCase()}`}
                                  value={form[item.name] || ""}
                                  name={item.name}
                                  onChange={(e) => {
                                    handleFieldInputChange(e, item);
                                  }}
                                />
                                <div className="my-3 flex gap-3">
                                  <button
                                    type="button"
                                    disabled={
                                      !form[item.name] ||
                                      form[item.name].trim() === ""
                                    }
                                    className="rounded-lg border bg-[#6d35ff] p-2 disabled:bg-[#6d35ff]/60"
                                    onClick={() => {
                                      saveFieldChanges(item);
                                    }}
                                  >
                                    Save
                                  </button>
                                  <button
                                    type="button"
                                    className="rounded-lg border bg-transparent p-2"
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
                              <div className="flex items-center gap-5">
                                <p className="text-xs font-medium">
                                  {saveForm[item.name]?.trim() !== ""
                                    ? saveForm[item.name]
                                    : item.user || "Not set"}
                                </p>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setFormData((prev) => ({
                                      ...prev,
                                      [item.name]: saveForm[item.name] || "",
                                    }));
                                    setEditing(idx);
                                  }}
                                >
                                  <SquarePen size={18} />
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
                className="mt-5 flex h-10 items-center gap-2 rounded-md bg-[#6d35ff] px-4 text-sm font-semibold text-white transition hover:bg-[#7c4dff] disabled:bg-[#6d35ff]/60"
              >
                Save Changes {saveLoading && <Spinner />}
              </button>

              {/* Divider */}
              <div className="my-6 h-px w-full bg-white/5" />

              {/* Danger Zone */}
              <div className="relative rounded-lg border border-red-500/70 px-4 py-4">
                <span className="absolute -top-3 left-3 rounded bg-red-500 px-2 py-1 text-[11px] font-semibold text-white">
                  Danger Zone
                </span>

                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-sm font-semibold text-white">
                      Delete Account
                    </h2>
                    <p className="mt-3 text-sm text-zinc-500">
                      Delete your account and all of your data
                    </p>
                    <p className="mt-1 text-sm text-red-400">
                      This action is permanent and irreversible.
                    </p>
                  </div>

                  <button
                    type="button"
                    className="h-8 rounded-md bg-[#2a2731] px-4 text-xs font-semibold text-red-400 transition hover:bg-red-500 hover:text-white"
                  >
                    Delete Account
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
