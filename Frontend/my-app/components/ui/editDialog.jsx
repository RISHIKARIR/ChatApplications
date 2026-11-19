import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState, useEffect, useContext } from "react";
import { SocketContext } from "../../app/context/socketContext";

export function EditDialog({ open, setOpen, editMessage }) {
  const [message, setMessage] = useState("");
  const { socketRef } = useContext(SocketContext);

  useEffect(() => {
    if (open && editMessage?.message) {
      setMessage(editMessage.message);
    }
  }, [open, editMessage]);

  function handleEditUserMessage(e) {
    e.preventDefault();
    if (!message.trim() || !editMessage) return;

    const socket = socketRef.current;
    if (!socket) return;

    socket.emit("edit_message", {
      message: message.trim(),
      message_id: editMessage.id,
      conversation_id: editMessage.conversation_id,
    });

    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="border border-white/10 bg-[#1f1f1f] text-white sm:max-w-md">
        <form onSubmit={handleEditUserMessage}>
          <DialogHeader>
            <DialogTitle>Edit message</DialogTitle>
            <DialogDescription className="text-zinc-400">
              This message will be marked as edited.
            </DialogDescription>
          </DialogHeader>

          <div className="my-4 flex items-center gap-2">
            <div className="grid flex-1 gap-2">
              <Label htmlFor="edit-message-input" className="sr-only">
                Message
              </Label>
              <Input
                id="edit-message-input"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="border-white/10 bg-white/5 text-white"
                autoFocus
              />
            </div>
          </div>

          <DialogFooter className="flex justify-end gap-2">
            <DialogClose asChild>
              <Button
                variant="outline"
                className="border-white/10 bg-transparent text-white hover:bg-white/10"
                type="button"
              >
                Cancel
              </Button>
            </DialogClose>
            <Button
              className="bg-green-600 hover:bg-green-700"
              type="submit"
              disabled={!message.trim()}
            >
              Save Changes
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
