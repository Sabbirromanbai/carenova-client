"use client";
import { useRef, useState } from "react";
import { ImagePlus, Link2, RefreshCw, Trash2, UploadCloud } from "lucide-react";
import { toast } from "sonner";
import { inputCls, labelCls } from "@/components/ui";
import { api, errMsg } from "@/lib/api";

const MAX_BYTES = 12 * 1024 * 1024; // original; compressed before upload
const ACCEPTED = ["image/jpeg", "image/png", "image/webp", "image/gif"];

interface UploadResult {
  url: string;
  displayUrl?: string;
  deleteUrl?: string | null;
  thumbUrl?: string | null;
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Could not read the selected file."));
    reader.readAsDataURL(file);
  });
}


/** Resize to max 512px JPEG (~40-80 KB) so upload is fast on mobile data. */
async function compressImage(file: File): Promise<string> {
  if (file.type === "image/gif" && file.size < 1024 * 1024) return readAsDataUrl(file);
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 512 / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bmp.width * scale));
    canvas.height = Math.max(1, Math.round(bmp.height * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) return readAsDataUrl(file);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.82);
  } catch {
    return readAsDataUrl(file);
  }
}

/**
 * Reusable profile-photo picker: uploads to ImgBB through the CareNova API
 * (POST /api/upload/image) and always keeps a manual URL-paste fallback, so
 * the form still works when uploads are not configured on the server yet.
 */
export default function ImageUpload({
  value,
  onChange,
  label = "Profile photo (optional)",
}: {
  value: string;
  onChange: (url: string) => void;
  label?: string;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [localPreview, setLocalPreview] = useState("");
  const [imgError, setImgError] = useState(false);

  const preview = localPreview || value.trim();

  const pick = () => fileRef.current?.click();

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow re-picking the same file
    if (!file) return;
    if (!ACCEPTED.includes(file.type)) {
      toast.warning("Please choose a JPG, PNG, WebP or GIF image.");
      return;
    }
    if (file.size > MAX_BYTES) {
      toast.warning("Image is too large. Maximum size is 12 MB.");
      return;
    }
    setImgError(false);
    setLocalPreview(URL.createObjectURL(file));
    setUploading(true);
    try {
      const dataUrl = await compressImage(file);
      const upload = () =>
        api<UploadResult>("/api/upload/image", {
          method: "POST",
          auth: false, // register page uploads before login; endpoint is rate-limited
          timeoutMs: 20000,
          body: { image: dataUrl, name: file.name },
        });
      let data: UploadResult;
      try {
        data = await upload();
      } catch {
        data = await upload(); // one automatic retry
      }
      onChange(data.url);
      setLocalPreview("");
      toast.success("Photo uploaded successfully.");
    } catch (err) {
      setLocalPreview("");
      toast.error(errMsg(err, "Photo upload failed. You can paste an image URL instead."));
    } finally {
      setUploading(false);
    }
  };

  const remove = () => {
    onChange("");
    setLocalPreview("");
    setImgError(false);
  };

  return (
    <div>
      <label className={labelCls}>{label}</label>
      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        onChange={onFile}
        aria-label="Choose a profile photo to upload"
      />
      <div className="group flex items-center gap-3.5 rounded-2xl bg-violet-50/80 p-3 ring-1 ring-violet-200 transition hover:ring-violet-400">
        <span className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-violet-600 to-pink-500 text-white ring-1 ring-violet-200">
          {preview && !imgError ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={preview}
              src={preview}
              alt="Profile photo preview"
              className="fade-up h-full w-full object-cover"
              onError={() => setImgError(true)}
            />
          ) : (
            <ImagePlus className="float-slow h-7 w-7" />
          )}
          {uploading && (
            <span className="absolute inset-0 flex items-center justify-center bg-[#171233]/55" role="status" aria-label="Uploading photo">
              <span
                className="h-8 w-8 animate-spin rounded-full"
                style={{
                  background:
                    "conic-gradient(from 0deg, transparent 0%, #60a5fa 30%, #a78bfa 60%, #f472b6 85%, transparent 100%)",
                  WebkitMask:
                    "radial-gradient(farthest-side, transparent calc(100% - 3px), #000 calc(100% - 2px))",
                  mask: "radial-gradient(farthest-side, transparent calc(100% - 3px), #000 calc(100% - 2px))",
                  animationDuration: "1.1s",
                }}
              />
            </span>
          )}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={pick}
              disabled={uploading}
              className="grad-btn flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-extrabold text-white disabled:opacity-60"
            >
              {value ? <RefreshCw className="h-3.5 w-3.5" /> : <UploadCloud className="h-3.5 w-3.5" />}
              {uploading ? "Uploading…" : value ? "Change photo" : "Upload photo"}
            </button>
            {value && !uploading && (
              <button
                type="button"
                onClick={remove}
                className="flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-extrabold text-rose-600 ring-1 ring-rose-200 transition hover:-translate-y-0.5 hover:bg-rose-50"
              >
                <Trash2 className="h-3.5 w-3.5" /> Remove
              </button>
            )}
          </div>
          <p className="mt-1.5 text-[11px] font-semibold leading-relaxed text-[#6b5f96]">
            {uploading
              ? "Uploading your photo…"
              : "JPG, PNG, WebP or GIF — auto-compressed for fast upload."}
          </p>
        </div>
      </div>
      <div className="relative mt-2.5">
        <Link2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-violet-500" />
        <input
          value={value}
          onChange={(e) => {
            setImgError(false);
            onChange(e.target.value);
          }}
          placeholder="…or paste an image URL (https://i.ibb.co/…)"
          className={`${inputCls} pl-10`}
          aria-label="Or paste an image URL"
        />
      </div>
    </div>
  );
}
