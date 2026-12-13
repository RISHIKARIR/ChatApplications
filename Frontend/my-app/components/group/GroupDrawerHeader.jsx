import React from "react";
import { Pencil, X } from "lucide-react";

function GroupDrawerHeader({ role, editing, onEdit, onCancel, onClose }) {
  return (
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
                onClick={onEdit}
                className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-foreground"
              >
                <Pencil size={12} />
                Edit
              </button>
            ) : (
              <button
                type="button"
                onClick={onCancel}
                className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-foreground"
              >
                Cancel
              </button>
            )}
          </>
        )}

        <button
          type="button"
          onClick={onClose}
          className="flex h-7 w-7 items-center justify-center border border-border text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
}

export default GroupDrawerHeader;
