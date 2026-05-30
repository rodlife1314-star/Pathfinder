import { db, specsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

type F6Quantities = {
  note?: string;
  components: { label: string; ingredients: { name: string; quantity: string; unit: string }[] }[];
};

const FOUNDER_6_DATA: Record<string, F6Quantities> = {
  spec_dessert_panna_cotta: {
    components: [
      {
        label: "Base — 6 Portions",
        ingredients: [
          { name: "Double cream", quantity: "750", unit: "ml" },
          { name: "Whole milk", quantity: "300", unit: "ml" },
          { name: "Caster sugar", quantity: "105", unit: "g" },
          { name: "Vanilla pod, split and scraped", quantity: "1", unit: "whole" },
          { name: "Gelatin leaves (platinum grade)", quantity: "4", unit: "leaves" },
          { name: "Fine salt", quantity: "2", unit: "g" },
        ],
      },
    ],
  },

  spec_dessert_choc_mousse: {
    components: [
      {
        label: "Mousse Base — 6 Portions",
        ingredients: [
          { name: "70% dark chocolate", quantity: "120", unit: "g" },
          { name: "Double cream", quantity: "150", unit: "g" },
          { name: "Caster sugar", quantity: "18", unit: "g" },
          { name: "Egg yolks", quantity: "2", unit: "" },
          { name: "Egg whites", quantity: "2", unit: "" },
        ],
      },
      {
        label: "Raspberry Gel — 6 Portions",
        ingredients: [
          { name: "Raspberry purée", quantity: "200", unit: "g" },
          { name: "Caster sugar", quantity: "30", unit: "g" },
          { name: "Lemon juice", quantity: "10", unit: "g" },
          { name: "Agar agar", quantity: "2", unit: "g" },
        ],
      },
      {
        label: "Cocoa Crunch — 6 Portions",
        ingredients: [
          { name: "Unsalted butter", quantity: "50", unit: "g" },
          { name: "Caster sugar", quantity: "50", unit: "g" },
          { name: "Plain flour", quantity: "50", unit: "g" },
          { name: "Cocoa powder", quantity: "10", unit: "g" },
          { name: "Cocoa nibs", quantity: "30", unit: "g" },
        ],
      },
    ],
  },

  spec_dessert_crumble: {
    note: "SCALED FROM 20 — NEEDS VALIDATION. Quantities derived proportionally from 20-unit batch. Head Chef must confirm Founder 6 calibration before service commitment.",
    components: [
      {
        label: "Fruit Base — 6 Portions (SCALED FROM 20)",
        ingredients: [
          { name: "Bramley apples, peeled and diced", quantity: "SCALED — NEEDS VALIDATION", unit: "" },
          { name: "Sultanas", quantity: "SCALED — NEEDS VALIDATION", unit: "" },
          { name: "Caster sugar", quantity: "SCALED — NEEDS VALIDATION", unit: "" },
          { name: "Lemon juice", quantity: "SCALED — NEEDS VALIDATION", unit: "" },
          { name: "Mixed spice", quantity: "SCALED — NEEDS VALIDATION", unit: "" },
        ],
      },
      {
        label: "Crumble Topping — 6 Portions (SCALED FROM 20)",
        ingredients: [
          { name: "Plain flour", quantity: "SCALED — NEEDS VALIDATION", unit: "" },
          { name: "Cold unsalted butter, diced", quantity: "SCALED — NEEDS VALIDATION", unit: "" },
          { name: "Caster sugar", quantity: "SCALED — NEEDS VALIDATION", unit: "" },
          { name: "Rolled oats (if confirmed)", quantity: "SCALED — NEEDS VALIDATION", unit: "" },
        ],
      },
    ],
  },

  spec_dessert_stp: {
    note: "NEEDS VALIDATION — Founder 6 exact quantities not yet confirmed. Head Chef to set from first production run.",
    components: [
      {
        label: "Date Sponge — 6 Portions (NEEDS VALIDATION)",
        ingredients: [
          { name: "Dates, stoned and chopped", quantity: "NEEDS VALIDATION", unit: "" },
          { name: "Boiling water", quantity: "NEEDS VALIDATION", unit: "" },
          { name: "Bicarbonate of soda", quantity: "NEEDS VALIDATION", unit: "" },
          { name: "Plain flour", quantity: "NEEDS VALIDATION", unit: "" },
          { name: "Butter, softened", quantity: "NEEDS VALIDATION", unit: "" },
          { name: "Caster sugar", quantity: "NEEDS VALIDATION", unit: "" },
          { name: "Eggs", quantity: "NEEDS VALIDATION", unit: "" },
          { name: "Vanilla extract", quantity: "NEEDS VALIDATION", unit: "" },
        ],
      },
      {
        label: "Sticky Toffee Sauce — per batch (NEEDS VALIDATION)",
        ingredients: [
          { name: "Double cream", quantity: "NEEDS VALIDATION", unit: "" },
          { name: "Dark muscovado sugar", quantity: "NEEDS VALIDATION", unit: "" },
          { name: "Unsalted butter", quantity: "NEEDS VALIDATION", unit: "" },
          { name: "Black treacle", quantity: "NEEDS VALIDATION", unit: "" },
        ],
      },
    ],
  },

  spec_dessert_lemon_posset: {
    note: "NEEDS VALIDATION — Founder 6 exact quantities not yet confirmed.",
    components: [
      {
        label: "Posset Base — 6 Portions (NEEDS VALIDATION)",
        ingredients: [
          { name: "Double cream", quantity: "NEEDS VALIDATION", unit: "" },
          { name: "Caster sugar", quantity: "NEEDS VALIDATION", unit: "" },
          { name: "Lemon juice, fresh", quantity: "NEEDS VALIDATION", unit: "" },
          { name: "Lemon zest", quantity: "NEEDS VALIDATION", unit: "" },
        ],
      },
    ],
  },

  spec_dessert_tiramisu_cls: {
    note: "NEEDS VALIDATION — Founder 6 exact quantities not yet confirmed.",
    components: [
      {
        label: "Mascarpone Base — 6 Portions (NEEDS VALIDATION)",
        ingredients: [
          { name: "Mascarpone", quantity: "NEEDS VALIDATION", unit: "" },
          { name: "Egg yolks", quantity: "NEEDS VALIDATION", unit: "" },
          { name: "Caster sugar", quantity: "NEEDS VALIDATION", unit: "" },
          { name: "Double cream", quantity: "NEEDS VALIDATION", unit: "" },
          { name: "Egg whites", quantity: "NEEDS VALIDATION", unit: "" },
        ],
      },
      {
        label: "Dip Liquid — 6 Portions (NEEDS VALIDATION)",
        ingredients: [
          { name: "Espresso, cooled", quantity: "NEEDS VALIDATION", unit: "" },
          { name: "Dark rum or Marsala (if confirmed)", quantity: "NEEDS VALIDATION", unit: "" },
          { name: "Savoiardi biscuits", quantity: "NEEDS VALIDATION", unit: "" },
        ],
      },
    ],
  },

  spec_dessert_torta: {
    note: "NEEDS VALIDATION — Torta Caprese is a single-tray product. 6-portion Founder Test uses one tray, yields 6 slices. Exact tray dimensions and bake calibration must be confirmed by Head Chef.",
    components: [
      {
        label: "Torta Batter — 6-Slice Founder Tray (NEEDS VALIDATION)",
        ingredients: [
          { name: "70% dark chocolate", quantity: "NEEDS VALIDATION", unit: "" },
          { name: "Unsalted butter", quantity: "NEEDS VALIDATION", unit: "" },
          { name: "Ground almonds", quantity: "NEEDS VALIDATION", unit: "" },
          { name: "Caster sugar", quantity: "NEEDS VALIDATION", unit: "" },
          { name: "Eggs, separated", quantity: "NEEDS VALIDATION", unit: "" },
          { name: "Fine salt", quantity: "NEEDS VALIDATION", unit: "" },
        ],
      },
    ],
  },
};

async function seedFounder6() {
  console.log("🔢 Founder 6 WMM Quantities — Universal Patch");
  console.log("─────────────────────────────────────────────");

  for (const [specId, f6q] of Object.entries(FOUNDER_6_DATA)) {
    const existing = await db
      .select()
      .from(specsTable)
      .where(eq(specsTable.id, specId))
      .limit(1);

    if (!existing.length) {
      console.log(`  ⚠️  ${specId} — not found in DB, skipping`);
      continue;
    }

    const currentExt = existing[0].extendedData;
    const merged = { ...currentExt, founderTest6Quantities: f6q } as NonNullable<typeof existing[0]["extendedData"]>;

    await db
      .update(specsTable)
      .set({ extendedData: merged })
      .where(eq(specsTable.id, specId));

    const status = f6q.note?.includes("NEEDS VALIDATION")
      ? "NEEDS VALIDATION"
      : f6q.note?.includes("SCALED")
      ? "SCALED FROM 20"
      : "EXACT";
    console.log(`  ✅ ${specId} — ${f6q.components.length} component(s) [${status}]`);
  }

  console.log("\n─────────────────────────────────────────────");
  console.log("✅ Founder 6 patch complete.");
  process.exit(0);
}

seedFounder6().catch((e) => {
  console.error("Founder 6 seed failed:", e);
  process.exit(1);
});
