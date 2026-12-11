import React, { useContext, useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu-sidebar";
import { SquarePen, Trash2, Trash2Icon, EllipsisVertical } from "lucide-react";
import { EditDialog } from "../../../components/ui/editDialog";
import { AlertDialogDestructive } from "../../../components/ui/deleteDialog";
import { SocketContext } from "../../context/socketContext";

function Messages({
  showChats,
  bottomRef,
  user,
  handleImageModal,
  conversationData,
}) {
  const [open, setOpen] = useState(false);
  const [editMessage, setEditmessage] = useState(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletedMessage, setDeletedMessage] = useState(null);

  const { socketRef } = useContext(SocketContext);

  function handleEditUserMessage(item) {
    setOpen(true);
    setEditmessage(item);
  }

  function handleDeleteUserMessage(item) {
    setDeleteOpen(true);
    setDeletedMessage(item);
  }

  async function deleteMessage() {
    const socket = socketRef.current;
    if (!socket || !deletedMessage) return;

    socket.emit("delete_message", {
      conversation_id: deletedMessage.conversation_id,
      deletedMessage,
    });
  }

  return (
    <div>
      <ul className="space-y-8">
        {showChats?.data?.map((item) => {
          const isSender = Number(user?.id) === Number(item.senderId);
          const hasMedia = item.media && item.media.length > 0;

          return (
            <li
              ref={bottomRef}
              key={item.id}
              className={`flex ${isSender ? "justify-end" : "justify-start"}`}
            >
              {isSender ? (
                <div className="flex max-w-[72%] items-start gap-3">
                  <div className="order-2 mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center border border-border bg-secondary font-mono text-[10px] font-semibold uppercase">
                    {user?.name?.charAt(0) || "U"}
                  </div>

                  <div className="order-1 flex flex-col items-end">
                    <p className="mb-1.5 flex items-center gap-2 font-mono text-[9px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                      You
                      <span className="text-muted-foreground/60">
                        {item.createdAt
                          ? new Date(item.createdAt).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : ""}
                      </span>
                    </p>

                    <div className="border border-foreground bg-foreground px-4 py-3 text-background">
                      {item.isDeleted ? (
                        <p className="text-xs italic opacity-60">Message Deleted</p>
                      ) : (
                        <div>
                          {hasMedia && (
                            <div className="mb-2 flex flex-wrap gap-2">
                              {item.media.length === 1 ? (
                                <img
                                  src={item.media[0].url}
                                  alt="media"
                                  onClick={() => handleImageModal(item.media)}
                                  className="h-32 w-32 cursor-pointer border border-background/20 object-cover opacity-95 hover:opacity-100"
                                />
                              ) : (
                                <div
                                  onClick={() => handleImageModal(item.media)}
                                  className="flex cursor-pointer gap-2"
                                >
                                  <img
                                    src={item.media[0].url}
                                    className="h-20 w-20 border border-background/20 object-cover"
                                    alt="media preview"
                                  />
                                  <div className="flex h-20 w-20 items-center justify-center border border-background/20 font-mono text-[10px] font-medium uppercase tracking-[0.1em]">
                                    +{item.media.length - 1}
                                  </div>
                                </div>
                              )}
                            </div>
                          )}

                          <div className="flex items-center justify-between gap-3">
                            {item.message && (
                              <p className="break-words text-xs leading-relaxed">
                                {item.message}
                              </p>
                            )}

                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <button
                                  type="button"
                                  className="p-1 opacity-40 transition-opacity hover:opacity-100"
                                >
                                  <EllipsisVertical size={14} />
                                </button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent>
                                <DropdownMenuGroup>
                                  <DropdownMenuItem
                                    onClick={() => handleEditUserMessage(item)}
                                  >
                                    <SquarePen className="mr-2 h-4 w-4" /> Edit
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    variant="destructive"
                                    onClick={() => handleDeleteUserMessage(item)}
                                  >
                                    <Trash2 className="mr-2 h-4 w-4" /> Delete
                                  </DropdownMenuItem>
                                </DropdownMenuGroup>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </div>
                      )}

                      <p className="mt-2 text-right font-mono text-[8px] uppercase tracking-[0.14em] opacity-50">
                        <span>
                          {item.isSeen
                            ? "seen"
                            : item.isDelivered
                            ? "Delivered"
                            : "Sent"}
                        </span>
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex max-w-[72%] items-start gap-3">
                  {conversationData?.Profile_img ? (
                    <img
                      src={conversationData.Profile_img}
                      alt={conversationData?.chatName || "Avatar"}
                      className="h-8 w-8 shrink-0 border border-border object-cover grayscale"
                    />
                  ) : (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center border border-border bg-secondary font-mono text-[10px] font-semibold uppercase">
                      {conversationData?.chatName?.charAt(0) || "U"}
                    </div>
                  )}

                  <div className="min-w-0">
                    {conversationData?.isGroup && (
                      <p className="mb-1.5 font-mono text-[9px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                        {item?.sender?.name || "Member"}
                      </p>
                    )}

                    <div className="border border-border bg-card px-4 py-3 text-card-foreground">
                      {item.isDeleted ? (
                        <p className="text-xs italic text-muted-foreground">
                          Message Deleted
                        </p>
                      ) : (
                        <div>
                          {hasMedia && (
                            <div className="mb-2 flex flex-wrap gap-2">
                              {item.media.length === 1 ? (
                                <img
                                  src={item.media[0].url}
                                  alt="media"
                                  onClick={() => handleImageModal(item.media)}
                                  className="h-32 w-32 cursor-pointer border border-border object-cover grayscale hover:grayscale-0"
                                />
                              ) : (
                                <div
                                  onClick={() => handleImageModal(item.media)}
                                  className="flex cursor-pointer gap-2"
                                >
                                  <img
                                    src={item.media[0].url}
                                    className="h-20 w-20 border border-border object-cover grayscale"
                                    alt="media preview"
                                  />
                                  <div className="flex h-20 w-20 items-center justify-center border border-border bg-secondary font-mono text-[10px] font-medium uppercase tracking-[0.1em]">
                                    +{item.media.length - 1}
                                  </div>
                                </div>
                              )}
                            </div>
                          )}

                          {item.message && (
                            <p className="break-words text-xs leading-relaxed">
                              {item.message}
                            </p>
                          )}

                          <p className="mt-2 text-left font-mono text-[8px] uppercase tracking-[0.14em] text-muted-foreground">
                            {item.createdAt
                              ? new Date(item.createdAt).toLocaleTimeString([], {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })
                              : ""}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </li>
          );
        })}

        <EditDialog
          open={open}
          setOpen={setOpen}
          editMessage={editMessage}
          setEditmessage={setEditmessage}
        />

        <AlertDialogDestructive
          open={deleteOpen}
          setOpen={setDeleteOpen}
          deletedMessage={deletedMessage}
          onconfirm={deleteMessage}
          title={"Delete Message?"}
          message={
            "This will permanently delete this Message from this conversation for Everyone."
          }
          icon={<Trash2Icon />}
          confirmMessage={"Delete"}
        />
      </ul>
    </div>
  );
}

export default Messages;
