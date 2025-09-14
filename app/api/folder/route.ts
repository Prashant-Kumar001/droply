import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { client } from "@/lib";
import { filesTable } from "@/lib/db/schema";
import { v4 as uuidv4 } from "uuid";
import { eq, and } from "drizzle-orm";

export async function POST(request: NextRequest) {
    try {
        const { userId } = await auth();
        if (!userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { name, userId: bodyUserId, parentId = null } = body;

        if (bodyUserId !== userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        if (!name || typeof name !== "string" || name.trim() === "") {
            return NextResponse.json(
                { error: "Folder name is required" },
                { status: 400 }
            );
        }

        if (parentId) {
            const [parentFolder] = await client
                .select()
                .from(filesTable)
                .where(
                    and(
                        eq(filesTable.id, parentId),
                        eq(filesTable.userID, userId),
                        eq(filesTable.isFolder, true)
                    )
                );

            if (!parentFolder) {
                return NextResponse.json(
                    { error: "Parent folder not found" },
                    { status: 404 }
                );
            }
        }

        const folderData = {
            id: uuidv4(),
            name: name.trim(),
            path: `/folders/${userId}/${uuidv4()}`,
            size: 0,
            type: "folder",
            fileUrl: "",
            thumbnailUrl: null,
            userID: userId,
            parentID: parentId,
            isFolder: true,
            isStarred: false,
            isTrash: false,
        };

        const [newFolder] = await client.insert(filesTable).values(folderData).returning();

        return NextResponse.json({
            success: true,
            message: "Folder created successfully",
            folder: newFolder,
        });
    } catch (error) {
        console.error("Error creating folder:", error);
        return NextResponse.json(
            { error: "Failed to create folder" },
            { status: 500 }
        );
    }
}