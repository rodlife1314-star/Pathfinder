import { pgTable, text, timestamp, json, integer } from "drizzle-orm/pg-core";

export const AETHER_SOURCE_TYPES = [
  "json", "pdf", "zip", "csv", "xlsx", "txt", "md", "github", "url",
] as const;

export const AETHER_INGESTION_STATUSES = [
  "pending", "processing", "ready", "failed",
] as const;

export type AetherSourceType = (typeof AETHER_SOURCE_TYPES)[number];
export type AetherIngestionStatus = (typeof AETHER_INGESTION_STATUSES)[number];

export type RetrievableUnit = {
  id: string;
  type: "text" | "table" | "page" | "sheet" | "key" | "file" | "stat";
  content: string;
  metadata?: Record<string, unknown>;
};

export const aetherSourcesTable = pgTable("aether_sources", {
  id: text("id").primaryKey(),
  sourceName: text("source_name").notNull(),
  sourceType: text("source_type").notNull().$type<AetherSourceType>(),
  originalFilename: text("original_filename"),
  extractedText: text("extracted_text"),
  tables: json("tables").$type<Record<string, unknown>[]>(),
  metadata: json("metadata").$type<Record<string, unknown>>(),
  hash: text("hash").notNull(),
  ingestionStatus: text("ingestion_status")
    .notNull()
    .default("pending")
    .$type<AetherIngestionStatus>(),
  retrievableUnits: json("retrievable_units").$type<RetrievableUnit[]>(),
  fileSize: integer("file_size"),
  lastQueriedAt: timestamp("last_queried_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  errorMessage: text("error_message"),
});

export type AetherSource = typeof aetherSourcesTable.$inferSelect;
export type InsertAetherSource = typeof aetherSourcesTable.$inferInsert;
