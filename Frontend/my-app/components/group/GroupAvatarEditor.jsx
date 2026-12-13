import React from "react";
import { Camera, Trash2 } from "lucide-react";

function GroupAvatarEditor({
  preview,
  data,
  editing,
  uploadRef,
  previewImage,
  removeImage,
}) {
  return (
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
  );
}

export default GroupAvatarEditor;
