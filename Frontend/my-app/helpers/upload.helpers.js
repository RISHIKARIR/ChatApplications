import { Apifetch } from "@/lib/apifetch";

export async function uploadMediaFiles(files) {
  if (files.length === 0) return [];

  try {
    const formdata = new FormData();

    files.forEach((file) => {
      formdata.append("files", file);
    });

    const response = await Apifetch("user/media/uploadMedia", {
      method: "POST",
      body: formdata,
    });

    if (!response.ok) {
      console.error("Upload failed with status:", response.status);
      return [];
    }

    const data = await response.json();
    return data;
  } catch (err) {
    console.error("Upload error:", err);
    return [];
  }
}
