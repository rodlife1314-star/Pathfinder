import { pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const signalsTable = pgTable("signals", {
  id: text("id").primaryKey(),
  engineId: text("engine_id").notNull(),
  engineSlug: text("engine_slug").notNull(),
  dishName: text("dish_name").notNull(),
  type: text("type").notNull(),
  reason: text("reason"),
  operatorName: text("operator_name").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertSignalSchema = createInsertSchema(signalsTable).omit({ createdAt: true });
export type InsertSignal = z.infer<typeof insertSignalSchema>;
export type Signal = typeof signalsTable.$inferSelect;
