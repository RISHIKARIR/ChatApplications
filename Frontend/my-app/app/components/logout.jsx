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
        className="flex items-center gap-2 rounded-lg bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-400 hover:bg-red-500/20"
      >
        <span className="h-2 w-2 rounded-full bg-red-400" />
        Logout
      </button>
    </div>
  );
}

export default Logout;
