import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { isAdminAuthenticated } from "@/lib/adminSession";
import { IMAGE_TYPES, MAX_UPLOAD_BYTES, MAX_UPLOAD_LABEL, UPLOAD_DIR } from "@/lib/uploads";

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

    await mkdir(UPLOAD_DIR, { recursive: true });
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
      const name = `${randomUUID()}${ext}`;
      await writeFile(path.join(UPLOAD_DIR, name), Buffer.from(await file.arrayBuffer()));
      urls.push(`/uploads/${name}`);
    }

    return NextResponse.json({ urls, errors });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
