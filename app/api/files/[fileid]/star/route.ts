import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { client } from "@/lib";
import { filesTable } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";

export async function PATCH(
    request: NextRequest,
    props: { params: Promise<{ fileId: string }> }
) {
    try {
        const { userId } = await auth();
        if (!userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { fileId } = await props.params;

        if (!fileId) {
            return NextResponse.json(
                { error: "File ID is required" },
                { status: 400 }
            );
        }

        const [file] = await client
            .select()
            .from(filesTable)
            .where(and(eq(filesTable.id, fileId), eq(filesTable.userID, userId)));

        if (!file) {
            return NextResponse.json({ error: "File not found" }, { status: 404 });
        }

        const updatedFiles = await client
            .update(filesTable)
            .set({ isStarred: !file.isStarred })
            .where(and(eq(filesTable.id, fileId), eq(filesTable.userID, userId)))
            .returning();

        const updatedFile = updatedFiles[0];

        return NextResponse.json(updatedFile);
    } catch (error) {
        console.error("Error starring file:", error);
        return NextResponse.json(
            { error: "Failed to update file" },
            { status: 500 }
        );
    }
}