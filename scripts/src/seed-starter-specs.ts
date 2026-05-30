import { db, specsTable } from "@workspace/db";
import { inArray } from "drizzle-orm";

async function seedStarterSpecs() {
  console.log("🥂 Starters Engine Migration — STARTER-001");
  console.log("─────────────────────────────────────────────");

  const starterSpecIds = ["spec_starter_bruschetta"];

  await db.delete(specsTable).where(inArray(specsTable.id, starterSpecIds));
  console.log("  Cleared target Starters Engine spec slots for clean insert.");

  // ═══════════════════════════════════════════════════════════════════════════
  // SPEC 1 — STARTER-001: Vine Tomato & Pesto Bruschetta
  // ═══════════════════════════════════════════════════════════════════════════
  await db.insert(specsTable).values({
    id: "spec_starter_bruschetta",
    engineId: "eng_starters",
    engineSlug: "starters",
    dishName: "Vine Tomato & Pesto Bruschetta",
    description:
      "Fast-start cold/hot contrast starter. The Moisture Law governs this product absolutely — tomato mix must be drained before service without exception. Wet bruschetta is a structural collapse, not a quality issue. The bread carries the entire architecture of this dish. If the bread softens, the dish fails. Freshness first. Acid wakes the palate. Toast carries the structure. Light. Sharp. Fast. Clean.",
    ingredients: [
      { name: "Vine tomatoes, ripe (20-unit batch)", quantity: "3.5", unit: "kg" },
      { name: "Fresh basil (20-unit batch)", quantity: "120", unit: "g" },
      { name: "Garlic, microplaned (20-unit batch)", quantity: "40", unit: "g" },
      { name: "Extra virgin olive oil (20-unit batch)", quantity: "350", unit: "ml" },
      { name: "Balsamic glaze (20-unit batch)", quantity: "150", unit: "ml" },
      { name: "Sea salt, fine (20-unit batch)", quantity: "30", unit: "g" },
      { name: "Black pepper, cracked (20-unit batch)", quantity: "10", unit: "g" },
      { name: "Sourdough or country bread, sliced 18–20mm", quantity: "20", unit: "slices" },
      { name: "Pesto (20-unit batch)", quantity: "600", unit: "g" },
      { name: "Parmesan or shaved hard cheese (optional — NEEDS VALIDATION: confirm inclusion per cover)", quantity: "300", unit: "g" },
    ],
    steps: [
      "BATCH PREP — TOMATO MIX (Garde-Manger): Dice vine tomatoes evenly — 10–12mm dice, consistent. No pulp-heavy cores. Remove excess seed gel from dice if visibly wet. Transfer diced tomatoes to perforated tray. Sprinkle with fine sea salt (2g per cover equivalent). Rest 10 minutes — salt draws excess moisture out. DO NOT skip the rest.",
      "DRAIN — MOISTURE LAW (constitutional gate): After 10-minute salt rest, transfer tomato dice to perforated tray or chinois. Drain for minimum 5 minutes — natural gravity drain only, do not press. Drained tomato should sit without pooling liquid. Audit: press one piece lightly — minimal juice should release. If still very wet: extend drain by 5 minutes. This is the Moisture Law gate. Undrained tomato = structural collapse. There is no rebuild from this failure.",
      "SEASON & FOLD: Transfer drained tomato to clean bowl. Add microplaned garlic (2g per cover — uniform fine grate, no raw chunks), cracked black pepper (0.5g per cover), extra virgin olive oil (17.5ml per cover). Fold gently — do not crush tomato. Basil: tear (do not chiffonade — torn basil releases without bruising) and fold in. Taste: sharp acid, olive oil round, herb fresh. Adjust salt if required. Hold chilled at ≤5°C in labelled container — batch timestamp mandatory.",
      "HOLD PROTOCOL: Label tomato mix with batch preparation time. Optimal window: ≤4 hours from preparation. Beyond 4 hours: basil will begin to oxidise, garlic sharpens past doctrine. Batch beyond 4 hours = discard, rebatch. Do NOT hold tomato mix under heat or at ambient temperature. Chilled at ≤5°C throughout.",
      "BREAD — TOAST (to order, Garde-Manger / Entremetier support): Slice sourdough or country bread to 18–20mm. Toast on grill, flat-top, or under salamander to deep golden edge — interior slightly elastic, not brittle through. TARGET: audible crust on cut. Exterior deep golden-brown. Interior: chewy, open crumb. Time: NEEDS VALIDATION (dependent on bread type and heat source — confirm with Head Chef). Bread is toasted TO ORDER. There is no pre-toasted bread hold.",
      "CHAOS OVERRIDE: If toasted bread softens before pass for any reason (delay, humidity, incorrect hold): DISCARD BREAD. Re-toast fresh slice. Reheating softened toast is prohibited. The bread is either crisp or it is rebuilt. There is no middle state.",
      "BUILD — Fellini Finesse Layer (≤60-second window from toast): Place warm toasted bread on clean plate. PESTO SWIPE: apply pesto (30g per cover) in a single swipe across the bread surface — not smeared edge to edge, leave visual negative space on one side. TOMATO MOUND: spoon tomato mix (175g per cover) onto bread centrally — the tomato should sit proud, not be flattened or spread. Stack the mound: height is the Visual Law. PARMESAN SHARD: if applicable (NEEDS VALIDATION), place 1–2 shards standing upright at edge of tomato mound. BASIL FINISH: 2–3 whole small basil leaves, placed deliberately — not scattered. OLIVE OIL THREAD: 5ml extra virgin olive oil in a single thread across the tomato mound. BALSAMIC ACCENT: 3–4 drops balsamic glaze at plate edge — not poured over the mound.",
      "VISUAL LAW CHECK: Negative space required — do not fill the plate. Tomatoes sit proud, not flat. Pesto visible as a swipe, not a smear. Basil leaves placed, not scattered. Rim clean — no olive oil drip, no tomato escape from mound.",
      "SEND LAW — IMMEDIATE: This dish does not wait under heat lamps. It does not wait at the pass. From build-complete to guest: ≤60 seconds. No exceptions. A bruschetta held at pass for 2 minutes is a failed bruschetta. Bread softens. Tomato bleeds. Basil oxidises. The 60-second send window is constitutional.",
      "ALLERGEN PASS: Gluten (sourdough bread), Dairy (parmesan — NEEDS VALIDATION if included), Nuts (pesto contains pine nuts — NEEDS VALIDATION: confirm pesto allergen declaration). FOH must declare: Gluten, Nuts (pesto), Dairy (parmesan if included). Full allergen brief before service.",
    ],
    allergens: [
      "Gluten (Wheat — sourdough bread)",
      "Nuts (pine nuts in pesto — NEEDS VALIDATION: full pesto allergen declaration)",
      "Dairy (parmesan — NEEDS VALIDATION: if included per cover)",
    ],
    portionWeight: "175g tomato mix + 1 bread slice / full plate approx. 300g",
    cookTimeMinutes: 8,
    holdingTempC: 5,
    maxHoldingMinutes: 240,
    printSize: "A4",
    version: "1.0",
    approvedBy: "Head Chef Cole",
    state: "ACTIVE",
    serviceImpact: "MEDIUM",
    failureClass: "DEGRADATION",
    extendedData: {
      controlLaw:
        "THE MOISTURE LAW: Tomato mix must be drained in perforated tray or chinois for minimum 5 minutes after a 10-minute salt rest. No undrained tomato builds a bruschetta in this engine. A wet tomato mix placed on toasted bread produces immediate structural collapse — soggy bread, liquid plate, failed presentation. The Moisture Law is the constitutional gate of this product. TIME LAW: Tomato mix optimal window ≤4 hours from batch. Toast is to-order only — no pre-toast hold. Build-to-send ≤60 seconds from bread leaving heat. Chaos Override: if bread softens, discard and re-toast. Reheating softened toast is prohibited.",
      stationCommand: "GARDE MANGER / PIZZA PASS",
      systemLock: "FORGE-STR-001 // REV 1.0 // LOCKED",
      thermalTarget:
        "Tomato mix: ≤5°C hold throughout. Toast: deep golden, hot to the hand at build. Plate assembly: warm bread, cold tomato contrast is the product. No heat lamp hold. Build temperature: ambient assembly only.",
      yieldOutput: "20 portions per batch / 175g tomato mix per cover / 1 slice sourdough per cover",
      shelfLife: "Tomato mix: 4-hour optimal window from batch preparation. Basil folds: 1-hour maximum before oxidation risk. Toast: immediate service only — zero hold. Pesto: per PREP batch spec (if house-made), or per supplier label (if bought-in — NEEDS VALIDATION).",
      entropyClass: "Flow / Degradation",
      downstreamSystems: [],
      binaryPassSignals: [
        "Bread: audible crust on cut — crisp sound, not a thud",
        "Tomato: glistens with olive oil — does not pool liquid on bread or plate",
        "Pesto: visible as a swipe — not smeared, not invisible beneath tomato mound",
        "Rim: clean — no olive oil drip, no tomato escape",
        "Acid and olive oil balanced — sharp finish, round mouthfeel, no one element dominates",
        "Basil: vivid green, fresh — not wilted, not black-edged",
      ],
      rejectSignals: [
        "Soggy bread — Moisture Law failure or build-to-send window exceeded; discard bread, re-toast, re-drain tomato",
        "Excess liquid pooling on plate — undrained tomato; drain mix further, rebuild",
        "Oxidised basil — black-edged or wilted; discard basil, use fresh leaves",
        "Thick raw garlic bite — garlic not microplaned or over-quantity; rebatch tomato mix with correct garlic",
        "Overloaded topping collapse — tomato mound too tall or over-quantity; reduce to 175g and rebuild with height geometry, not mass",
        "Flat tomato mound — tomato flattened during placement; rebuild with upward mound motion",
      ],
      criticalFailureLaw:
        "Undrained tomato placed on bread — Moisture Law violated; discard build, drain tomato, rebuild. Bread soft at pass — structural failure; Chaos Override activates, discard bread, re-toast, rebuild within 60-second window. Tomato mix beyond 4-hour batch window — rebatch immediately. Basil oxidised — discard and replace. ANY failure of the Moisture Law or Send Law = product voided.",
      jemmaMapping: [
        {
          code: "J-STR-001-01",
          error: "Soggy bread — Moisture Law breach or send window exceeded",
          recovery: "Discard bread immediately. Re-toast fresh slice. Re-drain tomato mix if still wet. Rebuild from toast. Identify if send window was exceeded — if yes, tighten FOH communication for this ticket. Chaos Override: no reheating of the original bread.",
        },
        {
          code: "J-STR-001-02",
          error: "Liquid pooling on plate — undrained tomato mix",
          recovery: "Discard build. Return tomato mix to perforated tray for 5 further minutes drain. Rebuild with freshly toasted bread. Do not attempt to absorb or blot the liquid on the plate — rebuild only.",
        },
        {
          code: "J-STR-001-03",
          error: "Basil oxidised — black or wilted leaves at pass",
          recovery: "Remove and discard affected basil leaves. Replace with fresh whole leaves from current batch. If entire basil batch is oxidised: void all covers using that batch. Rebatch basil portion. Log batch failure with timestamp.",
        },
        {
          code: "J-STR-001-04",
          error: "Raw garlic overload — sharp uncooked garlic bite in mix",
          recovery: "Rebatch entire tomato mix. Garlic cannot be corrected in situ — the batch is compromised. Microplane garlic finely (no chunks) in next batch. Confirm garlic quantity: 2g per cover equivalent. If in doubt: less garlic, more lemon acid correction.",
        },
        {
          code: "J-STR-001-05",
          error: "Tomato mix beyond 4-hour batch window",
          recovery: "Discard entire batch — no exceptions. Rebatch from fresh vine tomatoes. Notify section chef of timing. Log batch start time on every new preparation. Never extend the 4-hour window — basil oxidation and garlic sharpening are non-recoverable from a quality position.",
        },
      ],
      recoveryMove:
        "Wet mix: re-drain in perforated tray 5 further minutes, rebuild. Soft toast: Chaos Override — discard, re-toast fresh bread only. Flat flavour: acid correction (squeeze of lemon or additional balsamic thread — NEEDS VALIDATION: confirm acid correction method). Garlic overload: rebatch tomato mix entire batch, do not correct individual portions. Basil oxidation: replace leaves with fresh, log batch. No partially-failed bruschetta exits this engine.",
      preServiceChecks: [
        "Tomato mix: batch timestamp confirmed within 4-hour window — visible on label",
        "Tomato mix: drain confirmed — press test shows minimal juice release",
        "Garlic: microplaned, no visible chunks — confirmed in seasoned mix",
        "Pesto: in squeeze bottle or ramekin, confirmed taste and consistency — labelled",
        "Basil: vivid green, fresh — no black edges, no wilting",
        "Bread: batch confirmed structurally sound — sourdough/country bread correct type",
        "Balsamic glaze: in dropper bottle or small squeeze — controlled application",
        "Allergen matrix: Gluten confirmed. Nuts (pesto) declared. Dairy (parmesan) confirmed if included.",
      ],
      atPassChecks: [
        "Bread: audible crust on cut — section chef confirms before send",
        "Tomato: glistens — no pooled liquid on bread or plate",
        "Pesto swipe: visible — not smeared beneath tomato mound",
        "Rim: clean — no oil drip, no tomato escape",
        "Basil: vivid green, deliberately placed — minimum 2 whole leaves visible",
        "Send window: ≤60 seconds from build-complete — FOH ready to take cover",
        "Allergen flags: Gluten, Nuts (pesto), Dairy (parmesan if included) — FOH confirmed",
      ],
    },
  });
  console.log("  ✅ STARTER-001 Vine Tomato & Pesto Bruschetta — spec created");

  console.log("\n─────────────────────────────────────────────");
  console.log("✅ Starters Engine migration complete.");
  console.log("   1 spec entry created in specs table.");
  process.exit(0);
}

seedStarterSpecs().catch((e) => {
  console.error("Starters seed failed:", e);
  process.exit(1);
});
