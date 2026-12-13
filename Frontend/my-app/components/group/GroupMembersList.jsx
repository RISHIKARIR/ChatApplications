import React from "react";
import { getMemberRole } from "@/helpers/group.helpers";

function GroupMembersList({ data, role, userId, onRemove, onMakeAdmin }) {
  return (
    <div className="mt-6">
      <p className="mb-2.5 font-mono text-[9px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
        Members · {data?.user_members?.length || 0}
      </p>
      <div className="flex flex-col divide-y divide-border border-y border-border">
        {data?.user_members?.map((member, index) => {
          const memberRole = getMemberRole(member);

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

              {role === "ADMIN" && Number(member.id) !== Number(userId) && (
                <button
                  type="button"
                  onClick={() => onRemove(member, data)}
                  className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                >
                  Remove
                </button>
              )}

              {role === "ADMIN" &&
                Number(member.id) !== Number(userId) &&
                memberRole === "MEMBER" && (
                  <button
                    type="button"
                    onClick={() => onMakeAdmin(member, data)}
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
  );
}

export default GroupMembersList;
