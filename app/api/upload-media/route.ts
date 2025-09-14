import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { filesTable } from "@/lib/db/schema";
import { client } from "@/lib";

export async function POST(request: NextRequest) {
    try {
        const { userId } = await auth();
        if (!userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { imagekit, userId: bodyUserId } = body;

        if (bodyUserId !== userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        if (!imagekit || !imagekit.url) {
            return NextResponse.json(
                { error: "Invalid file upload data" },
                { status: 400 }
            );
        }

        const fileData = {
            name: imagekit.name || "Untitled",
            path: imagekit.filePath || `/droply/${userId}/${imagekit.name}`,
            size: imagekit.size || 0,
            type: imagekit.fileType || "image",
            fileUrl: imagekit.url,
            thumbnailUrl: imagekit.thumbnailUrl || null,
            userID: userId,
            parentID: null, 
            isFolder: false,
            isStarred: false,
            isTrash: false,
        };

        const [newFile] = await client.insert(filesTable).values(fileData).returning();

        return NextResponse.json(newFile);
    } catch (error) {
        console.error("Error saving file:", error);
        return NextResponse.json(
            { error: "Failed to save file information" },
            { status: 500 }
        );
    }
}