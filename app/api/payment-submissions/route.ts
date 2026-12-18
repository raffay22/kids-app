import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

export const dynamic = "force-dynamic";

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_MIME = new Set([
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
  "application/pdf",
]);
const ALLOWED_EXT = new Set(["png", "jpg", "jpeg", "webp", "pdf"]);

function resolveExtAndMime(file: File): { ext: string; mime: string } | null {
  const rawExt = (file.name.split(".").pop() ?? "").toLowerCase();
  const mime = (file.type || "").toLowerCase();
  if (!ALLOWED_MIME.has(mime) && !ALLOWED_EXT.has(rawExt)) return null;

  if (rawExt === "pdf" || mime === "application/pdf") {
    return { ext: "pdf", mime: "application/pdf" };
  }
  if (rawExt === "webp" || mime === "image/webp") {
    return { ext: "webp", mime: "image/webp" };
  }
  if (rawExt === "png" || mime === "image/png") {
    return { ext: "png", mime: "image/png" };
  }
  return { ext: "jpg", mime: "image/jpeg" };
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json(
      { error: "Please sign in first to submit your payment proof." },
      { status: 401 },
    );
  }

  const form = await request.formData();
  const file = form.get("file");
  const parentPhone = String(form.get("parentPhone") ?? "").trim();
  const parentName = String(form.get("parentName") ?? "").trim();
  const amount = String(form.get("amount") ?? "Rs. 1,500 / Month").trim();

  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "Please select a receipt file (PNG, JPG, JPEG, WebP, or PDF)." },
      { status: 400 },
    );
  }

  const resolved = resolveExtAndMime(file);
  if (!resolved) {
    return NextResponse.json(
      { error: "Only PNG, JPG, JPEG, WebP, or PDF files are allowed." },
      { status: 400 },
    );
  }

  if (file.size <= 0 || file.size > MAX_FILE_BYTES) {
    return NextResponse.json(
      { error: "Receipt file must be under 5 MB." },
      { status: 400 },
    );
  }

  const cleanBase = file.name
    .replace(/\.[^.]+$/, "")
    .replace(/[^a-zA-Z0-9_-]/g, "_")
    .slice(0, 32) || "receipt";
  const storagePath = `receipts/${user.id}/${Date.now()}_${cleanBase}.${resolved.ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error: uploadError } = await supabase.storage
    .from("payment_receipts")
    .upload(storagePath, buffer, {
      contentType: resolved.mime,
      upsert: false,
    });

  if (uploadError) {
    return NextResponse.json(
      { error: `Receipt upload failed: ${uploadError.message}` },
      { status: 500 },
    );
  }

  // payment_receipts bucket is private (migration 029); store private path and sign on admin read
  const { data: submission, error: insertError } = await supabase
    .from("payment_submissions")
    .insert({
      user_id: user.id,
      parent_name: parentName || user.email || "Parent",
      parent_phone: parentPhone || null,
      amount,
      receipt_url: storagePath,
      receipt_path: storagePath,
      status: "pending",
    })
    .select("*")
    .single();

  if (insertError) {
    return NextResponse.json(
      { error: `Could not record payment submission: ${insertError.message}` },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true, submission }, { status: 201 });
}
