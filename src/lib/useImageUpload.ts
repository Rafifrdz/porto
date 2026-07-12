import { useState, useCallback } from "react";
import imageCompression from "browser-image-compression";
import { supabase } from "@/lib/supabase";

// ─── Types ────────────────────────────────────────────────────────────────────

export type UploadStatus = "idle" | "compressing" | "uploading" | "done" | "error";

export const UPLOAD_STATUS_TEXT: Record<UploadStatus, string> = {
  idle: "",
  compressing: "Mengompres...",
  uploading: "Mengupload...",
  done: "Selesai",
  error: "Gagal",
};

const ACCEPTED_FORMATS = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
const ACCEPTED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp"];

// ─── Helper: Convert compressed File to WebP via Canvas ───────────────────────

async function convertToWebP(file: File): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      URL.revokeObjectURL(url);
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;

      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("Canvas context tidak tersedia."));
        return;
      }

      ctx.drawImage(img, 0, 0);
      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error("Gagal mengkonversi gambar ke WebP."));
          }
        },
        "image/webp",
        0.85 // quality 85%
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Gagal membaca file gambar."));
    };

    img.src = url;
  });
}

// ─── Helper: Generate unique filename ────────────────────────────────────────

function generateUniqueFileName(originalName: string): string {
  const baseName = originalName
    .replace(/\.[^/.]+$/, "") // remove extension
    .replace(/[^a-zA-Z0-9-_]/g, "-") // sanitize
    .toLowerCase()
    .slice(0, 40); // max 40 chars for base

  const timestamp = Date.now();
  const randomId = Math.random().toString(36).slice(2, 8);
  return `${timestamp}-${randomId}-${baseName}.webp`;
}

// ─── Custom Hook ─────────────────────────────────────────────────────────────

interface UseImageUploadReturn {
  uploadStatus: UploadStatus;
  uploadStatusText: string;
  errorMessage: string | null;
  uploadImage: (file: File, bucket?: string) => Promise<string | null>;
  resetUploadState: () => void;
}

/**
 * Reusable hook untuk compress, convert WebP, lalu upload ke Supabase Storage.
 *
 * Pipeline:
 *   validate → compress (web worker) → convert WebP → upload Supabase → return public URL
 *
 * @example
 * const { uploadImage, uploadStatus, uploadStatusText, errorMessage } = useImageUpload();
 * const url = await uploadImage(file);
 */
export function useImageUpload(): UseImageUploadReturn {
  const [uploadStatus, setUploadStatus] = useState<UploadStatus>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const resetUploadState = useCallback(() => {
    setUploadStatus("idle");
    setErrorMessage(null);
  }, []);

  const uploadImage = useCallback(
    async (file: File, bucket = "project-images"): Promise<string | null> => {
      // ── 1. Validate format ───────────────────────────────────────────────
      const isValidMime = ACCEPTED_FORMATS.includes(file.type.toLowerCase());
      const fileExt = `.${file.name.split(".").pop()?.toLowerCase()}`;
      const isValidExt = ACCEPTED_EXTENSIONS.includes(fileExt);

      if (!isValidMime || !isValidExt) {
        const msg = `Format tidak didukung: "${file.name}". Hanya file JPG, JPEG, PNG, atau WebP yang diperbolehkan.`;
        setErrorMessage(msg);
        setUploadStatus("error");
        alert(msg);
        return null;
      }

      try {
        setErrorMessage(null);

        // ── 2. Compress dengan browser-image-compression (web worker) ────
        setUploadStatus("compressing");

        const compressionOptions = {
          maxSizeMB: 0.5,           // target max 500 KB
          maxWidthOrHeight: 1920,   // resize jika lebih besar dari ini
          useWebWorker: true,       // jalan di web worker, tidak block UI
          fileType: "image/webp",   // compress langsung ke webp (jika didukung library)
        };

        let compressedFile: File;
        try {
          compressedFile = await imageCompression(file, compressionOptions);
        } catch {
          // Fallback: compress tanpa web worker jika gagal (misal env tidak support)
          compressedFile = await imageCompression(file, {
            ...compressionOptions,
            useWebWorker: false,
          });
        }

        // ── 3. Convert ke WebP via Canvas (pastikan format WebP) ─────────
        // browser-image-compression kadang tetap output format asli jika browser
        // tidak support webp output — canvas toBlob lebih reliable.
        let webpBlob: Blob;
        if (compressedFile.type === "image/webp") {
          webpBlob = compressedFile;
        } else {
          webpBlob = await convertToWebP(compressedFile);
        }

        // ── 4. Buat File object dengan nama unik ─────────────────────────
        const uniqueFileName = generateUniqueFileName(file.name);
        const webpFile = new File([webpBlob], uniqueFileName, {
          type: "image/webp",
        });

        // ── 5. Upload ke Supabase Storage ────────────────────────────────
        setUploadStatus("uploading");

        const { error: uploadError } = await supabase.storage
          .from(bucket)
          .upload(uniqueFileName, webpFile, {
            contentType: "image/webp",
            upsert: false,
          });

        if (uploadError) throw uploadError;

        // ── 6. Ambil public URL ──────────────────────────────────────────
        const { data } = supabase.storage.from(bucket).getPublicUrl(uniqueFileName);

        setUploadStatus("done");

        // Reset ke idle setelah sebentar agar UI dapat menampilkan "Selesai"
        setTimeout(() => setUploadStatus("idle"), 1500);

        return data.publicUrl;
      } catch (error: unknown) {
        const msg =
          error instanceof Error
            ? error.message
            : "Terjadi kesalahan saat upload gambar.";
        console.error("[useImageUpload] Error:", error);
        setErrorMessage(msg);
        setUploadStatus("error");
        alert(`Upload gagal: ${msg}\n\nPastikan bucket "${bucket}" sudah ada dan bersifat Public.`);
        return null;
      }
    },
    []
  );

  return {
    uploadStatus,
    uploadStatusText: UPLOAD_STATUS_TEXT[uploadStatus],
    errorMessage,
    uploadImage,
    resetUploadState,
  };
}
