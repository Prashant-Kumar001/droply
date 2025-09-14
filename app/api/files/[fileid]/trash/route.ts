import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import {  filesTable } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import {  client } from '@/lib';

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

        const [updatedFile] = await client
            .update(filesTable)
            .set({ isTrash: !file.isTrash })
            .where(and(eq(filesTable.id, fileId), eq(filesTable.userID, userId)))
            .returning();

        const action = updatedFile.isTrash ? "moved to trash" : "restored";
        return NextResponse.json({
            ...updatedFile,
            message: `File ${action} successfully`,
        });
    } catch (error) {
        console.error("Error updating trash status:", error);
        return NextResponse.json(
            { error: "Failed to update file trash status" },
            { status: 500 }
        );
    }
}