import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { sb, dbReady } from "@/lib/db";

const ALLOWED_FOLDERS = new Set(["projects", "experiences", "certificates"]);
const MIME_EXT_MAP: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
};

export async function POST(req: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Not logged in" }, { status: 401 });
  }
  if (!dbReady) {
    return NextResponse.json({ error: "Supabase is not configured (.env)" }, { status: 503 });
  }

  const formData = await req.formData().catch(() => null);
  if (!formData) {
    return NextResponse.json({ error: "Invalid upload data" }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File) || !(file.type in MIME_EXT_MAP) || file.size > 5_000_000) {
    return NextResponse.json(
      { error: "Only png/jpg/webp/gif images up to 5MB are accepted" },
      { status: 400 }
    );
  }

  const rawFolder = String(formData.get("folder") ?? new URL(req.url).searchParams.get("folder") ?? "projects").trim();
  const folder = ALLOWED_FOLDERS.has(rawFolder) ? rawFolder : "projects";
  const ext = MIME_EXT_MAP[file.type] ?? "jpg";
  const filename = `${crypto.randomUUID()}.${ext}`;
  const path = `${folder}/${filename}`;

  const r = await sb(`/storage/v1/object/portfolio/${path}`, {
    method: "POST",
    headers: { "Content-Type": file.type },
    body: new Uint8Array(await file.arrayBuffer()),
  });

  if (!r.ok) {
    const errorDetails = await r.text().catch(() => "");
    const isRls = errorDetails.includes("row-level security") || r.status === 403;
    const msg = isRls
      ? "Supabase permission error (RLS): copy and run supabase.sql again in the Supabase SQL Editor to allow uploads to the 'portfolio' bucket."
      : `Upload failed: ${errorDetails || "Unknown error"}`;
    return NextResponse.json({ error: msg }, { status: 500 });
  }

  const publicUrl = `${process.env.SUPABASE_URL}/storage/v1/object/public/portfolio/${path}`;
  return NextResponse.json({ url: publicUrl });
}
