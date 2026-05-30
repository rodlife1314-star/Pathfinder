import { pgTable, text, json, timestamp } from "drizzle-orm/pg-core";

export const PATCH_TYPES = [
  "timeLaw",
  "miseEnPlace",
  "classicReference",
  "passSignals",
  "rejectSignals",
  "recoveryMove",
  "preServiceChecks",
  "serviceStandard",
  "platingWindow",
  "doctrineNotes",
] as const;

export type PatchType = (typeof PATCH_TYPES)[number];

export const PATCH_STATUSES = [
  "PENDING",
  "APPROVED",
  "REJECTED",
  "DEFERRED",
] as const;

export type PatchStatus = (typeof PATCH_STATUSES)[number];

export const hermesPatchesTable = pgTable("hermes_patches", {
  id:             text("id").primaryKey(),
  specId:         text("spec_id").notNull(),
  patchType:      text("patch_type").notNull().$type<PatchType>(),
  proposedValue:  json("proposed_value").notNull(),
  currentValue:   json("current_value"),
  doctrineWeight: text("doctrine_weight").notNull().$type<"DOCTRINE" | "EDGE">(),
  lensId:         text("lens_id").notNull().$type<"escoffier" | "larousse" | "keller">(),
  rationale:      text("rationale").notNull(),
  status:         text("status").notNull().default("PENDING").$type<PatchStatus>(),
  decisionBy:     text("decision_by"),
  decisionAt:     timestamp("decision_at", { withTimezone: true }),
  operatorEdit:   json("operator_edit"),
  operatorNote:   text("operator_note"),
  trajectory:     json("trajectory"),
  createdAt:      timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type HermesPatch = typeof hermesPatchesTable.$inferSelect;
export type InsertHermesPatch = typeof hermesPatchesTable.$inferInsert;
