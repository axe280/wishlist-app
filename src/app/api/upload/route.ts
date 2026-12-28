import { NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { db } from "@/db/index";
import * as schema from "@/db/schema";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // Validate file type
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "Only JPEG, PNG and WebP are allowed." },
        { status: 400 },
      );
    }

    // Validate file size (5 MB)
    const maxSize = 5 * 1024 * 1024;

    if (file.size > maxSize) {
      return NextResponse.json(
        { error: "Maximum file size is 5 MB." },
        { status: 400 },
      );
    }

    // Temporary default user logic
    const userEmail = "default@example.com";

    const existingUser = await db.query.users.findFirst({
      where: (users, { eq }) => eq(users.email, userEmail),
    });

    let userId: string;

    if (existingUser) {
      userId = existingUser.id;
    } else {
      const [newUser] = await db
        .insert(schema.users)
        .values({
          email: userEmail,
          name: "Default User",
        })
        .returning();

      userId = newUser.id;
    }

    const uniqueFilename = `${userId}/${crypto.randomUUID()}`;

    const blob = await put(uniqueFilename, file, {
      access: "public",
      addRandomSuffix: true,
    });

    return NextResponse.json({ url: blob.url }, { status: 200 });
  } catch (error) {
    console.error("Upload error:", error);

    return NextResponse.json(
      { error: "Failed to upload image." },
      { status: 500 },
    );
  }
}
