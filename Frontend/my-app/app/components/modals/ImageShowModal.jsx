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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
    >
      <button
        type="button"
        onClick={handleClose}
        className="absolute right-6 top-6 z-50 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
      >
        <X size={22} />
      </button>

      {imageDetails.length > 1 && (
        <>
          <button
            type="button"
            onClick={handlePrev}
            className="absolute left-6 z-50 rounded-full bg-white/10 p-3 text-white hover:bg-white/20"
          >
            <ChevronLeft size={24} />
          </button>
          <button
            type="button"
            onClick={handleNext}
            className="absolute right-6 z-50 rounded-full bg-white/10 p-3 text-white hover:bg-white/20"
          >
            <ChevronRight size={24} />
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
            className="max-h-[80vh] max-w-full rounded-lg object-contain shadow-2xl"
          />
        )}

        {imageDetails.length > 1 && (
          <p className="mt-3 text-sm font-medium text-white/70">
            {currentIndex + 1} of {imageDetails.length}
          </p>
        )}
      </div>
    </div>
  );
}

export default ImageShowModal;
