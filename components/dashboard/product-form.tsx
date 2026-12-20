"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  FileUp,
  Image as ImageIcon,
  ImageOff,
  Info,
  Loader2,
  Save,
  UploadCloud,
} from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import type { Product } from "@/lib/types";
import { cn } from "@/lib/utils";
import { PageLoader } from "@/components/pixel-loader";

const CATEGORIES = [
  "Website Templates",
  "UI Kits",
  "Source Code",
  "Graphics & Illustrations",
  "E-books",
  "Presentation Templates",
  "Icons & Fonts",
  "3D Assets",
  "Audio & Music",
  "Marketing Tools",
];

const FILE_TYPES = ["zip", "pdf", "fig", "psd", "ai", "sketch", "rar", "mp4", "mp3", "other"];

const ACCEPTED =
  ".zip,.rar,.7z,.pdf,.fig,.psd,.ai,.sketch,.mp4,.mp3,.wav,.epub,.pptx,.docx";

interface ProductFormState {
  name: string;
  category: string;
  shortDescription: string;
  description: string;
  thumbnail: string;
  previewImages: string;
  tags: string;
  fileType: string;
  fileSize: string;
  regularPrice: string;
  discountPrice: string;
  fileKey: string;
  originalFileName: string;
}

const emptyForm: ProductFormState = {
  name: "",
  category: CATEGORIES[0],
  shortDescription: "",
  description: "",
  thumbnail: "",
  previewImages: "",
  tags: "",
  fileType: "zip",
  fileSize: "",
  regularPrice: "",
  discountPrice: "",
  fileKey: "",
  originalFileName: "",
};

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function splitList(value: string): string[] {
  return value
    .split(/[,\n]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

/** Pulls the first http(s) URL out of pasted text, trimming trailing punctuation. */
function extractFirstUrl(text: string): string {
  const match = text.match(/https?:\/\/[^\s,]+/i);
  if (!match) return "";
  return match[0].replace(/[).;:'"\]}]+$/, "");
}

/** Single-line cleanup for the thumbnail field: text before/after a URL is dropped. */
function cleanThumbnailInput(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (/^https?:\/\/\S+$/i.test(trimmed)) return trimmed;
  return extractFirstUrl(trimmed) || value;
}

/** Multi-line cleanup: each line/comma item keeps only its URL when it contains one. */
function cleanUrlList(text: string): string {
  return text
    .split(/[\n,]/)
    .map((part) => {
      const trimmed = part.trim();
      if (!trimmed) return "";
      return extractFirstUrl(trimmed) || trimmed;
    })
    .filter(Boolean)
    .join("\n");
}

type ImageStatus = "loading" | "ok" | "error";

function ImagePreview({
  url,
  label,
  onStatus,
}: {
  url: string;
  label: string;
  onStatus?: (status: ImageStatus) => void;
}) {
  const [status, setStatus] = useState<ImageStatus>("loading");
  const isHttpUrl = /^https?:\/\//i.test(url);

  return (
    <div className="flex flex-col gap-1">
      <div className="relative h-20 w-28 overflow-hidden rounded-xl border border-border/70 bg-muted/40">
        {!isHttpUrl ? (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1 px-2 text-center">
            <ImageOff className="size-4 text-destructive" />
            <span className="text-[10px] leading-tight font-semibold text-destructive">
              Invalid URL
            </span>
          </div>
        ) : (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={url}
              alt={label}
              onLoad={() => {
                setStatus("ok");
                onStatus?.("ok");
              }}
              onError={() => {
                setStatus("error");
                onStatus?.("error");
              }}
              className={cn(
                "h-full w-full object-cover transition-opacity",
                status === "ok" ? "opacity-100" : "opacity-0"
              )}
            />
            {status === "loading" && (
              <div className="absolute inset-0 flex items-center justify-center">
                <Loader2 className="size-4 animate-spin text-muted-foreground" />
              </div>
            )}
            {status === "error" && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-destructive/10 px-1.5 text-center">
                <ImageOff className="size-4 text-destructive" />
                <span className="text-[10px] leading-tight font-semibold text-destructive">
                  Image failed to load
                </span>
              </div>
            )}
          </>
        )}
      </div>
      <span className="text-[10px] font-medium text-muted-foreground">{label}</span>
    </div>
  );
}

export function ProductForm({ productId }: { productId?: string }) {
  const router = useRouter();
  const editing = Boolean(productId);
  const [form, setForm] = useState<ProductFormState>(emptyForm);
  const [loading, setLoading] = useState(editing);
  const [loadError, setLoadError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [existingStatus, setExistingStatus] = useState<string>("");
  const [thumbStatus, setThumbStatus] = useState<ImageStatus | "idle">("idle");

  const update = useCallback(
    (key: keyof ProductFormState, value: string) =>
      setForm((prev) => ({ ...prev, [key]: value })),
    []
  );

  const handleThumbnailChange = useCallback(
    (value: string) => {
      const cleaned = cleanThumbnailInput(value);
      update("thumbnail", cleaned);
      setThumbStatus(
        !cleaned.trim() ? "idle" : /^https?:\/\//i.test(cleaned.trim()) ? "loading" : "idle"
      );
    },
    [update]
  );

  function handleThumbnailPaste(e: React.ClipboardEvent<HTMLInputElement>) {
    const text = e.clipboardData.getData("text");
    const url = extractFirstUrl(text);
    if (!url) return;
    // Replace the whole field with just the URL, even if the clipboard had extra text.
    e.preventDefault();
    update("thumbnail", url);
    setThumbStatus("loading");
  }

  function handlePreviewPaste(e: React.ClipboardEvent<HTMLTextAreaElement>) {
    const text = e.clipboardData.getData("text");
    const cleaned = cleanUrlList(text);
    if (!cleaned || cleaned === text.trim()) return;
    e.preventDefault();
    const target = e.currentTarget;
    const start = target.selectionStart ?? target.value.length;
    const end = target.selectionEnd ?? target.value.length;
    const before = target.value.slice(0, start);
    const after = target.value.slice(end);
    const prefix = before && !/[\n,]\s*$/.test(before) ? "\n" : "";
    const suffix = after && !/^\s*[\n,]/.test(after) ? "\n" : "";
    update("previewImages", `${before}${prefix}${cleaned}${suffix}${after}`);
  }

  useEffect(() => {
    if (!productId) return;
    let active = true;
    apiFetch<Product>(`/seller/products/${productId}`)
      .then((res) => {
        if (!active) return;
        const p = res.data;
        setForm({
          name: p.name || "",
          category: p.category || CATEGORIES[0],
          shortDescription: p.shortDescription || "",
          description: p.description || "",
          thumbnail: p.thumbnail || "",
          previewImages: (p.previewImages || []).join("\n"),
          tags: (p.tags || []).join(", "),
          fileType: p.fileType || "zip",
          fileSize: p.fileSize || "",
          regularPrice: String(p.regularPrice ?? ""),
          discountPrice:
            p.discountPrice === null || p.discountPrice === undefined
              ? ""
              : String(p.discountPrice),
          fileKey: "",
          originalFileName: (p as Product & { originalFileName?: string }).originalFileName || "",
        });
        setExistingStatus(p.status);
        setThumbStatus(
          p.thumbnail && /^https?:\/\//i.test(p.thumbnail.trim()) ? "loading" : "idle"
        );
      })
      .catch((err: any) => {
        if (active) setLoadError(err.message || "Could not load product");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [productId]);

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const maxBytes = 100 * 1024 * 1024;
    if (file.size > maxBytes) {
      toast.error("File is too large. Maximum size is 100MB.");
      return;
    }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await apiFetch<{
        fileKey: string;
        originalFileName: string;
        size: number;
        mimeType: string;
      }>("/uploads/product-file", { method: "POST", body: fd });
      setForm((prev) => ({
        ...prev,
        fileKey: res.data.fileKey,
        originalFileName: res.data.originalFileName,
        fileSize: formatBytes(res.data.size),
      }));
      toast.success("Product file uploaded securely");
    } catch (err: any) {
      toast.error(err.message || "File upload failed");
    } finally {
      setUploading(false);
    }
  }

  function validate(): string {
    if (form.name.trim().length < 3) return "Product name must be at least 3 characters";
    if (form.shortDescription.trim().length < 10)
      return "Short description must be at least 10 characters";
    if (form.description.trim().length < 30)
      return "Full description must be at least 30 characters";
    if (!/^https?:\/\//i.test(form.thumbnail.trim()))
      return "Thumbnail must be a valid image URL starting with http(s)://";
    const previews = splitList(form.previewImages);
    if (previews.length === 0) return "Add at least one preview image URL";
    if (previews.some((url) => !/^https?:\/\//i.test(url)))
      return "All preview image URLs must start with http(s)://";
    if (splitList(form.tags).length === 0) return "Add at least one tag";
    const regular = Number(form.regularPrice);
    if (!Number.isFinite(regular) || regular <= 0)
      return "Regular price must be a positive number";
    if (form.discountPrice !== "") {
      const discount = Number(form.discountPrice);
      if (!Number.isFinite(discount) || discount <= 0)
        return "Discount price must be a positive number";
      if (discount >= regular) return "Discount price must be less than regular price";
    }
    if (!form.fileKey && !editing)
      return "Please upload your digital product file (zip, pdf, fig, psd, etc.)";
    if (!form.fileSize.trim()) return "File size is required — upload a file to auto-fill it";
    return "";
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      toast.error(validationError);
      return;
    }
    setError("");
    setSaving(true);
    const payload: Record<string, unknown> = {
      name: form.name.trim(),
      category: form.category,
      shortDescription: form.shortDescription.trim(),
      description: form.description.trim(),
      thumbnail: form.thumbnail.trim(),
      previewImages: splitList(form.previewImages),
      tags: splitList(form.tags),
      fileType: form.fileType,
      fileSize: form.fileSize.trim(),
      regularPrice: Number(form.regularPrice),
      discountPrice: form.discountPrice === "" ? null : Number(form.discountPrice),
    };
    if (form.fileKey) {
      payload.fileKey = form.fileKey;
      payload.originalFileName = form.originalFileName;
    }
    try {
      const res = await apiFetch<Product>(
        editing ? `/seller/products/${productId}` : "/seller/products",
        { method: editing ? "PATCH" : "POST", body: payload }
      );
      toast.success(res.message || "Product saved successfully");
      router.push("/dashboard/seller/products");
      router.refresh();
    } catch (err: any) {
      const message = err.message || "Could not save product";
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <PageLoader label="Loading product..." />;

  if (loadError) {
    return (
      <div className="pixel-card p-8 text-center">
        <h2 className="text-lg font-bold">Product could not be loaded</h2>
        <p className="mt-2 text-sm text-muted-foreground">{loadError}</p>
        <Link href="/dashboard/seller/products" className="btn-primary mt-5">
          Back to My Products
        </Link>
      </div>
    );
  }

  const thumbnailUrl = form.thumbnail.trim();
  const thumbnailIsHttp = /^https?:\/\//i.test(thumbnailUrl);
  const previewUrls = splitList(form.previewImages);

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {editing && existingStatus !== "Pending" && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-amber-500/30 bg-amber-400/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-300">
          <Info className="mt-0.5 size-4 shrink-0" />
          <p>
            Saving changes to this product will reset its status to{" "}
            <span className="font-bold">Pending</span> so an admin can review the updated
            details before it goes live again.
          </p>
        </div>
      )}

      <div className="pixel-card p-6">
        <h2 className="text-lg font-bold">Basic Information</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Clear names and descriptions help buyers understand exactly what they get.
        </p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="field-label" htmlFor="p-name">
              Product Name
            </label>
            <input
              id="p-name"
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
              placeholder="e.g. Nova SaaS Landing Page Template"
              className="field-input"
            />
          </div>
          <div>
            <label className="field-label" htmlFor="p-category">
              Category
            </label>
            <select
              id="p-category"
              value={form.category}
              onChange={(e) => update("category", e.target.value)}
              className="field-input"
            >
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="field-label" htmlFor="p-fileType">
              File Type
            </label>
            <select
              id="p-fileType"
              value={form.fileType}
              onChange={(e) => update("fileType", e.target.value)}
              className="field-input"
            >
              {FILE_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type.toUpperCase()}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="field-label" htmlFor="p-short">
              Short Description{" "}
              <span className="normal-case opacity-70">(min 10 characters)</span>
            </label>
            <input
              id="p-short"
              value={form.shortDescription}
              onChange={(e) => update("shortDescription", e.target.value)}
              placeholder="One-line summary shown on product cards"
              className="field-input"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="field-label" htmlFor="p-desc">
              Full Description{" "}
              <span className="normal-case opacity-70">(min 30 characters)</span>
            </label>
            <textarea
              id="p-desc"
              value={form.description}
              onChange={(e) => update("description", e.target.value)}
              placeholder="Describe features, what's included, compatibility, license details and how buyers can use it..."
              className="field-textarea min-h-40"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="field-label" htmlFor="p-tags">
              Tags <span className="normal-case opacity-70">(comma separated)</span>
            </label>
            <input
              id="p-tags"
              value={form.tags}
              onChange={(e) => update("tags", e.target.value)}
              placeholder="react, tailwind, landing page, saas"
              className="field-input"
            />
          </div>
        </div>
      </div>

      <div className="pixel-card p-6">
        <h2 className="text-lg font-bold">Media &amp; Preview Images</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Use direct image URLs (https://...). Paste any link or text — the URL is extracted
          automatically. The thumbnail appears on product cards; preview images power the gallery.
        </p>
        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          <div>
            <label className="field-label" htmlFor="p-thumb">
              Thumbnail Image URL
            </label>
            <div className="relative">
              <ImageIcon className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                id="p-thumb"
                value={form.thumbnail}
                onChange={(e) => handleThumbnailChange(e.target.value)}
                onPaste={handleThumbnailPaste}
                placeholder="https://images.unsplash.com/..."
                className={cn(
                  "field-input pl-10",
                  thumbnailUrl && !thumbnailIsHttp && "border-destructive"
                )}
              />
            </div>
            {thumbnailUrl && !thumbnailIsHttp && (
              <p className="mt-1.5 text-xs font-medium text-destructive">
                URL must start with http:// or https://
              </p>
            )}
            {thumbnailIsHttp && thumbStatus === "error" && (
              <p className="mt-1.5 text-xs font-medium text-destructive">
                This link did not load as an image. Use a direct image link — right-click an image
                and choose &quot;Copy image address&quot;.
              </p>
            )}
          </div>
          <div>
            <label className="field-label" htmlFor="p-previews">
              Preview Image URLs{" "}
              <span className="normal-case opacity-70">(one per line or comma separated)</span>
            </label>
            <textarea
              id="p-previews"
              value={form.previewImages}
              onChange={(e) => update("previewImages", e.target.value)}
              onPaste={handlePreviewPaste}
              placeholder={"https://images.unsplash.com/...\nhttps://images.unsplash.com/..."}
              className="field-textarea min-h-28"
            />
          </div>
        </div>
        {(thumbnailUrl || previewUrls.length > 0) && (
          <div className="mt-4">
            <div className="flex flex-wrap gap-3">
              {thumbnailUrl && (
                <ImagePreview
                  key={thumbnailUrl}
                  url={thumbnailUrl}
                  label="Thumbnail"
                  onStatus={setThumbStatus}
                />
              )}
              {previewUrls.slice(0, 5).map((url, index) => (
                <ImagePreview key={`${url}-${index}`} url={url} label={`Preview ${index + 1}`} />
              ))}
            </div>
            {previewUrls.length > 5 && (
              <p className="mt-2 text-xs text-muted-foreground">
                +{previewUrls.length - 5} more preview image(s) will be saved.
              </p>
            )}
          </div>
        )}
      </div>

      <div className="pixel-card p-6">
        <h2 className="text-lg font-bold">Pricing</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <div>
            <label className="field-label" htmlFor="p-regular">
              Regular Price (USD)
            </label>
            <input
              id="p-regular"
              type="number"
              min="0.5"
              step="0.01"
              value={form.regularPrice}
              onChange={(e) => update("regularPrice", e.target.value)}
              placeholder="49"
              className="field-input"
            />
          </div>
          <div>
            <label className="field-label" htmlFor="p-discount">
              Discount Price (USD){" "}
              <span className="normal-case opacity-70">(optional)</span>
            </label>
            <input
              id="p-discount"
              type="number"
              min="0.5"
              step="0.01"
              value={form.discountPrice}
              onChange={(e) => update("discountPrice", e.target.value)}
              placeholder="29"
              className="field-input"
            />
          </div>
          <div className="rounded-2xl bg-muted/50 p-4 text-sm">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">
              You earn (90%)
            </p>
            <p className="mt-1 text-xl font-black text-primary">
              $
              {(
                (Number(form.discountPrice || form.regularPrice) || 0) * 0.9
              ).toFixed(2)}
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              10% platform commission per sale
            </p>
          </div>
        </div>
      </div>

      <div className="pixel-card p-6">
        <h2 className="text-lg font-bold">Digital Product File</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Upload the file buyers receive after purchase. Stored privately — never publicly
          accessible. Max 100MB. Allowed: zip, rar, 7z, pdf, fig, psd, ai, sketch, mp4, mp3,
          wav, epub, pptx, docx.
        </p>

        {form.fileKey ? (
          <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3.5">
            <CheckCircle2 className="size-5 text-emerald-600" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">
                {form.originalFileName || "Uploaded product file"}
              </p>
              <p className="text-xs text-emerald-700 dark:text-emerald-400">
                Ready to deliver · {form.fileSize || "Size recorded"}
              </p>
            </div>
            <label className="btn-outline h-9 cursor-pointer px-3 text-xs">
              <UploadCloud className="size-3.5" /> Replace
              <input
                type="file"
                accept={ACCEPTED}
                onChange={handleFileUpload}
                className="hidden"
                disabled={uploading}
              />
            </label>
          </div>
        ) : editing && form.originalFileName ? (
          <div className="mt-4 rounded-2xl border border-border/70 bg-muted/40 px-4 py-3.5 text-sm">
            <p className="font-semibold">Current file: {form.originalFileName}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Keep the existing file, or upload a replacement below.
            </p>
          </div>
        ) : null}

        <label
          className={`mt-4 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-9 text-center transition ${
            uploading
              ? "border-primary/40 bg-primary/5"
              : "border-border hover:border-primary/50 hover:bg-primary/[0.03]"
          }`}
        >
          <input
            type="file"
            accept={ACCEPTED}
            onChange={handleFileUpload}
            className="hidden"
            disabled={uploading}
          />
          {uploading ? (
            <Loader2 className="size-8 animate-spin text-primary" />
          ) : (
            <FileUp className="size-8 text-primary" />
          )}
          <p className="mt-3 text-sm font-semibold">
            {uploading
              ? "Uploading your file securely..."
              : form.fileKey || (editing && form.originalFileName)
                ? "Upload a new file to replace"
                : "Click to upload your product file"}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {form.fileSize ? `Current file size: ${form.fileSize}` : "Max size 100MB"}
          </p>
        </label>

        <div className="mt-4 max-w-xs">
          <label className="field-label" htmlFor="p-fileSize">
            Display File Size
          </label>
          <input
            id="p-fileSize"
            value={form.fileSize}
            onChange={(e) => update("fileSize", e.target.value)}
            placeholder="Auto-filled after upload, e.g. 24.5 MB"
            className="field-input"
          />
        </div>
      </div>

      <div className="sticky bottom-4 z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/70 bg-card/95 px-5 py-3.5 shadow-xl backdrop-blur">
        <p className="text-xs text-muted-foreground">
          Products are reviewed by an admin before appearing in the marketplace.
        </p>
        <div className="flex gap-2">
          <Link href="/dashboard/seller/products" className="btn-outline">
            <ArrowLeft className="size-4" /> Cancel
          </Link>
          <button type="submit" disabled={saving || uploading} className="btn-primary">
            {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
            {saving
              ? "Saving..."
              : editing
                ? "Save & Resubmit for Approval"
                : "Submit Product for Approval"}
          </button>
        </div>
      </div>
    </form>
  );
}
