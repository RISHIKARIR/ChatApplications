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
      <ul className="space-y-9">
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
                <div className="flex max-w-[70%] items-start gap-3">
                  <div className="order-2 mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#d8d0b8] text-xs font-black uppercase text-black ring-1 ring-white/10">
                    {user?.name?.charAt(0) || "U"}
                  </div>

                  <div className="order-1">
                    <p className="mb-1 text-right text-[10px] font-bold uppercase text-white/90">
                      YOU{" "}
                      <span className="ml-1 text-zinc-400">
                        {item.createdAt
                          ? new Date(item.createdAt).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : ""}
                      </span>
                    </p>

                    <div className="rounded-md bg-[#d9ded2] px-4 py-3 text-black shadow-md shadow-black/20">
                      {item.isDeleted ? (
                        <p className="italic text-zinc-600">Message Deleted</p>
                      ) : (
                        <div>
                          {hasMedia && (
                            <div className="mb-2 flex flex-wrap gap-2">
                              {item.media.length === 1 ? (
                                <img
                                  src={item.media[0].url}
                                  alt="media"
                                  onClick={() => handleImageModal(item.media)}
                                  className="h-32 w-32 cursor-pointer rounded-md object-cover hover:opacity-90"
                                />
                              ) : (
                                <div
                                  onClick={() => handleImageModal(item.media)}
                                  className="flex cursor-pointer gap-2"
                                >
                                  <img
                                    src={item.media[0].url}
                                    className="h-20 w-20 rounded-md object-cover"
                                    alt="media preview"
                                  />
                                  <div className="flex h-20 w-20 items-center justify-center rounded-md bg-zinc-300 text-xs font-bold text-black">
                                    +{item.media.length - 1} photos
                                  </div>
                                </div>
                              )}
                            </div>
                          )}

                          <div className="flex items-center justify-between gap-2">
                            {item.message && (
                              <p className="break-words text-[12px] font-semibold leading-relaxed text-black">
                                {item.message}
                              </p>
                            )}

                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <button
                                  type="button"
                                  className="p-1 opacity-50 hover:opacity-100"
                                >
                                  <EllipsisVertical size={15} />
                                </button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent className="border border-white/10 bg-[#111111] text-white">
                                <DropdownMenuGroup>
                                  <DropdownMenuItem
                                    onClick={() => handleEditUserMessage(item)}
                                    className="focus:bg-white/10 focus:text-white"
                                  >
                                    <SquarePen className="mr-2 h-4 w-4" /> Edit
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    onClick={() => handleDeleteUserMessage(item)}
                                    className="text-red-500 focus:bg-red-500 focus:text-white"
                                  >
                                    <Trash2 className="mr-2 h-4 w-4" /> Delete
                                  </DropdownMenuItem>
                                </DropdownMenuGroup>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </div>
                      )}

                      <p className="mt-2 text-right text-[9px] font-semibold text-zinc-600">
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
                <div className="flex max-w-[70%] items-start gap-3">
                  {conversationData?.Profile_img ? (
                    <img
                      src={conversationData.Profile_img}
                      alt={conversationData?.chatName || "Avatar"}
                      className="h-10 w-10 shrink-0 rounded-full object-cover text-xl font-bold text-zinc-500"
                    />
                  ) : (
                    <div className="mt-1 hidden h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#d8d0b8] text-xs font-black uppercase text-black ring-1 ring-white/10 sm:flex">
                      {conversationData?.chatName?.charAt(0) || "U"}
                    </div>
                  )}

                  <div>
                    {conversationData?.isGroup && (
                      <p className="mb-1 text-[10px] font-bold uppercase text-white">
                        {item?.sender?.name || "Member"}
                      </p>
                    )}

                    <div className="rounded-md bg-[#e7e5d8] px-4 py-3 text-black shadow-md shadow-black/20">
                      {item.isDeleted ? (
                        <p className="italic text-zinc-600">Message Deleted</p>
                      ) : (
                        <div>
                          {hasMedia && (
                            <div className="mb-2 flex flex-wrap gap-2">
                              {item.media.length === 1 ? (
                                <img
                                  src={item.media[0].url}
                                  alt="media"
                                  onClick={() => handleImageModal(item.media)}
                                  className="h-32 w-32 cursor-pointer rounded-md object-cover hover:opacity-90"
                                />
                              ) : (
                                <div
                                  onClick={() => handleImageModal(item.media)}
                                  className="flex cursor-pointer gap-2"
                                >
                                  <img
                                    src={item.media[0].url}
                                    className="h-20 w-20 rounded-md object-cover"
                                    alt="media preview"
                                  />
                                  <div className="flex h-20 w-20 items-center justify-center rounded-md bg-zinc-300 text-xs font-bold text-black">
                                    +{item.media.length - 1} photos
                                  </div>
                                </div>
                              )}
                            </div>
                          )}

                          {item.message && (
                            <p className="break-words text-[12px] font-semibold leading-relaxed text-black">
                              {item.message}
                            </p>
                          )}

                          <p className="mt-2 text-left text-[9px] font-semibold text-zinc-600">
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
