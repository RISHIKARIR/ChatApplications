import { useEffect, useRef, useState } from "react";

export function useImageUpload(initialImage = null) {
  const [preview, setPreview] = useState(initialImage);
  const [File, setFile] = useState(null);
  const uploadRef = useRef(null);

  useEffect(() => {
    if (initialImage) {
      setPreview(initialImage);
    }
  }, [initialImage]);

  function previewImage(e) {
    const file = e.target?.files?.[0];
    if (!file) return;

    const previewUrl = URL.createObjectURL(file);
    setPreview(previewUrl);
    setFile(file);
  }

  function removeImage() {
    setPreview(null);
    setFile(null);
    if (uploadRef.current) {
      uploadRef.current.value = "";
    }
  }

  return { preview, File, uploadRef, previewImage, removeImage };
}