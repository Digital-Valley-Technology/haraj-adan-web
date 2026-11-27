/**
 * Shrinks a photo before it is uploaded with an ad.
 *
 * Phone/camera photos are often 3–8 MB each; uploading several of them on a
 * slow connection made posting an ad take minutes. Ads are shown at most
 * ~1600px wide, so the photo is resized to fit MAX_DIMENSION and re-encoded as
 * JPEG (same limits the mobile app uses).
 *
 * Never throws: if the browser can't decode the file (e.g. HEIC outside
 * Safari) or the result isn't smaller, the original file is returned.
 */
const MAX_DIMENSION = 1600;
const JPEG_QUALITY = 0.8;
// Small files that already fit are left alone (re-encoding would only lose quality).
const SKIP_BELOW_BYTES = 300 * 1024;

const loadImage = async (file) => {
  if (typeof createImageBitmap === "function") {
    // 'from-image' applies the EXIF rotation so portrait photos stay upright.
    return createImageBitmap(file, { imageOrientation: "from-image" });
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return img;
  } finally {
    URL.revokeObjectURL(url);
  }
};

export async function compressImage(file) {
  try {
    if (!file?.type?.startsWith("image/") || file.type === "image/gif") {
      return file; // not a photo, or animated — keep as is
    }

    const image = await loadImage(file);
    const width = image.width;
    const height = image.height;
    const scale = Math.min(1, MAX_DIMENSION / Math.max(width, height));

    if (scale === 1 && file.size <= SKIP_BELOW_BYTES) {
      image.close?.();
      return file;
    }

    const canvas = document.createElement("canvas");
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    const ctx = canvas.getContext("2d");
    // JPEG has no transparency — paint white behind PNGs with alpha.
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    image.close?.();

    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", JPEG_QUALITY)
    );
    if (!blob || blob.size >= file.size) return file;

    const baseName = (file.name || "photo").replace(/\.[^.]+$/, "");
    return new File([blob], `${baseName}.jpg`, {
      type: "image/jpeg",
      lastModified: Date.now(),
    });
  } catch (err) {
    console.warn("Image compression skipped:", err);
    return file;
  }
}

export const compressImages = (files) => Promise.all(files.map(compressImage));
