import { pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const serviceModeTable = pgTable("service_mode", {
  id: text("id").primaryKey(),
  mode: text("mode").notNull().default("service"),
  setBy: text("set_by").notNull(),
  setAt: timestamp("set_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertServiceModeSchema = createInsertSchema(serviceModeTable).omit({ setAt: true });
export type InsertServiceMode = z.infer<typeof insertServiceModeSchema>;
export type ServiceMode = typeof serviceModeTable.$inferSelect;
