import { pgTable, text, timestamp, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { CONTENT_STATUSES, SOURCE_TYPES, INGESTION_FLAGS } from "./enums";

export const sourceRecipesTable = pgTable("source_recipes", {
  id: text("id").primaryKey(),
  sourceId: text("source_id").notNull(),
  sourceType: text("source_type").notNull().$type<(typeof SOURCE_TYPES)[number]>(),
  sourceName: text("source_name").notNull(),
  sourceFile: text("source_file").notNull(),
  targetEngineSlug: text("target_engine_slug"),
  conversionStatus: text("conversion_status")
    .notNull()
    .default("SOURCE")
    .$type<(typeof CONTENT_STATUSES)[number]>(),
  flags: json("flags").notNull().$type<(typeof INGESTION_FLAGS)[number][]>().default([]),
  linkedSpecId: text("linked_spec_id"),
  conflictNotes: text("conflict_notes"),
  allergensDeclared: json("allergens_declared").$type<string[] | null>(),
  operatorNotes: text("operator_notes"),
  rawSource: json("raw_source").notNull().$type<Record<string, unknown>>(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertSourceRecipeSchema = createInsertSchema(sourceRecipesTable).omit({ createdAt: true });
export type InsertSourceRecipe = z.infer<typeof insertSourceRecipeSchema>;
export type SourceRecipe = typeof sourceRecipesTable.$inferSelect;
