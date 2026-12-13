import React from "react";
import { Camera, Plus } from "lucide-react";
import { inputClass } from "./group.constants";

function GroupInfoSection({
  preview,
  uploadRef,
  groupDetails,
  handleInput,
  uploadImage,
}) {
  return (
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
  );
}

export default GroupInfoSection;
