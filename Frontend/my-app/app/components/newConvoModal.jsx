"use client";

import React, { useContext, useState } from "react";
import { ModalContext } from "../context/modalContext";
import { toast } from "sonner";
import { Apifetch } from "@/lib/apifetch";
import { Spinner } from "@/components/ui/spinner";
import { X } from "lucide-react";

function NewConvoModal() {
  const { isOpen, CloseModal } = useContext(ModalContext);
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  async function addNewUser(e) {
    e.preventDefault();

    if (email.trim() === "") {
      toast.error("Email cannot be empty");
      return;
    }

    try {
      setSubmitting(true);
      const response = await Apifetch("user/conversations", {
        method: "POST",
        body: JSON.stringify({ email: email.trim() }),
      });

      const data = await response.json();

      if (!response.ok) {
        toast.error(data.message || "Failed to start conversation");
        return;
      }

      toast.success(data.message || "Conversation started successfully");
      setEmail("");
      CloseModal();
    } catch (err) {
      toast.error(err?.message || "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  function handleClose() {
    setEmail("");
    CloseModal();
  }

  return (
    <div
      onClick={handleClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[440px] overflow-hidden border border-border bg-background text-foreground shadow-2xl shadow-black/50"
      >
        <div className="border-b border-border px-6 py-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
                New direct message
              </p>

              <h2 className="mt-2 text-lg font-medium tracking-tight">
                Start a conversation
              </h2>

              <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
                Enter the user&apos;s email address to add them to your chat
                list.
              </p>
            </div>

            <button
              type="button"
              onClick={handleClose}
              className="flex h-8 w-8 shrink-0 items-center justify-center border border-border text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
            >
              <X size={14} />
            </button>
          </div>
        </div>

        <form className="px-6 py-5" onSubmit={addNewUser}>
          <label
            htmlFor="new-conversation-email"
            className="mb-2 block font-mono text-[9px] font-medium uppercase tracking-[0.16em] text-muted-foreground"
          >
            User email
          </label>

          <input
            id="new-conversation-email"
            type="email"
            placeholder="example@email.com"
            className="h-11 w-full border border-border bg-transparent px-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/50 focus:border-foreground"
            onChange={(e) => setEmail(e.target.value)}
            value={email}
            autoFocus
          />

          <div className="mt-6 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={handleClose}
              className="h-10 border border-border px-4 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting || email.trim() === ""}
              className="flex h-10 items-center gap-2 bg-foreground px-4 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-background transition-colors hover:bg-foreground/90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {submitting ? (
                <>
                  <Spinner className="size-3.5" /> Adding...
                </>
              ) : (
                "Add user"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default NewConvoModal;
