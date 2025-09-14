import { drizzle } from 'drizzle-orm/neon-http';
import { neon } from '@neondatabase/serverless';
import * as schema from './db/schema';



const db = neon(process.env.DATABASE_URL!);
export const client = drizzle(db, { schema });
export {db}