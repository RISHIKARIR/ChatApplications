import React, { useState } from "react";
import { X, ChevronLeft, ChevronRight } from "lucide-react";

function ImageShowModal({
  setOpenImage,
  openImage,
  imageDetails,
  setImageDetails,
}) {
  const [currentIndex, setCurrentIndex] = useState(0);

  if (!openImage || !imageDetails || imageDetails.length === 0) return null;

  const currentImage = imageDetails[currentIndex] || imageDetails[0];

  function handleClose() {
    setOpenImage(false);
    setCurrentIndex(0);
    if (setImageDetails) setImageDetails(null);
  }

  function handlePrev(e) {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : imageDetails.length - 1));
  }

  function handleNext(e) {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev < imageDetails.length - 1 ? prev + 1 : 0));
  }

  return (
    <div
      onClick={handleClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-4 backdrop-blur-sm"
    >
      <button
        type="button"
        onClick={handleClose}
        className="absolute right-6 top-6 z-50 flex h-9 w-9 items-center justify-center border border-border text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
      >
        <X size={18} />
      </button>

      {imageDetails.length > 1 && (
        <>
          <button
            type="button"
            onClick={handlePrev}
            className="absolute left-4 z-50 flex h-9 w-9 items-center justify-center border border-border text-muted-foreground transition-colors hover:border-foreground hover:text-foreground sm:left-6"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            onClick={handleNext}
            className="absolute right-4 z-50 flex h-9 w-9 items-center justify-center border border-border text-muted-foreground transition-colors hover:border-foreground hover:text-foreground sm:right-6"
          >
            <ChevronRight size={18} />
          </button>
        </>
      )}

      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] max-w-[90vw] flex-col items-center justify-center"
      >
        {currentImage?.url && (
          <img
            src={currentImage.url}
            alt="Expanded view"
            className="max-h-[80vh] max-w-full border border-border object-contain grayscale"
          />
        )}

        {imageDetails.length > 1 && (
          <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
            {currentIndex + 1} / {imageDetails.length}
          </p>
        )}
      </div>
    </div>
  );
}

export default ImageShowModal;
