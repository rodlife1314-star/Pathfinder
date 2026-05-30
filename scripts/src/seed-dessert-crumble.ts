import { db, specsTable } from "@workspace/db";
import { inArray } from "drizzle-orm";

async function seedDessertCrumble() {
  console.log("🍎 Dessert Engine Migration — DESSERT-004");
  console.log("─────────────────────────────────────────────");

  const dessertSpecIds = ["spec_dessert_crumble"];

  await db.delete(specsTable).where(inArray(specsTable.id, dessertSpecIds));
  console.log("  Cleared target Dessert Engine spec slot for clean insert.");

  // ═══════════════════════════════════════════════════════════════════════════
  // SPEC 1 — DESSERT-004: Apple & Sultana Crumble
  // ═══════════════════════════════════════════════════════════════════════════
  await db.insert(specsTable).values({
    id: "spec_dessert_crumble",
    engineId: "eng_dessert",
    engineSlug: "dessert",
    dishName: "Apple & Sultana Crumble",
    description:
      "Warm comfort dessert with texture contrast. The Crumble Law governs this product absolutely — the topping must remain dry and crisp at service. Steam migration from the fruit base is the enemy of this dish. Wet topping is a failed product without exception. Hot fruit. Crisp lid. Cold cream. Comfort executed with discipline. Warmth without heaviness. Texture without chaos. No soggy crumble, no sugary sludge, no collapsed topping.",
    ingredients: [
      { name: "Bramley apples, peeled and cut (fruit base — 20-unit batch)", quantity: "3", unit: "kg" },
      { name: "Sultanas (fruit base)", quantity: "200", unit: "g" },
      { name: "Caster sugar (fruit base)", quantity: "600", unit: "g" },
      { name: "Ground cinnamon (fruit base)", quantity: "8", unit: "g" },
      { name: "Lemon juice, fresh (fruit base)", quantity: "60", unit: "ml" },
      { name: "Butter, unsalted (fruit base)", quantity: "120", unit: "g" },
      { name: "Plain flour (crumble mix)", quantity: "750", unit: "g" },
      { name: "Butter, cold, cubed (crumble mix)", quantity: "500", unit: "g" },
      { name: "Demerara sugar (crumble mix)", quantity: "500", unit: "g" },
      { name: "Maldon salt (crumble mix)", quantity: "15", unit: "g" },
      { name: "Rolled oats — NEEDS VALIDATION (inclusion and quantity per Head Chef)", quantity: "TBC", unit: "" },
      { name: "Double cream or vanilla ice cream (service)", quantity: "60–80", unit: "ml / 1 scoop" },
      { name: "Dusting sugar (optional, per service spec)", quantity: "TBC", unit: "" },
    ],
    steps: [
      "FRUIT BASE — PREP (Pâtissier, 20-unit batch): Peel and core Bramley apples. Cut into even 20–25mm chunks — consistent size is essential for uniform cook. Uneven cuts produce a mix of mushed and raw apple in the same tray. Every chunk the same size.",
      "FRUIT BASE — SWEAT: Melt 120g unsalted butter in wide, heavy-bottomed pan over medium heat. Add apple chunks. Sweat gently for 4–5 minutes — apples should begin to soften on the outside while retaining structure in the centre. Do NOT cook to mush at this stage. Structural apple is the target. Stewed apple is not.",
      "FRUIT BASE — SEASON AND FOLD: Add caster sugar (600g), ground cinnamon (8g), fresh lemon juice (60ml), and sultanas (200g). Fold gently to combine. Cook on medium-low for a further 8–10 minutes — fruit should be lightly collapsed, glossy, and holding some structure. The mix should be thickened by the natural pectin of the Bramley apple, not running. Target: a spoon dragged through the mix leaves a trail that closes slowly. Thin and running = cook further or add a small amount of cornflour slurry — NEEDS VALIDATION: confirm thickener protocol with Head Chef.",
      "FRUIT BASE — RAPID CHILL (Crumble Law gate): Transfer fruit base to clean gastronorm trays. Portion into individual service dishes or hold in GN for batch plating. Blast chill to ≤5°C within 90 minutes — rapid chill is mandatory, not optional. Label each tray with batch preparation date and time. BATCH HOLD: 48 hours maximum at ≤5°C from preparation. Beyond 48h: discard. The fruit base does not get a time extension.",
      "CRUMBLE MIX — PREP (Pâtissier): Weigh plain flour (750g), cold cubed butter (500g), demerara sugar (500g), Maldon salt (15g). If oats are included: NEEDS VALIDATION (quantity and whether whole or partially blended). KEY: butter must be cold from refrigerator — warm butter produces a greasy paste, not rubble. Cold butter is the architecture of a crumble topping.",
      "CRUMBLE MIX — RUB: Using fingertips only (no machine — NEEDS VALIDATION if mixer is approved by Head Chef for this process), rub cold butter into flour and sugar. Work quickly — body heat softens the butter. Target texture: rough, uneven rubble with visible butter nuggets. Some flat pieces, some clumps, some loose flour. DO NOT work to a uniform fine crumb — this produces a compressed, cake-like topping that does not give audible crumble texture at service. Rough rubble is the law. Fold in oats if confirmed. Transfer to airtight container. HOLD: 72 hours maximum in airtight container at ≤5°C. Label with batch time.",
      "BAKE — THE CRUMBLE LAW in action: Spoon fruit base into individual service dishes or baking tray. Load crumble mix on top — 35–40mm deep layer. DO NOT PRESS DOWN. The topping must sit loosely on the fruit, not be compacted. Compacted topping = steam cannot escape = moisture absorbs upward into the mix = wet topping. Bake at NEEDS VALIDATION °C (confirm oven temperature and time with Head Chef — approximately 180°C for 25–30 minutes) until the topping is DEEP GOLDEN with visible texture peaks. Pale crumble = under-baked, return to oven. Dark brown edges = move tray, reduce heat.",
      "BAKE — TEXTURE WINDOW: Optimal service window from bake: 2 hours. Within this window, crumble topping retains structural crispness. Beyond 2 hours, steam migration from fruit begins to soften the underside of the crumble layer. CHAOS OVERRIDE: if the crumble loses crisp texture within the service window — visible softening, no audible texture on tapping the surface — reject the entire tray. Rebaking a softened crumble is not permitted. It cannot recover. Full rebatch required.",
      "BUILD — Fellini Finesse Layer (≤90-second reheat/send window): Reheat individual portion in oven or salamander to service temperature (NEEDS VALIDATION: confirm reheat temp and time). DO NOT MICROWAVE — microwave reheating destroys the crumble texture. From reheat to plate to pass: ≤90 seconds. Plate the hot crumble portion — preserve the crumble crown geometry, do not flatten the surface. Rustic structure is the Visual Law: defined peaks, not a smoothed mound. CREAM/ICE CREAM: Garde-Manger plates cold double cream (60–80ml) or one scoop vanilla ice cream OFFSET to the crumble — not on top, not melting into the topping. The cold component is placed beside the crumble at the moment of plating, not in advance. Dusting sugar if confirmed — light, at the moment of pass.",
      "SEND LAW — IMMEDIATE: This dish does not wait at the pass. The hot/cold contrast is the product. From plate-complete to guest: ≤90 seconds. The ice cream melts. The crumble softens. Time is the enemy of this dish at service. FOH must be ready to take this cover when the plate is confirmed at pass. ALLERGEN PASS: Gluten (flour), Dairy (butter, cream), Sulphites (sultanas — NEEDS VALIDATION: confirm sulphite declaration on sultana supplier). Nuts: if pesto used in other preparations on same station — NEEDS VALIDATION: cross-contamination audit. FOH confirmed before first cover.",
    ],
    allergens: [
      "Gluten (Wheat — plain flour)",
      "Dairy (butter, double cream)",
      "Sulphites (sultanas — NEEDS VALIDATION: confirm supplier allergen declaration)",
    ],
    portionWeight: "200g fruit base + 80g crumble topping / full plate approx. 340g + cream/ice cream",
    cookTimeMinutes: 30,
    holdingTempC: 5,
    maxHoldingMinutes: 120,
    printSize: "A4",
    version: "1.0",
    approvedBy: "Head Chef Cole",
    state: "ACTIVE",
    serviceImpact: "HIGH",
    failureClass: "DEGRADATION",
    extendedData: {
      controlLaw:
        "THE CRUMBLE LAW: Topping must remain dry and crisp at service. Steam migration from the fruit base is the structural enemy of this product. Crumble mix must be applied loose — do NOT compact. Butter for crumble mix must be cold from refrigerator. Optimal service window from bake: 2 hours. CHAOS OVERRIDE: if crumble loses crisp texture within the service window, reject the entire tray — rebaking a softened crumble is not permitted and cannot recover structural crispness. Full rebatch is the only recovery.",
      stationCommand: "PÂTISSIER / DESSERT PASS",
      systemLock: "FORGE-DST-004 // REV 1.0 // LOCKED",
      thermalTarget:
        "Fruit base chill: ≤5°C within 90 minutes of cooking. Crumble mix hold: ≤5°C airtight. Bake temp: NEEDS VALIDATION (approx. 180°C / 25–30 min — confirm with Head Chef). Service: crumble hot (minimum 70°C at centre), cream/ice cream cold on offset — hot/cold contrast is the product. Reheat to service: NEEDS VALIDATION (confirm oven reheat temp and time). Send window: ≤90 seconds from plate-complete.",
      yieldOutput: "20 portions per batch / approx. 200g fruit base + 80g crumble topping per cover",
      shelfLife: "Fruit base: 48 hours maximum at ≤5°C from preparation. Crumble mix: 72 hours maximum in airtight container at ≤5°C. Baked tray: 2-hour optimal texture window from bake. Beyond 2h: crumble texture degrades. Built and plated: immediate service only.",
      entropyClass: "Flow / Degradation",
      downstreamSystems: [],
      binaryPassSignals: [
        "Crumble texture: audible on tapping the surface — a dull thud indicates moisture absorption, reject",
        "Fruit base: visibly thickened, glossy — not running, not pooling liquid at dish edges",
        "Crumble peaks: defined texture visible at pass — rustic, not flat or compacted",
        "Balance: sweetness and acidity balanced — fruit tartness of Bramley cut through sugar gloss",
        "Contrast: hot crumble portion and cold cream/ice cream both at correct temperatures at pass",
        "Topping colour: deep golden, even — not pale (under-baked), not dark-brown-edged (over-baked)",
      ],
      rejectSignals: [
        "Wet or soft crumble topping — steam migration; reject tray entirely, Chaos Override activates, no rebake recovery",
        "Raw apple texture — insufficient cook in fruit base; return fruit base to heat, cook further before batching",
        "Burnt crumble edges — oven temp too high or tray position incorrect; reject tray, rebatch",
        "Thin running fruit liquor — insufficient reduction; reduce fruit base separately in pan before service",
        "Over-sweet finish — sugar balance failure; lemon juice correction — NEEDS VALIDATION: confirm correction method with Head Chef",
        "Cream melted on plate before pass — cream plated too early; plate cream at the last moment, not in advance",
      ],
      criticalFailureLaw:
        "Wet crumble topping — Chaos Override. Crumble mix compacted on fruit — steam trap, guaranteed moisture failure. Fruit base beyond 48h — discard, food safety and quality failure. Crumble mix beyond 72h — discard. Baked tray beyond 2-hour window without confirmed texture — reject tray. ANY ONE = product voided. The Crumble Law is constitutional — there is no partial recovery for a wet topping.",
      jemmaMapping: [
        {
          code: "J-DST-004-01",
          error: "Wet or softened crumble topping — steam migration",
          recovery: "Chaos Override activated. Reject entire tray — do not attempt rebake. Rebaking does not recover structural crispness; it compounds the moisture problem. Begin new batch: fresh crumble mix, fruit base reheated separately, new bake cycle. Log tray failure and identify whether the 2-hour window was exceeded or whether the crumble was compacted during loading.",
        },
        {
          code: "J-DST-004-02",
          error: "Fruit base too thin — running liquor, not thickened",
          recovery: "Separate fruit liquor into saucepan. Reduce on medium heat until thickened. Return to fruit base and fold. Do not add flour or cornflour without Head Chef authorisation (NEEDS VALIDATION: confirmed thickener protocol). Log cook time deficit for next batch.",
        },
        {
          code: "J-DST-004-03",
          error: "Pale crumble — under-baked, no deep golden colour",
          recovery: "Return tray to oven. Check oven temperature with probe — confirm at target temp. Continue baking until deep golden. Log oven temperature at time of failure — oven may need recalibration.",
        },
        {
          code: "J-DST-004-04",
          error: "Burnt crumble edges — over-baked or incorrect tray position",
          recovery: "Reject tray. Rebatch crumble. Check oven calibration and tray position. Crumble should be on middle rack. Rotate tray at midpoint of bake cycle if oven runs hot on one side.",
        },
        {
          code: "J-DST-004-05",
          error: "Fruit base beyond 48-hour hold — batch time exceeded",
          recovery: "Discard entire fruit base batch — food quality failure. Rebatch from fresh Bramley apples. Reinforce batch labelling: every GN tray labelled with preparation time and 48h discard deadline. No time extension permitted.",
        },
      ],
      recoveryMove:
        "Wet topping: Chaos Override — reject tray, full rebatch. Thin fruit: reduce separately, return to base. Pale crumble: return to oven, confirm oven temp. Burnt edges: reject tray, rebatch, check oven calibration. Flat acidity: lemon juice correction — NEEDS VALIDATION. Cream melted: plate cream at moment of send only. No partially-failed crumble exits this engine.",
      preServiceChecks: [
        "Fruit base: batch timestamp confirmed within 48-hour window — label visible and legible on every GN",
        "Fruit base: texture confirmed — thickened, not running; spoon drag test passes",
        "Crumble mix: batch timestamp confirmed within 72-hour window — airtight container sealed",
        "Crumble mix: texture confirmed — rough rubble, cold to touch, visible butter nuggets",
        "Baked trays: texture audit — tap surface, audible crip confirmed; within 2-hour window",
        "Cream / ice cream: double cream chilled 2–4°C or ice cream at correct service temp (Garde-Manger confirmed)",
        "Reheat method confirmed: oven or salamander — NOT microwave. Temperature and time NEEDS VALIDATION",
        "Allergen matrix: Gluten, Dairy, Sulphites confirmed — FOH briefed before first cover",
      ],
      atPassChecks: [
        "Crumble topping: audible tap test — crisp sound confirmed at pass by section chef",
        "Fruit base: visible through sides of dish — thickened, glossy, not running",
        "Crumble peaks: defined, rustic — not flat, not compacted",
        "Hot/cold contrast: crumble hot, cream/ice cream cold and offset — both confirmed",
        "Rim: clean — no fruit liquor drip, no crumble scatter on plate edge",
        "Send window: ≤90 seconds from plate-complete — FOH ready to take cover",
        "Allergen flags: Gluten, Dairy, Sulphites (sultanas) — FOH confirmed per cover",
      ],
    },
  });
  console.log("  ✅ DESSERT-004 Apple & Sultana Crumble — spec created");

  console.log("\n─────────────────────────────────────────────");
  console.log("✅ Dessert Engine migration complete.");
  console.log("   1 spec entry created in specs table.");
  process.exit(0);
}

seedDessertCrumble().catch((e) => {
  console.error("Dessert crumble seed failed:", e);
  process.exit(1);
});
