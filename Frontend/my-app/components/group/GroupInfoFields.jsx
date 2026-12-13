import React from "react";

function GroupInfoFields({
  editing,
  name,
  setName,
  description,
  setDescription,
  data,
}) {
  return (
    <>
      {/* Name */}
      <div className="mt-5">
        <p className="mb-2 font-mono text-[9px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
          Name
        </p>
        {editing ? (
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border-b border-border bg-transparent pb-2 text-sm text-foreground outline-none transition-colors focus:border-foreground"
            placeholder="Group name"
            autoFocus
          />
        ) : (
          <p className="text-sm">{name || data?.group_table?.Group_name}</p>
        )}
      </div>

      {/* Description */}
      <div className="mt-5">
        <p className="mb-2 font-mono text-[9px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
          Description
        </p>
        {editing ? (
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="w-full resize-none border-b border-border bg-transparent pb-2 text-sm leading-6 text-foreground outline-none transition-colors focus:border-foreground"
            placeholder="Add a description"
          />
        ) : (
          <p className="text-sm leading-6 text-muted-foreground">
            {description ||
              data?.group_table?.Group_Description ||
              "No description"}
          </p>
        )}
      </div>
    </>
  );
}

export default GroupInfoFields;
