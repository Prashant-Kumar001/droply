import { migrate } from "drizzle-orm/neon-http/migrator";
import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import * as dotenv from "dotenv";

dotenv.config({
    path: ".env.local",
});

if(!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not defined");
}

async function main() {
    const db = neon(process.env.DATABASE_URL!);
    const client = drizzle(db);
    await migrate(client, { migrationsFolder: "./drizzle/migrations" });
    console.log("Migration complete");
}

main();