import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useEffect, useRef, useState } from "react";
import { CirclePlus, X } from "lucide-react";
import { Spinner } from "../components/ui/spinner";

export default function Dropdown({
  open,
  config,
  selectedConversation,
  setFiles,
  uploading,
  openfile,
}) {
  const uploadref = useRef(null);
  const [preview, setPreview] = useState([]);

  useEffect(() => {
    if (openfile === false) {
      setPreview([]);
    }
  }, [selectedConversation, openfile]);

  const previewFile = (e) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    const filesArray = Array.from(fileList);

    const newPreviews = filesArray.map((file) => URL.createObjectURL(file));

    setPreview((prev) => [...prev, ...newPreviews]);
    setFiles((prev) => [...prev, ...filesArray]);

    // Reset input so re-selecting the same file triggers onChange
    e.target.value = "";
  };

  const removeFile = (indexToRemove) => {
    setPreview((prev) => prev.filter((_, i) => i !== indexToRemove));
    setFiles((prev) => prev.filter((_, i) => i !== indexToRemove));
  };

  const clearAllFiles = () => {
    setPreview([]);
    setFiles([]);
  };

  return (
    <>
      <input
        ref={uploadref}
        type="file"
        multiple
        className="hidden"
        onChange={previewFile}
      />

      {preview?.length > 0 && (
        <div className="absolute bottom-20 left-4 z-50 w-fit max-w-[90vw] rounded-xl border border-gray-200 bg-white p-3 shadow-xl sm:left-20">
          <div className="mb-2 flex items-center justify-between gap-4">
            <p className="flex items-center gap-2 text-xs font-medium text-gray-700">
              {preview.length} file{preview.length > 1 ? "s" : ""} selected{" "}
              {uploading && <Spinner className="size-3" />}
            </p>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                clearAllFiles();
              }}
              className="rounded-md px-2 py-1 text-xs font-medium text-red-500 hover:bg-red-50"
            >
              Clear
            </button>
          </div>

          <div className="flex max-h-[90px] gap-2 overflow-x-auto pb-1">
            {preview.map((item, index) => (
              <div
                key={index}
                className="relative h-[70px] w-[80px] shrink-0 overflow-hidden rounded-lg border border-gray-200 bg-gray-100"
              >
                <img
                  src={item}
                  alt={`preview-${index}`}
                  className="h-full w-full object-cover"
                />

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeFile(index);
                  }}
                  className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/60 text-xs text-white hover:bg-black"
                >
                  <X size={12} />
                </button>
              </div>
            ))}

            <div
              onClick={() => {
                uploadref.current?.click();
              }}
              className="flex h-[70px] w-20 shrink-0 cursor-pointer items-center justify-center gap-1 rounded-lg border border-gray-200 bg-gray-100 text-xs font-bold text-gray-700 hover:bg-gray-200"
            >
              Add <CirclePlus size={14} />
            </div>
          </div>
        </div>
      )}

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <span className="cursor-pointer">{open}</span>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="bg-[#1f1f1f] text-white">
          {config?.map((item) => {
            return (
              <DropdownMenuGroup
                key={item.name}
                onClick={() => {
                  uploadref.current?.click();
                }}
                className="flex cursor-pointer items-center text-white hover:bg-white/10"
              >
                <DropdownMenuItem className="cursor-pointer">
                  {item.icon}
                  <span className="ml-2">{item.name}</span>
                </DropdownMenuItem>
              </DropdownMenuGroup>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}
