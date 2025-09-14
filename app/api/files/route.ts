import { auth } from "@clerk/nextjs/server";
import { client } from "@/lib";
import { filesTable } from "@/lib/db/schema";
import { eq, and, isNull } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
    const { userId } = await auth();
    if (!userId) {
        return new NextResponse("Unauthorized", { status: 401 });
    }
    try {
        const searchParams = request.nextUrl.searchParams;
        const userID = searchParams.get("userID");
        const parentID = searchParams.get("parentID");

        if (!userID || userID !== userId) {
            return new NextResponse("Unauthorized", { status: 401 });
        }

        if (parentID) {
            const [parentFolder] = await client
                .select()
                .from(filesTable)
                .where(
                    and(
                        eq(filesTable.parentID, parentID),
                        eq(filesTable.userID, userId),
                    )
                );

            if (!parentFolder) {
                return new NextResponse("Parent folder not found", { status: 404 });
            }
        }

        const files = await client
            .select()
            .from(filesTable)
            .where(and(eq(filesTable.userID, userId), isNull(filesTable.parentID)));
        return new NextResponse(JSON.stringify(files), { status: 200 });
    } catch (error) {
        console.error("Error fetching files:", error);
        return new NextResponse("Internal Server Error", { status: 500 });
    }
}
