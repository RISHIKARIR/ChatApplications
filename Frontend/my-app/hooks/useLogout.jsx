import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useContext } from "react";
import { SocketContext } from "../app/context/socketContext";
import { Apifetch } from "../lib/apifetch";

function useLogout() {
  const router = useRouter();
  const { disconnectSocket } = useContext(SocketContext);

  const logout = async () => {
    try {
      if (disconnectSocket) {
        disconnectSocket();
      }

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
      toast.error("Logout failed");
    }
  };

  return logout;
}

export default useLogout;
