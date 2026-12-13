import React from "react";

function MemberAvatar({ member }) {
  return member.Profile_img ? (
    <img
      src={member.Profile_img}
      alt={member.name}
      className="h-7 w-7 border border-border object-cover grayscale"
    />
  ) : (
    <div className="flex h-7 w-7 items-center justify-center border border-border bg-secondary font-mono text-[10px] font-semibold">
      {member.name?.charAt(0) || "U"}
    </div>
  );
}

export default MemberAvatar;
