import { pgTable, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const enginesTable = pgTable("engines", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  status: text("status").notNull().default("idle"),
  stationOwner: text("station_owner"),
  activeItemCount: integer("active_item_count").notNull().default(0),
  prepCount: integer("prep_count").notNull().default(0),
  timingWindowMinutes: integer("timing_window_minutes").notNull().default(30),
  holdingTimeMinutes: integer("holding_time_minutes").notNull().default(15),
  lastUpdated: timestamp("last_updated", { withTimezone: true }).notNull().defaultNow(),
});

export const insertEngineSchema = createInsertSchema(enginesTable);
export type InsertEngine = z.infer<typeof insertEngineSchema>;
export type Engine = typeof enginesTable.$inferSelect;
