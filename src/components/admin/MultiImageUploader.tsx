"use client";
import { useState } from "react";
import Image from "next/image";
import { Upload, X, Loader2 } from "lucide-react";

type MultiImageUploaderProps = {
  folder: "projects" | "experiences" | "certificates";
  images: string[];
  onChange: (images: string[]) => void;
  maxImages?: number;
  label?: string;
};

export default function MultiImageUploader({
  folder,
  images,
  onChange,
  maxImages = 12,
  label = "Image gallery",
}: MultiImageUploaderProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    if (images.length + files.length > maxImages) {
      setError(`Maximum ${maxImages} images. You already have ${images.length}.`);
      e.target.value = "";
      return;
    }

    setLoading(true);
    setError("");

    const uploadedUrls: string[] = [];

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const formData = new FormData();
        formData.append("file", file);
        formData.append("folder", folder);

        const res = await fetch("/api/admin/upload", {
          method: "POST",
          body: formData,
        });

        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.error || `Failed to upload "${file.name}"`);
        }
        if (data.url) {
          uploadedUrls.push(data.url);
        }
      }

      onChange([...images, ...uploadedUrls]);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An error occurred while uploading");
    } finally {
      setLoading(false);
      e.target.value = "";
    }
  }

  function removeImage(indexToRemove: number) {
    onChange(images.filter((_, idx) => idx !== indexToRemove));
  }

  return (
    <div className="img-uploader-field">
      <div className="img-uploader-header">
        <label className="f-label">
          {label} ({images.length}/{maxImages})
        </label>
        {images.length > 0 && (
          <button
            type="button"
            className="btn-text-danger"
            onClick={() => onChange([])}
            title="Remove all additional images"
          >
            Remove all
          </button>
        )}
      </div>

      <div className="img-uploader-box">
        {images.length < maxImages && (
          <label className={`upload-dropzone ${loading ? "uploading" : ""}`}>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              multiple
              disabled={loading}
              onChange={handleFileSelect}
              className="sr-only"
            />
            {loading ? (
              <span className="upload-dropzone-inner">
                <Loader2 className="spin-icon" size={20} />
                <span>Uploading...</span>
              </span>
            ) : (
              <span className="upload-dropzone-inner">
                <Upload size={20} />
                <span>Click to upload images (max 5MB)</span>
              </span>
            )}
          </label>
        )}

        {error && (
          <p className="err" role="alert">
            {error}
          </p>
        )}

        {images.length > 0 && (
          <div className="img-preview-grid">
            {images.map((url, idx) => (
              <div key={`${url}-${idx}`} className="img-preview-item">
                <Image
                  src={url}
                  alt={`Demo image ${idx + 1}`}
                  width={140}
                  height={90}
                  className="img-preview-thumb"
                  unoptimized
                />
                <button
                  type="button"
                  className="img-remove-btn"
                  onClick={() => removeImage(idx)}
                  aria-label={`Remove image ${idx + 1}`}
                  title="Remove this image"
                >
                  <X size={14} />
                </button>
                <span className="img-index-tag">#{idx + 1}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

