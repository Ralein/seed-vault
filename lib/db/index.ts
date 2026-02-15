import { drizzle } from "drizzle-orm/pg-proxy";
import { pgTable, text, timestamp, integer, boolean, doublePrecision, jsonb } from "drizzle-orm/pg-core";
import { drizzle as drizzlePg } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
    throw new Error("DATABASE_URL is not set");
}

const pool = new Pool({
    connectionString,
});

export const db = drizzlePg(pool, { schema });
