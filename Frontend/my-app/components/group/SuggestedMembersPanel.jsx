import React from "react";
import { CirclePlus, CircleCheck } from "lucide-react";
import MemberAvatar from "./MemberAvatar";

function SuggestedMembersPanel({ searchMembers, selectedMembers, onToggle }) {
  return (
    <div className="mt-5 max-h-48 overflow-y-auto">
      <p className="mb-2 font-mono text-[9px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
        Suggested
      </p>

      <div className="flex flex-col divide-y divide-border border border-border">
        {searchMembers.length === 0 ? (
          <div className="py-5 text-center font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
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
                  onToggle(member);
                }}
                className="flex cursor-pointer items-center justify-between px-3 py-2.5 transition-colors hover:bg-accent/50"
              >
                <div className="flex items-center gap-3">
                  <MemberAvatar member={member} />

                  <p className="text-xs font-medium">{member.name}</p>
                </div>

                {isSelected ? (
                  <CircleCheck className="h-4 w-4 shrink-0 text-foreground" />
                ) : (
                  <CirclePlus className="h-4 w-4 shrink-0 text-muted-foreground" />
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default SuggestedMembersPanel;
