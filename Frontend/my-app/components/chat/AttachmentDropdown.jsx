import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useEffect, useRef, useState } from "react";
import { CirclePlus, X } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";

export default function AttachmentDropdown({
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
        <div className="absolute bottom-20 left-4 z-50 w-fit max-w-[90vw] border border-border bg-popover p-3 text-popover-foreground shadow-lg sm:left-20">
          <div className="mb-2 flex items-center justify-between gap-4">
            <p className="flex items-center gap-2 font-mono text-[9px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
              {preview.length} file{preview.length > 1 ? "s" : ""} selected{" "}
              {uploading && <Spinner className="size-3" />}
            </p>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                clearAllFiles();
              }}
              className="border border-border px-2 py-1 font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
            >
              Clear
            </button>
          </div>

          <div className="flex max-h-[90px] gap-2 overflow-x-auto pb-1">
            {preview.map((item, index) => (
              <div
                key={index}
                className="relative h-[70px] w-[80px] shrink-0 overflow-hidden border border-border bg-secondary"
              >
                <img
                  src={item}
                  alt={`preview-${index}`}
                  className="h-full w-full object-cover grayscale"
                />

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeFile(index);
                  }}
                  className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center bg-foreground text-background transition-opacity hover:opacity-80"
                >
                  <X size={11} />
                </button>
              </div>
            ))}

            <div
              onClick={() => {
                uploadref.current?.click();
              }}
              className="flex h-[70px] w-20 shrink-0 cursor-pointer items-center justify-center gap-1 border border-dashed border-border font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
            >
              Add <CirclePlus size={13} />
            </div>
          </div>
        </div>
      )}

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <span className="cursor-pointer">{open}</span>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          {config?.map((item) => {
            return (
              <DropdownMenuGroup
                key={item.name}
                onClick={() => {
                  uploadref.current?.click();
                }}
                className="flex cursor-pointer items-center"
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
