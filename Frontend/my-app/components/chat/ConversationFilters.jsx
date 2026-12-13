import React from "react";
import { Search } from "lucide-react";

function ConversationFilters({
  searchQuery,
  setSearchQuery,
  filter,
  setFilter,
}) {
  function filterBy(e) {
    const name = e.currentTarget.name;
    if (filter === name) return;
    setFilter(name);
  }

  return (
    <>
      <div className="relative">
        <Search
          size={13}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
        />
        <input
          placeholder="Search chats"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="h-9 w-full border border-border bg-transparent pl-9 pr-3 text-xs text-foreground outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-foreground"
        />
      </div>

      <div className="mt-3 flex items-center gap-1">
        <button
          onClick={filterBy}
          name="All"
          className={`px-2.5 py-1 font-mono text-[9px] font-medium uppercase tracking-[0.16em] transition-colors ${
            filter === "All"
              ? "bg-foreground text-background"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          All
        </button>
        <button
          onClick={filterBy}
          name="Unread"
          className={`px-2.5 py-1 font-mono text-[9px] font-medium uppercase tracking-[0.16em] transition-colors ${
            filter === "Unread"
              ? "bg-foreground text-background"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Unread
        </button>
        <button
          onClick={filterBy}
          name="Groups"
          className={`px-2.5 py-1 font-mono text-[9px] font-medium uppercase tracking-[0.16em] transition-colors ${
            filter === "Groups"
              ? "bg-foreground text-background"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Groups
        </button>
      </div>
    </>
  );
}

export default ConversationFilters;
