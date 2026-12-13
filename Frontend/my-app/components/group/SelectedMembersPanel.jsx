import React from "react";
import { CircleX } from "lucide-react";
import MemberAvatar from "./MemberAvatar";

function SelectedMembersPanel({ selectedMembers, onRemove }) {
  return (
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
                    <MemberAvatar member={member} />

                    <p className="text-xs font-medium">{member.name}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onRemove(member);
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
  );
}

export default SelectedMembersPanel;
