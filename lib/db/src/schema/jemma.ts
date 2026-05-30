import { pgTable, text, timestamp, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const jemmaAuditsTable = pgTable("jemma_audits", {
  id: text("id").primaryKey(),
  specId: text("spec_id").notNull(),
  engineId: text("engine_id").notNull(),
  engineSlug: text("engine_slug").notNull(),
  dishName: text("dish_name").notNull(),
  status: text("status").notNull(),
  checks: json("checks").notNull().$type<{ rule: string; passed: boolean; detail: string }[]>(),
  auditedBy: text("audited_by").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertJemmaAuditSchema = createInsertSchema(jemmaAuditsTable).omit({ createdAt: true });
export type InsertJemmaAudit = z.infer<typeof insertJemmaAuditSchema>;
export type JemmaAudit = typeof jemmaAuditsTable.$inferSelect;

export const timeLawBreachesTable = pgTable("time_law_breaches", {
  id: text("id").primaryKey(),
  engineId: text("engine_id").notNull(),
  engineSlug: text("engine_slug").notNull(),
  dishName: text("dish_name").notNull(),
  breachType: text("breach_type").notNull(),
  maxAllowedMinutes: text("max_allowed_minutes").notNull(),
  elapsedMinutes: text("elapsed_minutes").notNull(),
  severity: text("severity").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertTimeLawBreachSchema = createInsertSchema(timeLawBreachesTable).omit({ createdAt: true });
export type InsertTimeLawBreach = z.infer<typeof insertTimeLawBreachSchema>;
export type TimeLawBreach = typeof timeLawBreachesTable.$inferSelect;
