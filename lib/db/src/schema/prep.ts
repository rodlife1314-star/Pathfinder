import { pgTable, text, timestamp, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { OBJECT_STATES, SERVICE_IMPACTS, FAILURE_CLASSES } from "./enums";

export { OBJECT_STATES as PREP_STATES, SERVICE_IMPACTS, FAILURE_CLASSES };

export const prepItemsTable = pgTable("prep_items", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  engineId: text("engine_id").notNull(),
  yieldOutput: text("yield_output").notNull(),
  timeLaw: text("time_law").notNull(),
  controlLaw: text("control_law").notNull(),
  wmmSteps: json("wmm_steps").notNull().$type<string[]>(),
  passSignals: json("pass_signals").notNull().$type<string[]>(),
  rejectSignals: json("reject_signals").notNull().$type<string[]>(),
  failStates: json("fail_states").notNull().$type<string[]>(),
  recoveryMove: text("recovery_move").notNull(),
  owner: text("owner").notNull(),
  serviceImpact: text("service_impact").notNull().$type<(typeof SERVICE_IMPACTS)[number]>(),
  failureClass: text("failure_class").$type<(typeof FAILURE_CLASSES)[number] | null>(),
  downstreamSystems: json("downstream_systems").notNull().$type<string[]>(),
  state: text("state").notNull().default("RAW").$type<(typeof OBJECT_STATES)[number]>(),
  shelfLife: text("shelf_life").notNull(),
  optimalWindow: text("optimal_window").notNull(),
  entropyClass: text("entropy_class"),
  version: text("version").notNull().default("1.0"),
  approvedBy: text("approved_by").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertPrepItemSchema = createInsertSchema(prepItemsTable).omit({ createdAt: true });
export type InsertPrepItem = z.infer<typeof insertPrepItemSchema>;
export type PrepItem = typeof prepItemsTable.$inferSelect;
