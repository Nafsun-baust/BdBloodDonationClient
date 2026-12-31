export async function uploadImageToImgbb(imageFile: File): Promise<string> {
  const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
  if (!apiKey) {
    throw new Error("ImgBB API key is not configured");
  }

  if (!imageFile.type.startsWith("image/")) {
    throw new Error("Please select a valid image file (JPG, PNG, WEBP)");
  }

  if (imageFile.size > 5 * 1024 * 1024) {
    throw new Error("Image size must be under 5 MB");
  }

  const formData = new FormData();
  formData.append("image", imageFile);

  const response = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw new Error("Image upload failed. Please try again.");
  }

  const data = await response.json();
  if (data.success && data.data?.url) {
    return data.data.url as string;
  }

  throw new Error(data.error?.message || "Image upload failed");
}
