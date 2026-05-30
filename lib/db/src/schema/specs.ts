import { pgTable, text, integer, real, timestamp, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { OBJECT_STATES, SERVICE_IMPACTS, FAILURE_CLASSES } from "./enums";

export { OBJECT_STATES, SERVICE_IMPACTS, FAILURE_CLASSES };

export const specsTable = pgTable("specs", {
  id: text("id").primaryKey(),
  engineId: text("engine_id").notNull(),
  engineSlug: text("engine_slug").notNull(),
  dishName: text("dish_name").notNull(),
  description: text("description").notNull(),
  ingredients: json("ingredients").notNull().$type<{ name: string; quantity: string; unit: string }[]>(),
  steps: json("steps").notNull().$type<string[]>(),
  allergens: json("allergens").notNull().$type<string[]>(),
  portionWeight: text("portion_weight"),
  cookTimeMinutes: integer("cook_time_minutes").notNull(),
  holdingTempC: real("holding_temp_c"),
  maxHoldingMinutes: integer("max_holding_minutes"),
  printSize: text("print_size").notNull().default("A4"),
  version: text("version").notNull().default("1.0"),
  approvedBy: text("approved_by").notNull(),
  state: text("state").notNull().default("READY").$type<(typeof OBJECT_STATES)[number]>(),
  serviceImpact: text("service_impact").notNull().default("MEDIUM").$type<(typeof SERVICE_IMPACTS)[number]>(),
  failureClass: text("failure_class").$type<(typeof FAILURE_CLASSES)[number] | null>(),
  extendedData: json("extended_data").$type<{
    controlLaw: string;
    stationCommand: string;
    binaryPassSignals: string[];
    rejectSignals?: string[];
    criticalFailureLaw: string;
    jemmaMapping: { code: string; error: string; recovery: string }[];
    recoveryMove: string;
    preServiceChecks: string[];
    atPassChecks: string[];
    yieldOutput: string;
    thermalTarget: string;
    systemLock: string;
    shelfLife?: string;
    entropyClass?: string;
    downstreamSystems?: string[];
    rootLayer?: string;
    serviceStandard?: string;
    yieldData?: { founderTest6: string; production20: string; portionSize: string };
    founderTest6Quantities?: {
      note?: string;
      components: { label: string; ingredients: { name: string; quantity: string; unit: string }[] }[];
    };
    mep?: { core: string[]; sauce: string[]; texture: string[]; garnish: string[]; holding: string; service: string };
    timeLaw?: { prepWindow: string; setOrBakeWindow: string; holdingWindow: string; platingWindow: string; failureBeginsAt: string };
    serviceExecution?: { ticketIn: string; buildOrder: string[]; passCheck: string };
    gpLogic?: { targetGP: string; costControlPoint: string; wasteRisk: string };
    printCard?: { a5Front: string; a5Back: string; headChefNotes: string };
    classicReference?: string;
    doctrineNotes?: string;
  } | null>(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertSpecSchema = createInsertSchema(specsTable).omit({ createdAt: true });
export type InsertSpec = z.infer<typeof insertSpecSchema>;
export type Spec = typeof specsTable.$inferSelect;
