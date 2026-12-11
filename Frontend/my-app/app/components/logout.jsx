"use client";

import { useRouter } from "next/navigation";
import React, { useContext } from "react";
import { toast } from "sonner";
import { SocketContext } from "../context/socketContext";
import { Apifetch } from "@/lib/apifetch";

function Logout() {
  const router = useRouter();
  const { disconnectSocket } = useContext(SocketContext);

  async function logoutbtn() {
    try {
      disconnectSocket();

      const response = await Apifetch("auth/logout", {
        method: "POST",
      });

      if (response.ok) {
        toast.success("Logout successful");
        router.push("/login");
      } else {
        toast.error("Logout failed");
      }
    } catch (err) {
      console.error("Logout error:", err);
      toast.error("An error occurred during logout");
    }
  }

  return (
    <div className="absolute right-8 top-8 z-50">
      <button
        onClick={logoutbtn}
        type="button"
        className="flex items-center gap-2 border border-border bg-transparent px-3 py-1.5 font-mono text-[9px] font-medium uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-foreground" />
        Logout
      </button>
    </div>
  );
}

export default Logout;
