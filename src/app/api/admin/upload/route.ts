import { NextResponse } from "next/server";
import { createHash, randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { isAdminAuthenticated } from "@/lib/adminSession";
import { IMAGE_TYPES, MAX_UPLOAD_BYTES, MAX_UPLOAD_LABEL, UPLOAD_DIR } from "@/lib/uploads";

async function uploadToCloudinary(file: File, cloudName: string, apiKey: string, apiSecret: string) {
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const folder = "jazz-clothing";
  const paramsToSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
  const signature = createHash("sha1").update(paramsToSign).digest("hex");

  const body = new FormData();
  body.append("file", file);
  body.append("api_key", apiKey);
  body.append("timestamp", timestamp);
  body.append("folder", folder);
  body.append("signature", signature);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
    method: "POST",
    body,
  });
  const data = await res.json();
  if (!res.ok || !data.secure_url) {
    throw new Error(data?.error?.message || "Cloudinary upload failed");
  }
  return data.secure_url as string;
}

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const files = formData.getAll("files").filter((f): f is File => f instanceof File);
    if (files.length === 0) {
      return NextResponse.json({ error: "No files uploaded" }, { status: 400 });
    }

    const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
    const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
    const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();
    const useCloudinary = Boolean(cloudName && apiKey && apiSecret);

    if (!useCloudinary) {
      await mkdir(UPLOAD_DIR, { recursive: true });
    }

    const urls: string[] = [];
    const errors: string[] = [];

    // Validate each file on its own: valid ones are saved, invalid ones are reported back.
    for (const file of files) {
      const ext = IMAGE_TYPES[file.type];
      if (!ext) {
        errors.push(`${file.name}: only JPG, PNG, WebP, GIF or AVIF images are allowed.`);
        continue;
      }
      if (file.size > MAX_UPLOAD_BYTES) {
        errors.push(`${file.name} is larger than ${MAX_UPLOAD_LABEL}.`);
        continue;
      }
      if (useCloudinary) {
        try {
          const secureUrl = await uploadToCloudinary(file, cloudName!, apiKey!, apiSecret!);
          urls.push(secureUrl);
        } catch (err: any) {
          errors.push(`${file.name}: ${err?.message || "upload failed"}`);
        }
      } else {
        const name = `${randomUUID()}${ext}`;
        await writeFile(path.join(UPLOAD_DIR, name), Buffer.from(await file.arrayBuffer()));
        urls.push(`/uploads/${name}`);
      }
    }

    return NextResponse.json({ urls, errors });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
