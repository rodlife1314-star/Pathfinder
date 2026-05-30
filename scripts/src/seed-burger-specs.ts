import { db, specsTable } from "@workspace/db";
import { inArray } from "drizzle-orm";

async function seedBurgerSpecs() {
  console.log("🍔 Burger Engine Migration — Phase 2B");
  console.log("─────────────────────────────────────────────");

  const burgerSpecIds = [
    "spec_burger_galyons_beef",
    "spec_burger_double_stack",
    "spec_burger_chipotle_chx",
    "spec_burger_bbq_pork",
    "spec_burger_new_york",
    "spec_burger_vegan",
  ];

  await db.delete(specsTable).where(inArray(specsTable.id, burgerSpecIds));
  console.log("  Cleared target Burger Engine spec slots for clean insert.");

  // ═══════════════════════════════════════════════════════════════════════════
  // SPEC 1 — Galyons Beef Burger (230g)
  // ═══════════════════════════════════════════════════════════════════════════
  await db.insert(specsTable).values({
    id: "spec_burger_galyons_beef",
    engineId: "eng_burger",
    engineSlug: "burger",
    dishName: "Galyons Beef Burger",
    description:
      "The signature burger. 230g hand-formed beef patty — the Sear Law governs this product absolutely. One patty, one sear, one constitutional standard. Mahogany crust on both sides is not aesthetic — it is structural. The sear is the flavour. A grey patty is a failed product. This burger does not leave the pass without proof of sear.",
    ingredients: [
      { name: "Beef patty, hand-formed 230g (80/20 chuck blend — NEEDS VALIDATION)", quantity: "230", unit: "g" },
      { name: "Brioche burger bun (seeded)", quantity: "1", unit: "unit" },
      { name: "American cheese slices", quantity: "2", unit: "slices" },
      { name: "House Burger Sauce (PREP-003)", quantity: "30", unit: "ml" },
      { name: "Shredded iceberg lettuce (cold barrier)", quantity: "30", unit: "g" },
      { name: "Beef tomato, sliced 8mm uniform", quantity: "1", unit: "slice" },
      { name: "Dill pickle slices", quantity: "3", unit: "slices" },
      { name: "Red onion, thinly sliced", quantity: "15", unit: "g" },
    ],
    steps: [
      "MISE-EN-PLACE (20-cover batch): Portion 230g beef patties on calibrated scale. Every patty weighed — no estimation. Tolerance: ±5g. Form as flat disc, 22–25mm depth, uniform edge. Refrigerate at 2–4°C on parchment-lined tray until service. Do not stack patties.",
      "MISE-EN-PLACE: Cold station loaded — shredded lettuce in perforated container (dry, no moisture), tomato sliced to 8mm (consistent thickness), pickle slices counted at 3 per cover, red onion sliced thin and held cold. Cover all garnish components. Refrigerate until service.",
      "MISE-EN-PLACE: House Burger Sauce (PREP-003) in labelled squeeze bottle. Confirmed: minimum 2-hour rest completed, temperature 2–4°C on probe, no separation. Sauce loaded and ready.",
      "GRILL PREP: Flat-top grill or cast-iron confirmed at minimum 260°C. Measure surface temp with infrared gun before first ticket and every 30 minutes during service. Below 260°C = no patties until temperature is recovered. This is the Sear Law — temperature is the gate.",
      "EXECUTE — SEAR (Sear Law): Place patty on grill surface. PRESS FIRMLY with burger press for the first 30 seconds — maximum contact surface, maximum Maillard reaction initiation. DO NOT LIFT OR MOVE the patty after initial press. Sear for minimum 2.5 minutes, first side. No peeking. No repositioning.",
      "FLIP — SINGLE FLIP ONLY: Flip patty once at 2.5 minutes. Place 2 American cheese slices on patty immediately. Cover with cloche or heat tent. Cook second side for 2 minutes. Internal probe target: 70°C minimum (NEEDS VALIDATION: confirm internal temp standard with Head Chef for medium specification).",
      "BUN: While patty is on second side, place brioche bun cut-face down on grill edge or toast zone. Toast 60–90 seconds until golden-brown cut face. PASS: golden, holds structure. REJECT: pale (re-toast), dark/burnt (discard bun).",
      "REST & CONFIRM: Lift patty from grill. 30-second rest — no longer. Confirm cheese: fully melted, flowing to patty edge. No white unmelted patches. Unmelted cheese = return to heat tent 20 seconds.",
      "BUILD — Stack Order (heel to crown): Heel → Sauce (15ml squeeze, even coverage) → Lettuce (30g spread, cold barrier protects heel from patty juice) → Tomato slice → Pickle slices (3, evenly spaced) → Patty with melted cheese → Red onion → Crown (15ml sauce to underside). Wrap or spike immediately.",
      "PASS CHECK — Fellini Finesse Layer: Build completed within 90 seconds of patty leaving grill. Patty internal temp 70°C+ (random probe audit per service). Sear crust visible — mahogany both sides. Cheese melted. Bun golden. Stack centred, no lean. Allergen confirmation: Gluten, Dairy, Egg, Mustard — FOH notified.",
    ],
    allergens: ["Gluten (Wheat)", "Dairy", "Egg (bun, sauce)", "Mustard (sauce)", "Sesame (seeded bun — NEEDS VALIDATION)"],
    portionWeight: "230g patty / full build approx. 450g",
    cookTimeMinutes: 5,
    holdingTempC: null,
    maxHoldingMinutes: 2,
    printSize: "A4",
    version: "1.0",
    approvedBy: "Head Chef Cole",
    state: "ACTIVE",
    serviceImpact: "SEVERE",
    failureClass: "THERMAL",
    extendedData: {
      controlLaw:
        "SEAR LAW: Grill minimum 260°C — surface temp confirmed with infrared gun before service and every 30 minutes. First-side sear: 2.5 minutes uninterrupted. First 30 seconds: burger press contact mandatory. ONE FLIP ONLY. A grey patty is a failed product — it does not leave this engine.",
      stationCommand: "GRILLARDIN",
      systemLock: "FORGE-BRG-001 // REV 1.0 // LOCKED",
      thermalTarget:
        "Grill surface: 260°C minimum. Internal patty: 70°C+ at serve (NEEDS VALIDATION for medium spec). First-side sear: 2.5 min. Second side: 2 min. Build window: 90 seconds post-patty. Pass temp: hot to the hand at crown.",
      yieldOutput: "1 cover per ticket / 20-cover mise-en-place batch",
      shelfLife: "Portioned raw patties: 24 hours at 2–4°C. Built burger: immediate service — no hold.",
      entropyClass: "Thermal / Sensory",
      downstreamSystems: [],
      binaryPassSignals: [
        "Sear crust: deep mahogany on BOTH sides — not grey, not pale, not charred black",
        "Cheese: fully melted, flowing to edge — no white unmelted areas",
        "Bun: golden cut-face — holds structure under thumb pressure",
        "Build time: within 90 seconds of patty leaving grill",
        "Stack: centred and upright — no lean, no collapse",
        "Internal temp 70°C+ confirmed (NEEDS VALIDATION: medium spec)",
      ],
      rejectSignals: [
        "Grey patty — grill below temp or patty moved during sear; discard patty, recover grill temp",
        "Pale bun — under-toasted; discard bun, re-toast replacement",
        "Unmelted cheese — heat tent not applied; return to tent 20 seconds",
        "Build time >120 seconds — temperature and texture compromised; discard and rebuild",
        "Stack lean >15° — structural failure; rebuild immediately",
        "Sauce separation visible in bottle — cold chain breach; discard bottle, use fresh from refrigerator",
      ],
      criticalFailureLaw:
        "Grey patty — insufficient sear. Below 260°C grill temperature at service start. Build time exceeding 2 minutes. Internal temp below minimum. ANY ONE = ticket voided, product discarded. The Sear Law is constitutional — it does not have exceptions.",
      jemmaMapping: [
        {
          code: "J-BRG-001-01",
          error: "Grey patty — grill below 260°C or patty disturbed during sear",
          recovery: "Discard patty. Recover grill temperature — confirm with infrared gun at 260°C+ before next patty. Log temperature failure.",
        },
        {
          code: "J-BRG-001-02",
          error: "Cheese not melted — heat tent not applied or insufficient time",
          recovery: "Return patty to heat tent for 20 further seconds. Re-assess melt. If still unmelted after 20 seconds: discard patty, check heat tent functionality.",
        },
        {
          code: "J-BRG-001-03",
          error: "Pale bun — under-toasted",
          recovery: "Discard bun. Toast replacement bun 90 seconds on grill edge. Confirm golden cut-face before assembly.",
        },
        {
          code: "J-BRG-001-04",
          error: "Build time exceeded 120 seconds",
          recovery: "Discard build. Log ticket. Identify assembly bottleneck. Cold station must be within arm's reach of grill — reorganise if not.",
        },
      ],
      recoveryMove:
        "Grey patty: discard, recover grill temp, rebuild. Pale bun: discard bun, re-toast, continue build. Unmelted cheese: 20-second heat tent — one attempt. Build time breach: discard build, identify cause. No partially-failed product exits this engine.",
      preServiceChecks: [
        "Grill surface confirmed 260°C+ on infrared gun — logged before service",
        "20-cover patty batch portioned, weighed, refrigerated at 2–4°C",
        "Cold station loaded: lettuce dry, tomato sliced 8mm, pickle counted, onion sliced",
        "House Burger Sauce confirmed: taste, consistency, temperature 2–4°C, label current",
        "Cheese slices pre-counted and accessible within arm's reach of grill",
        "Heat tent / cloche clean and positioned at grill station",
        "Allergen matrix confirmed: Gluten, Dairy, Egg, Mustard, Sesame — FOH briefed",
      ],
      atPassChecks: [
        "Sear crust visible — mahogany both sides confirmed at pass",
        "Cheese melted — flowing to edge, no white patches",
        "Bun golden — golden cut-face visible at base and crown",
        "Build within 90 seconds of patty off grill — time confirmed by section chef",
        "Stack upright, centred, not leaning — visual check at pass",
        "Allergen flags confirmed to FOH: Gluten, Dairy, Egg, Mustard, Sesame",
      ],
    },
  });
  console.log("  ✅ Galyons Beef Burger (230g) — spec created");

  // ═══════════════════════════════════════════════════════════════════════════
  // SPEC 2 — Double Stack Burger (2×150g)
  // ═══════════════════════════════════════════════════════════════════════════
  await db.insert(specsTable).values({
    id: "spec_burger_double_stack",
    engineId: "eng_burger",
    engineSlug: "burger",
    dishName: "Double Stack Burger",
    description:
      "Two 150g beef patties — the Synchronisation Law governs this product absolutely. Both patties on the grill at the same time. Both flip at the same time. Both lift at the same time. A staggered stack is a failed stack. Synchronisation is not a preference — it is the constitutional law of this product. The double stack is harder to execute than the signature burger precisely because it demands two objects in perfect temporal alignment.",
    ingredients: [
      { name: "Beef patty, hand-formed 150g (80/20 chuck blend — NEEDS VALIDATION)", quantity: "150", unit: "g × 2" },
      { name: "Brioche burger bun (seeded, sufficient depth for double stack)", quantity: "1", unit: "unit" },
      { name: "American cheese slices (2 per patty — NEEDS VALIDATION: 4 total or 2)", quantity: "2–4", unit: "slices" },
      { name: "House Burger Sauce (PREP-003)", quantity: "40", unit: "ml" },
      { name: "Shredded iceberg lettuce", quantity: "30", unit: "g" },
      { name: "Beef tomato, sliced 8mm", quantity: "1", unit: "slice" },
      { name: "Dill pickle slices", quantity: "4", unit: "slices" },
      { name: "Red onion, thinly sliced", quantity: "15", unit: "g" },
      { name: "Inter-layer sauce (NEEDS VALIDATION: sauce between patties — confirm with Head Chef)", quantity: "10", unit: "ml" },
    ],
    steps: [
      "MISE-EN-PLACE (20-cover batch): Portion TWO 150g patties per cover. Both patties from the same cover weighed and placed on the same parchment sheet — they travel as a pair. Total beef per cover: 300g. Refrigerate at 2–4°C. Never mix cover patties.",
      "MISE-EN-PLACE: Cold station loaded identically to Galyons Beef Burger — lettuce, tomato (8mm), pickle (4 per double), red onion. Sauce confirmed: 40ml per double cover.",
      "GRILL PREP: Surface temp confirmed 260°C+ with infrared gun. The double stack uses more grill real estate — confirm two adjacent positions clear and at equal temperature. Hot spots must be avoided — unequal heat produces unequal sear.",
      "EXECUTE — SYNCHRONISATION LAW: Place BOTH 150g patties on grill simultaneously, side by side. PRESS BOTH with burger press at the same time — one press each, simultaneously or within 5 seconds. 2.5-minute sear, first side. No individual adjustments. If one patty is behaving differently (flaring, uneven surface): note for rebuild assessment — do not correct mid-sear.",
      "SYNCHRONISED FLIP: At exactly 2.5 minutes, flip BOTH patties simultaneously. Apply cheese immediately to both — cheese allocation per cover: NEEDS VALIDATION (2 slices total or 2 per patty). Cover both with cloche. Second side: 2 minutes. Both lift simultaneously at 4.5 minutes total.",
      "BUN: Toast bun cut-face down during second-side cook. 60–90 seconds. Golden cut-face — not pale, not dark.",
      "REST & CONFIRM: Both patties off grill simultaneously. 30-second rest. Confirm cheese melt on BOTH patties — both must pass before build begins. If one fails melt: heat tent 20 seconds on the failing patty, other patty stays at rest temp.",
      "BUILD — Double Stack Order: Heel → Sauce (15ml) → Lettuce (30g, cold barrier) → Tomato slice → Pickle (2 slices) → PATTY 1 (with cheese) → Inter-layer sauce if applicable (NEEDS VALIDATION: 10ml) → Pickle (2 slices) → PATTY 2 (with cheese) → Red onion → Crown (sauce 15ml to underside). Spike through both patties to hold stack geometry.",
      "PASS CHECK — Synchronisation confirmed: Both patties identical sear colour. Build completed within 90 seconds of both patties leaving grill. Stack height appropriate — not leaning. Spike through stack. Wrap.",
      "ALLERGEN PASS: Gluten, Dairy, Egg, Mustard, Sesame confirmed to FOH. Double stack is the highest beef calorie count on the menu — flag to FOH for dietary enquiries.",
    ],
    allergens: ["Gluten (Wheat)", "Dairy", "Egg (bun, sauce)", "Mustard (sauce)", "Sesame (seeded bun — NEEDS VALIDATION)"],
    portionWeight: "300g total beef / full build approx. 600g",
    cookTimeMinutes: 5,
    holdingTempC: null,
    maxHoldingMinutes: 2,
    printSize: "A4",
    version: "1.0",
    approvedBy: "Head Chef Cole",
    state: "ACTIVE",
    serviceImpact: "HIGH",
    failureClass: "SYNCHRONIZATION",
    extendedData: {
      controlLaw:
        "SYNCHRONISATION LAW: Both 150g patties go to the grill simultaneously. Both flip simultaneously at 2.5 minutes. Both cheese simultaneously. Both lift simultaneously at 4.5 minutes. A staggered execution produces one cold patty and one hot patty in the same build. A staggered stack is a failed stack.",
      stationCommand: "GRILLARDIN",
      systemLock: "FORGE-BRG-002 // REV 1.0 // LOCKED",
      thermalTarget:
        "Grill surface: 260°C minimum on both patty positions. Both patties identical surface contact. Both internal: 70°C+ simultaneously. Build window: 90 seconds from dual lift.",
      yieldOutput: "1 cover per ticket / 20-cover mise-en-place batch (40 × 150g patties)",
      shelfLife: "Portioned raw patties: 24 hours at 2–4°C. Built burger: immediate service only.",
      entropyClass: "Synchronisation / Structural",
      downstreamSystems: [],
      binaryPassSignals: [
        "Both patties: identical mahogany sear crust — any colour difference indicates synchronisation failure",
        "Both patties: cheese fully melted before build begins",
        "Stack: spike through both patties — structural integrity confirmed",
        "Build time: within 90 seconds of dual lift from grill",
        "Stack height: appropriate and upright — no lean, no collapse",
        "Bun: golden cut-face, structural integrity under double-patty load",
      ],
      rejectSignals: [
        "Patties seared out of sync — one darker than the other; discard mismatched patties, rebuild from scratch",
        "Build with one patty resting while other patty still on grill — synchronisation violated; void ticket",
        "Stack lean — spike not through both patties or stack not centred; re-spike and reset",
        "Cheese melt on one patty only — rebuild delayed; heat tent both patties 20 seconds, reassess",
        "Build time >120 seconds — discard and rebuild",
      ],
      criticalFailureLaw:
        "Synchronisation violation — one patty cooked ahead of the other. Unequal sear colour on the two patties. Build assembled with one cold patty. ANY ONE = ticket voided, both patties discarded. You cannot rebuild a double stack with one good patty and one reject.",
      jemmaMapping: [
        {
          code: "J-BRG-002-01",
          error: "Patties seared out of sync — unequal colour",
          recovery: "Void ticket. Discard both patties — the failed one AND the correctly-seared one (they cannot be mixed into a new build). Restart from two fresh patties simultaneously.",
        },
        {
          code: "J-BRG-002-02",
          error: "One patty's cheese not melted at build time",
          recovery: "Heat tent both patties 20 seconds (do not separate them at this stage). If cheese still unmelted on one patty: discard both, void ticket. You cannot use a mismatched melt stack.",
        },
        {
          code: "J-BRG-002-03",
          error: "Stack collapses during build — bun not structurally sufficient",
          recovery: "Discard build. Check bun supplier batch — if structural failure persists across multiple covers, raise with Head Chef. Switch to double-spike method.",
        },
        {
          code: "J-BRG-002-04",
          error: "Build time exceeded 120 seconds",
          recovery: "Discard build. Reassess mise-en-place positioning. Cold station must be within one arm's reach of grill. Double stack requires faster assembly than single patty.",
        },
      ],
      recoveryMove:
        "Synchronisation failure: void ticket, discard both patties. Cannot use one good patty from a failed sync. Cheese melt failure: heat tent both 20 seconds — one attempt. Structural collapse: discard build, report bun quality. Build time breach: discard and identify assembly bottleneck.",
      preServiceChecks: [
        "Grill confirmed 260°C+ — two adjacent positions clear and at equal temperature",
        "40 patties (150g each) portioned and paired per cover on parchment, refrigerated 2–4°C",
        "Cold station loaded: double pickle count (4 per cover), double sauce volume (40ml)",
        "Cheese count confirmed: NEEDS VALIDATION (2 or 4 per cover) — pre-counted per cover",
        "Spike/toothpick ready at build station — mandatory for double stack geometry",
        "Cloche large enough to cover two patties simultaneously — confirmed at station",
      ],
      atPassChecks: [
        "Sear colour: both patties identical mahogany — visual match confirmed at pass",
        "Cheese: both fully melted — no unmelted areas on either patty",
        "Spike through both patties — structural integrity confirmed",
        "Stack upright, no lean — visual check before sending",
        "Allergen flags: Gluten, Dairy, Egg, Mustard, Sesame — FOH confirmed",
      ],
    },
  });
  console.log("  ✅ Double Stack Burger (2×150g) — spec created");

  // ═══════════════════════════════════════════════════════════════════════════
  // SPEC 3 — Chipotle Buttermilk Chicken Burger
  // ═══════════════════════════════════════════════════════════════════════════
  await db.insert(specsTable).values({
    id: "spec_burger_chipotle_chx",
    engineId: "eng_burger",
    engineSlug: "burger",
    dishName: "Chipotle Buttermilk Chicken Burger",
    description:
      "Buttermilk-brined, seasoned-flour fried chicken breast on brioche — the Crust Law governs this product absolutely. The crust is the burger. A wet, pale, or soft crust is a failed product without exception. Fry temperature controls the outcome — insufficient fry temp produces a pale, soft crust that the bun absorbs within 60 seconds. The chicken must be visibly shattered on the surface. The Chipotle Lime Mayo (PREP-004) is the signature flavour bridge.",
    ingredients: [
      { name: "Free-range chicken breast, butterflied and scored (weight NEEDS VALIDATION — approx. 200g)", quantity: "~200", unit: "g" },
      { name: "Buttermilk brine (24h minimum, 48h preferred — NEEDS VALIDATION: seasoning spec)", quantity: "per", unit: "batch" },
      { name: "Seasoned flour coating (NEEDS VALIDATION: spice blend — paprika, garlic, cayenne, salt)", quantity: "per", unit: "dredge" },
      { name: "Chipotle Lime Mayo (PREP-004)", quantity: "35", unit: "ml" },
      { name: "Brioche burger bun (plain or seeded — NEEDS VALIDATION)", quantity: "1", unit: "unit" },
      { name: "Shredded iceberg lettuce", quantity: "30", unit: "g" },
      { name: "Beef tomato, sliced 8mm", quantity: "1", unit: "slice" },
      { name: "Sliced jalapeños (NEEDS VALIDATION: pickled or fresh, quantity per cover)", quantity: "TBC", unit: "slices" },
    ],
    steps: [
      "BRINE — 24h MINIMUM (batch prep, not service execution): Submerge butterflied chicken breasts fully in seasoned buttermilk brine. Cover, label with brine start time and discard deadline. Refrigerate at 2–4°C. Minimum 24 hours, maximum 48 hours. Brine beyond 48h: texture breakdown begins — discard. This step happens in prep, not at service.",
      "MISE-EN-PLACE (20-cover batch): Remove brined chicken from refrigerator. Drain excess buttermilk — not bone-dry, slight coating is the adhesion layer for the flour. Dredge in seasoned flour: coat generously, press flour into chicken, shake off excess. Double-dredge for maximum crust thickness: dip back in buttermilk briefly, re-dredge in flour. Rest on wire rack 10 minutes minimum post-dredge — resting develops the coating adhesion.",
      "MISE-EN-PLACE: Cold station loaded — Chipotle Lime Mayo (PREP-004) in squeeze bottle, confirmed 2–4°C, taste-checked. Lettuce dry and cold. Tomato sliced. Jalapeños portioned (NEEDS VALIDATION: quantity and preparation).",
      "FRY PREP — CRUST LAW: Fryer oil confirmed at 175°C (NEEDS VALIDATION: confirm fry temp with Head Chef). Temperature measured with calibrated probe — not estimated. Below 175°C = pale, soft, oil-saturated crust. Above 185°C = exterior burns before interior reaches 75°C. The fry temp window is narrow — it is the constitutional gate of this product.",
      "EXECUTE — FRY (Crust Law): Lower chicken into oil at 175°C. Fry for NEEDS VALIDATION minutes (dependent on breast thickness — confirm fry time with Head Chef, approximately 6–8 minutes for 200g breast). Do not crowd fryer — maximum 3 breasts at once (NEEDS VALIDATION). Internal temp target: 75°C minimum. Probe-check every cover during audit.",
      "DRAIN — CRUST PRESERVATION: Lift chicken from fryer. Drain on wire rack for 30 seconds minimum — NEVER drain on paper towel (paper towel steams the crust and softens it). Wire rack only. The crust must remain audibly crunchy — if you can hear it from 30cm away, it is passing.",
      "BUN: Toast brioche bun cut-face down while chicken drains. 60–90 seconds. Golden cut-face.",
      "BUILD — Stack Order: Heel → Chipotle Lime Mayo (20ml, spread to edge of heel) → Lettuce (30g, cold barrier) → Tomato slice → Jalapeños → CHICKEN (crust-side up, centred on lettuce) → Crown (15ml Chipotle Lime Mayo to underside). Wrap immediately — this burger has height from the crust and needs structural wrap to travel to the pass.",
      "PASS CHECK — Fellini Finesse Layer: Crust visible and audibly crunchy — tap the chicken surface with a finger. Internal 75°C+ confirmed on audit. Chipotle Lime Mayo applied both surfaces. Build time: within 60 seconds of chicken leaving fryer (faster build window than beef — crust degrades faster than beef sear).",
      "ALLERGEN PASS: This burger contains Gluten, Dairy (buttermilk), Egg (bun/sauce), Mustard (NEEDS VALIDATION if mustard in coating). No shared fryer with shellfish or nut products — confirm fryer allergen status. Chipotle Lime Mayo contains Egg — flag to FOH.",
    ],
    allergens: ["Gluten (Wheat)", "Dairy (buttermilk)", "Egg (bun, sauce)", "Mustard (NEEDS VALIDATION — coating spec)", "Sesame (bun — NEEDS VALIDATION)"],
    portionWeight: "~200g chicken breast / full build approx. 420g",
    cookTimeMinutes: 8,
    holdingTempC: null,
    maxHoldingMinutes: 2,
    printSize: "A4",
    version: "1.0",
    approvedBy: "Head Chef Cole",
    state: "ACTIVE",
    serviceImpact: "HIGH",
    failureClass: "THERMAL",
    extendedData: {
      controlLaw:
        "CRUST LAW: Fry oil at 175°C — measured, not estimated. Wire rack drain only — paper towel is prohibited. Build within 60 seconds of chicken leaving fryer. A pale, soft, or wet crust is a failed product. If you cannot hear the crust from 30cm, it has failed.",
      stationCommand: "FRITURIER",
      systemLock: "FORGE-BRG-003 // REV 1.0 // LOCKED",
      thermalTarget:
        "Fry oil: 175°C (NEEDS VALIDATION). Internal chicken: 75°C minimum. Build window: 60 seconds from fryer. Brine temp: 2–4°C throughout. Chipotle Lime Mayo: 2–4°C at service.",
      yieldOutput: "1 cover per ticket / 20-cover brine batch (24–48h lead time)",
      shelfLife: "Brined uncooked chicken: 48 hours maximum from brine start. Dredged pre-service: max 2 hours on wire rack at ambient. Fried: immediate service only.",
      entropyClass: "Thermal / Structural",
      downstreamSystems: [],
      binaryPassSignals: [
        "Crust: visually shattered surface — golden-brown with visible texture peaks",
        "Audible crust: tap with finger, crisp sound detectable at 30cm",
        "Internal temp: 75°C+ confirmed on probe",
        "Chipotle Lime Mayo: applied both heel and crown surfaces, warm orange-blush visible",
        "Build time: within 60 seconds of leaving fryer",
        "No crust moisture absorption — crust remains proud of lettuce and bun surface",
      ],
      rejectSignals: [
        "Pale or soft crust — oil below 175°C or brine excess not drained; discard",
        "Dark or burnt crust — oil above 185°C or excess fry time; discard",
        "Wet bottom surface — drained on paper towel; discard chicken, drain on wire rack for next",
        "Build time >90 seconds — crust has steamed against lettuce; discard build",
        "Internal temp below 75°C — food safety failure; return to fryer (one attempt only)",
        "Chipotle Lime Mayo absent or wrong sauce used — rebuild immediately",
      ],
      criticalFailureLaw:
        "Internal temp below 75°C. Pale or soft crust from temperature failure. Paper towel drain — crust steamed. Build time >90 seconds. ANY ONE = product discarded. The Crust Law and food safety law operate simultaneously — internal temp is never negotiable.",
      jemmaMapping: [
        {
          code: "J-BRG-003-01",
          error: "Pale, soft crust — oil below 175°C",
          recovery: "Discard product. Recover oil temperature to 175°C — confirm with probe. Do not add cold chicken to under-temp oil. Log temperature breach.",
        },
        {
          code: "J-BRG-003-02",
          error: "Internal temp below 75°C",
          recovery: "Return to fryer for 90 further seconds. Re-probe. If still below 75°C: discard. Log as food safety incident. Do not pass under-cooked chicken under any circumstance.",
        },
        {
          code: "J-BRG-003-03",
          error: "Crust soft after wire rack drain — paper towel used",
          recovery: "Discard product. Reinforce wire rack drain protocol at station. Paper towel is prohibited in this build.",
        },
        {
          code: "J-BRG-003-04",
          error: "Brine shelf life exceeded — chicken past 48h in brine",
          recovery: "Discard all brined chicken from that batch. Check brine labels. Brief kitchen team on 48-hour hard stop. Begin new brine batch immediately.",
        },
      ],
      recoveryMove:
        "Internal temp failure: 90-second fryer return — one attempt, then discard. Oil temp failure: recover oil, discard current product. Paper towel drain: discard product, reinforce protocol. Brine overshoot: discard batch, rebrine. No partially-failed chicken exits this engine.",
      preServiceChecks: [
        "Fryer oil confirmed at 175°C on calibrated probe — logged before service",
        "Brined chicken confirmed within 48-hour window — brine labels checked",
        "Wire rack positioned at fryer — no paper towels at this station",
        "Dredged chicken held on wire rack at ambient — no longer than 2 hours pre-service",
        "Chipotle Lime Mayo (PREP-004) confirmed: taste, temperature 2–4°C, no separation, label current",
        "Allergen matrix confirmed — fryer not shared with shellfish or nuts (NEEDS VALIDATION: full allergen fryer audit)",
      ],
      atPassChecks: [
        "Crust: visual and audible — tap test confirms crunch from 30cm",
        "Internal: 75°C+ on random cover audit",
        "Chipotle Lime Mayo: warm orange-blush visible on both surfaces of build",
        "Build time: within 60 seconds of leaving fryer — section chef confirms",
        "Allergen flags: Gluten, Dairy, Egg, Mustard (TBC) — FOH notified per cover",
      ],
    },
  });
  console.log("  ✅ Chipotle Buttermilk Chicken Burger — spec created");

  // ═══════════════════════════════════════════════════════════════════════════
  // SPEC 4 — BBQ Pulled Pork Burger
  // ═══════════════════════════════════════════════════════════════════════════
  await db.insert(specsTable).values({
    id: "spec_burger_bbq_pork",
    engineId: "eng_burger",
    engineSlug: "burger",
    dishName: "BBQ Pulled Pork Burger",
    description:
      "Slow-cooked pulled pork shoulder, BBQ-glazed, loaded on brioche. The Balance Law governs sauce-to-pork ratio — too much BBQ sauce produces structural collapse. The Drain Law governs pork moisture — undrained pulled pork saturates the heel and destroys build geometry within 60 seconds. Two constitutional laws. Both must pass simultaneously. This burger is a patience build — rushing either law produces a discard.",
    ingredients: [
      { name: "BBQ pulled pork (slow-cooked shoulder, shredded — NEEDS VALIDATION: cook time and seasoning spec)", quantity: "180", unit: "g" },
      { name: "BBQ sauce (NEEDS VALIDATION: house-made or supplier, spec and brand)", quantity: "30", unit: "ml applied warm + 15ml finish" },
      { name: "Brioche burger bun (plain — NEEDS VALIDATION: plain or seeded for pork build)", quantity: "1", unit: "unit" },
      { name: "Master Slaw with dressing (PREP-006, dressed max 1h before)", quantity: "50", unit: "g dressed" },
      { name: "Dill pickle slices", quantity: "3", unit: "slices" },
      { name: "Red onion, thinly sliced", quantity: "15", unit: "g" },
      { name: "Bone Reduction — optional glaze base (PREP-002 — NEEDS VALIDATION: if used in BBQ sauce)", quantity: "TBC", unit: "" },
    ],
    steps: [
      "PORK PREP (batch — not service execution): Pulled pork slow-cooked and shredded (NEEDS VALIDATION: internal cook temp, cook method, hold and reheat protocol from Head Chef). Shredded pork stored at 2–4°C. For service: portion 180g per cover into individual ramekins or GN bays. Label batch time.",
      "REHEAT — Balance Law begins here: Place 180g pork portion in pan or salamander. Add 30ml BBQ sauce to pan. Heat together on medium heat, stirring gently, until pork reaches minimum 75°C internal and sauce is fully incorporated. Do not boil — boiling reduces sauce aggressively and throws off Balance Law ratio.",
      "DRAIN LAW — MANDATORY: Transfer sauced pork to perforated insert or wire strainer. Hold for 30 seconds — drain visible excess liquid. The pork should be glazed, moist, and cohesive — NOT wet, NOT swimming in liquid. If liquid pools in strainer after 30 seconds: pork was over-wet; press lightly with spatula to remove more moisture.",
      "MISE-EN-PLACE: Confirm dressed slaw (PREP-006) has been dressed within the 1-hour window. Slaw cold from refrigerator. Pickles counted (3 per cover). Red onion sliced thin.",
      "BUN: Toast brioche bun cut-face down on grill or flat-top. 60–90 seconds. Golden cut-face. The pork burger bun must be more robustly toasted than beef builds — the pork carries more structural moisture load.",
      "BUILD — Stack Order: Heel → Slaw (50g, spread to edges — the moisture barrier and structural base) → Pickle slices (3) → PORK (180g, drained, sauced — load centrally) → Red onion → Finish: 15ml BBQ sauce drizzled over pork crown before top bun. Crown placed immediately. Wrap or spike.",
      "PASS CHECK — Balance Law: Pork visible at build sides — not overfilled (collapse risk) and not underfilled (flavour failure). BBQ sauce: present and glossy but not pooling at base. Slaw: structural and dry at base — not weeping liquid. Heel: firm, not saturated.",
      "PASS CHECK — Drain Law: Lift the burger — no liquid should drip from the base within 10 seconds. A dripping burger is a failed drain. Rebuild: drain pork again for 45 seconds, rebuild.",
      "ALLERGEN PASS: This burger's allergen profile includes slaw dressing (PREP-006: Egg, Mustard) and the brioche bun (Gluten, Egg). Confirm BBQ sauce allergen content (NEEDS VALIDATION: sulphites, celery, mustard in BBQ sauce). Full allergen declaration to FOH.",
    ],
    allergens: ["Gluten (Wheat)", "Egg (bun, slaw dressing)", "Mustard (slaw dressing)", "Sulphites (BBQ sauce — NEEDS VALIDATION)", "Celery (slaw dressing)"],
    portionWeight: "180g pork / full build approx. 500g",
    cookTimeMinutes: 10,
    holdingTempC: 75,
    maxHoldingMinutes: 120,
    printSize: "A4",
    version: "1.0",
    approvedBy: "Head Chef Cole",
    state: "ACTIVE",
    serviceImpact: "HIGH",
    failureClass: "STRUCTURAL",
    extendedData: {
      controlLaw:
        "BALANCE LAW: BBQ sauce at 30ml warm application + 15ml finish — no free-pour. DRAIN LAW: 30-second drain on perforated insert after saucing — mandatory. No liquid drip from base within 10 seconds of build completion. Both laws must pass simultaneously. A glazed, moist, cohesive pork build is the only acceptable outcome.",
      stationCommand: "SAUCIER / GARDE MANGER",
      systemLock: "FORGE-BRG-004 // REV 1.0 // LOCKED",
      thermalTarget:
        "Pork reheat: 75°C internal minimum. BBQ sauce: warm (not boiling) during application. Slaw: 2–4°C. Service hold for pre-portioned pork: 75°C in bain-marie, maximum 2 hours.",
      yieldOutput: "1 cover per ticket / pork batch serves NEEDS VALIDATION covers per cook",
      shelfLife: "Pulled pork: NEEDS VALIDATION (slow-cooked protocol — confirm shelf life with Head Chef). Dressed slaw: 1 hour from application. Built burger: immediate service only.",
      entropyClass: "Structural / Sensory",
      downstreamSystems: [],
      binaryPassSignals: [
        "Pork: glazed, moist, cohesive — not wet, not dry, not sauce-drowned",
        "Drain test: no liquid drip from base within 10 seconds of build",
        "Slaw: structural at base — no liquid weeping at heel",
        "BBQ sauce: glossy crown — present but not pooling",
        "Heel: firm, not saturated — bun integrity holds under thumb pressure",
        "Internal pork temp: 75°C+ before saucing confirmed",
      ],
      rejectSignals: [
        "Liquid drip from base — drain insufficient; drain 45 further seconds, rebuild",
        "Saturated heel — slaw weeping or pork over-wet; discard build, re-drain pork, re-dress slaw",
        "No sauce gloss on pork — balance law missed; add 15ml BBQ finish, reassess",
        "Pork below 75°C internal — food safety failure; return to heat",
        "Slaw beyond 1-hour dress window — discard slaw, re-dress fresh portion",
        "BBQ sauce pooling at base — over-application; rebuild with correct 30ml + 15ml split",
      ],
      criticalFailureLaw:
        "Pork internal below 75°C — food safety failure. Liquid drip from base — structural failure. Slaw beyond 1-hour dress window — temporal failure. ANY ONE = rebuild or discard. The Balance Law and Drain Law cannot be waived. A wet, collapsing pulled pork burger is a commercial failure.",
      jemmaMapping: [
        {
          code: "J-BRG-004-01",
          error: "Liquid dripping from base — drain failure",
          recovery: "Do not send. Return pork to perforated drain. Drain 45 further seconds with light spatula press. Rebuild. If still dripping after second drain: check pork cook — it may be over-wet from cook method.",
        },
        {
          code: "J-BRG-004-02",
          error: "Heel saturated — slaw weeping liquid",
          recovery: "Discard build. Check slaw dress time — if beyond 1-hour window: discard slaw, re-dress fresh portion. If within window: check slaw dressing emulsion for separation.",
        },
        {
          code: "J-BRG-004-03",
          error: "Pork below 75°C internal before saucing",
          recovery: "Return pork to pan, heat to 75°C minimum. Do not sauce until temp confirmed. Log temperature failure.",
        },
        {
          code: "J-BRG-004-04",
          error: "Over-sauced — BBQ sauce pooling at base",
          recovery: "Discard build. Reinforce 30ml warm + 15ml finish measurement discipline. Introduce measuring spoon or dedicated sauce ladle at this station.",
        },
      ],
      recoveryMove:
        "Drain failure: drain 45 further seconds — one additional attempt. Saturated heel: discard build, source new components. Under-temp pork: return to heat. Over-sauce: discard build, measure correctly on next. Slaw time breach: discard slaw, re-dress. No wet burger exits this engine.",
      preServiceChecks: [
        "Pulled pork portioned and reheated to 75°C — confirmed on probe, held in bain-marie at 75°C",
        "BBQ sauce measured: 30ml application + 15ml finish — portion control vessel at station",
        "Dressed slaw (PREP-006): dress time logged, within 1-hour window at service start",
        "Perforated insert or wire strainer at pork station — mandatory for drain law",
        "Brioche bun confirmed: structurally sound batch, golden when toasted",
        "Allergen matrix: NEEDS VALIDATION (BBQ sauce full allergen declaration required before service)",
      ],
      atPassChecks: [
        "Drain test: burger held for 10 seconds, no drip from base — confirmed",
        "Pork: glazed surface visible at sides of build — not drowned, not dry",
        "Slaw: structural at base, green-white visible, not wilted",
        "BBQ sauce: glossy crown visible before lid closes",
        "Allergen flags: Gluten, Egg, Mustard, Celery, Sulphites (TBC) — FOH confirmed",
      ],
    },
  });
  console.log("  ✅ BBQ Pulled Pork Burger — spec created");

  // ═══════════════════════════════════════════════════════════════════════════
  // SPEC 5 — New York Burger (Pastrami)
  // ═══════════════════════════════════════════════════════════════════════════
  await db.insert(specsTable).values({
    id: "spec_burger_new_york",
    engineId: "eng_burger",
    engineSlug: "burger",
    dishName: "New York Burger (Pastrami)",
    description:
      "Beef patty topped with steam-warmed pastrami and Swiss cheese — the Stack Law governs the geometry of this product. The pastrami is not stacked flat. It is folded into a controlled dome above the patty. The Stack Law defines the order: beef below, mustard bridge, pastrami dome, Swiss on top of dome. This burger has the most complex geometry on the menu. It must be assembled in sequence. There is no improvisation in the New York.",
    ingredients: [
      { name: "Beef patty, hand-formed (NEEDS VALIDATION: 200g or 230g for NY spec)", quantity: "200", unit: "g" },
      { name: "Pastrami, thinly sliced (steam-warmed to 65°C min)", quantity: "80", unit: "g" },
      { name: "Swiss cheese slices (Emmental or Gruyère — NEEDS VALIDATION)", quantity: "2", unit: "slices" },
      { name: "American mustard or English mustard (NEEDS VALIDATION: type for NY doctrine)", quantity: "10", unit: "ml" },
      { name: "Brioche or pretzel bun (NEEDS VALIDATION: bun type for NY build)", quantity: "1", unit: "unit" },
      { name: "Shredded iceberg lettuce", quantity: "20", unit: "g" },
      { name: "Dill gherkin slices", quantity: "4", unit: "slices" },
      { name: "Red onion, thinly sliced", quantity: "10", unit: "g" },
      { name: "House Burger Sauce or mustard-mayo (NEEDS VALIDATION: sauce spec for NY)", quantity: "25", unit: "ml" },
    ],
    steps: [
      "MISE-EN-PLACE (20-cover batch): Portion beef patties per NY spec weight (NEEDS VALIDATION: 200g or 230g). Portion pastrami at 80g per cover — slice to consistent thinness. Steam-warm pastrami: bring steamer or bain-marie to temperature. Hold pastrami warm at 65°C+ in covered GN tray. Do not grill the pastrami — grilling dries it. Steam only.",
      "MISE-EN-PLACE: Cold station loaded — lettuce (20g, lighter than other builds), gherkin (4 slices per cover), red onion (10g). Mustard in squeeze bottle or ramekin — 10ml per cover. Sauce confirmed and available.",
      "GRILL — SEAR LAW applies: Beef patty to grill at 260°C+ (same sear law as Galyons Beef Burger). Press first 30 seconds. 2.5 minutes first side, no movement. Flip. Apply Swiss cheese immediately. Cover with cloche. 2 minutes second side.",
      "PASTRAMI — Stack Law begins: While patty is on second side, prepare pastrami fold. Take 80g warm pastrami strips. Fold each strip into a loose, layered fold — not flat, not balled. The fold creates the dome geometry that defines the NY stack. Pre-folded pastrami holds at 65°C+ in covered tray until needed.",
      "BUN: Toast bun cut-face down 60–90 seconds. Golden cut-face. For NY build: mustard applied to heel before other components — the mustard layer is the base flavour of this burger, not a secondary element.",
      "BUILD — Stack Law Order (heel to crown): Heel → Mustard (10ml, spread to edge) → Lettuce (20g, cold barrier) → Gherkin slices (4) → PATTY (with Swiss cheese) → PASTRAMI DOME (80g, folded into dome above cheese — centred, not flat) → Red onion → Crown (sauce to underside). Spike through pastrami dome and patty to hold stack geometry. This spike is mandatory — the dome will shift without it.",
      "PASS CHECK — Stack Law: Pastrami dome visible above bun height when assembled — the NY burger should have height. Swiss cheese flowing down patty sides beneath the pastrami dome. Mustard scent detectable at pass. Stack upright and spiked.",
      "ALLERGEN PASS: This build contains Gluten, Dairy (Swiss cheese), Egg (bun, sauce), Mustard. Pastrami allergen status: NEEDS VALIDATION (check curing spices and supplier allergen declaration). FOH briefed on full allergen profile before first ticket.",
    ],
    allergens: ["Gluten (Wheat)", "Dairy (Swiss cheese)", "Egg (bun, sauce)", "Mustard", "Sulphites (pastrami curing — NEEDS VALIDATION)"],
    portionWeight: "~200g patty + 80g pastrami / full build approx. 480g",
    cookTimeMinutes: 6,
    holdingTempC: null,
    maxHoldingMinutes: 2,
    printSize: "A4",
    version: "1.0",
    approvedBy: "Head Chef Cole",
    state: "ACTIVE",
    serviceImpact: "HIGH",
    failureClass: "STRUCTURAL",
    extendedData: {
      controlLaw:
        "STACK LAW: Pastrami is folded into a dome above the patty — never flat, never balled. Swiss cheese on patty below the dome. Mustard on heel as the base flavour layer. Stack spiked through dome and patty. A flat pastrami stack is a failed stack. The geometry is constitutional.",
      stationCommand: "GRILLARDIN / GARDE MANGER",
      systemLock: "FORGE-BRG-005 // REV 1.0 // LOCKED",
      thermalTarget:
        "Grill: 260°C+. Patty internal: 70°C+ (NEEDS VALIDATION: medium spec). Pastrami service temp: 65°C minimum — warm to the touch, not cold, not boiling. Build window: 90 seconds from patty lift.",
      yieldOutput: "1 cover per ticket / 20-cover mise-en-place batch",
      shelfLife: "Portioned raw patties: 24 hours at 2–4°C. Warm pastrami: 2-hour bain-marie hold at 65°C max. Built burger: immediate service.",
      entropyClass: "Structural / Commercial",
      downstreamSystems: [],
      binaryPassSignals: [
        "Pastrami: dome geometry visible above bun profile — not flat",
        "Swiss cheese: melted and flowing down patty sides beneath pastrami dome",
        "Mustard: scent detectable at pass — heel confirmation",
        "Spike: through dome and patty — structural integrity confirmed",
        "Patty: mahogany sear crust both sides — Sear Law compliance",
        "Pastrami: warm (65°C+) — not cold, steamed not grilled",
      ],
      rejectSignals: [
        "Flat pastrami — not folded into dome; rebuild pastrami layer",
        "Cold pastrami — below 65°C; return to steam hold, rebuild",
        "Swiss cheese unmelted — heat tent not applied; return to tent 20 seconds",
        "No mustard on heel — essential layer missing; discard build, rebuild from heel",
        "Stack not spiked — dome will shift in transit; spike immediately",
        "Stack lean — pastrami dome off-centre; rebuild pastrami fold",
      ],
      criticalFailureLaw:
        "Flat pastrami — Stack Law violated. Cold pastrami (<65°C) — thermal failure. No mustard on heel — doctrine failure. Patty grey — Sear Law failure. ANY ONE = discard build. The New York Burger has the most complex geometry on the menu — complexity demands discipline.",
      jemmaMapping: [
        {
          code: "J-BRG-005-01",
          error: "Flat pastrami — dome not formed",
          recovery: "Remove pastrami from build. Refold into dome. Spike and reassemble. If pastrami has cooled below 65°C during this process: return to steam hold for 1 minute before rebuilding.",
        },
        {
          code: "J-BRG-005-02",
          error: "Pastrami below 65°C — cold at build",
          recovery: "Remove pastrami from build. Return to steam bain-marie at 65°C for 2 minutes. Reassess patty temperature — if patty has cooled during this wait: discard patty and pastrami, void ticket, rebuild entirely.",
        },
        {
          code: "J-BRG-005-03",
          error: "Swiss cheese not melted on patty",
          recovery: "Heat tent 20 seconds on patty. Confirm melt. One attempt. If still unmelted: discard patty, check heat tent function.",
        },
        {
          code: "J-BRG-005-04",
          error: "Mustard layer absent — heel dry",
          recovery: "Discard build. Mustard is a foundational layer in the Stack Law — it cannot be added retrospectively without voiding the build geometry. Rebuild from heel.",
        },
      ],
      recoveryMove:
        "Flat pastrami: refold and spike — one attempt. Cold pastrami: steam hold, reassess at 65°C. Swiss unmelted: 20-second tent — one attempt. No mustard: void build, rebuild. Grey patty: discard, recover grill. No partially-failed New York exits this engine.",
      preServiceChecks: [
        "Pastrami steam hold confirmed: 65°C+ in covered bain-marie, portioned at 80g per cover",
        "Patties portioned to NY spec weight — confirmed on scale",
        "Mustard in squeeze bottle at cold station — 10ml per cover",
        "Swiss cheese slices counted and accessible at grill station",
        "Spike/toothpick mandatory at build station",
        "Allergen NEEDS VALIDATION: pastrami curing allergens — confirm with supplier before service",
      ],
      atPassChecks: [
        "Dome: pastrami dome visible above bun profile — height confirmed visually",
        "Swiss cheese: visible flow down patty side beneath dome",
        "Spike through stack — confirmed by section chef",
        "Sear: mahogany crust on patty visible at build sides",
        "Pastrami warm — steaming slightly at pass",
        "Allergen flags: Gluten, Dairy, Egg, Mustard, Sulphites (TBC) — FOH confirmed",
      ],
    },
  });
  console.log("  ✅ New York Burger (Pastrami) — spec created");

  // ═══════════════════════════════════════════════════════════════════════════
  // SPEC 6 — The Galyons Vegan (Specialist)
  // ═══════════════════════════════════════════════════════════════════════════
  await db.insert(specsTable).values({
    id: "spec_burger_vegan",
    engineId: "eng_burger",
    engineSlug: "burger",
    dishName: "The Galyons Vegan (Specialist)",
    description:
      "A specialist allergen-segregated product. The Drain Law and the Cross-Contamination Zero-Tolerance Law govern this burger jointly and simultaneously. Zero contact with any animal protein, dairy, or egg — at every stage: storage, prep, grill surface, equipment, and hands. This is not an operational preference. This is a legal obligation. Dedicated equipment is mandatory. No shared surfaces. No shared utensils. The vegan guest has placed their trust in this engine — that trust is the highest law.",
    ingredients: [
      { name: "Vegan patty (NEEDS VALIDATION: brand, type, weight, cook method)", quantity: "TBC", unit: "unit" },
      { name: "Vegan brioche bun (NEEDS VALIDATION: confirm egg-free and dairy-free with supplier)", quantity: "1", unit: "unit" },
      { name: "Vegan chipotle mayo (NEEDS VALIDATION: separate vegan mayo product — PREP-004 uses egg-based mayo)", quantity: "35", unit: "ml" },
      { name: "Shredded iceberg lettuce", quantity: "30", unit: "g" },
      { name: "Beef tomato, sliced 8mm (dedicated knife and board)", quantity: "1", unit: "slice" },
      { name: "Red onion, thinly sliced (dedicated knife and board)", quantity: "15", unit: "g" },
      { name: "Avocado / guacamole (NEEDS VALIDATION: if included — confirm spec and preparation)", quantity: "TBC", unit: "" },
      { name: "Sliced jalapeños (NEEDS VALIDATION: if included — confirm pickled or fresh)", quantity: "TBC", unit: "" },
    ],
    steps: [
      "ALLERGEN SEGREGATION — PRE-SERVICE SETUP (non-negotiable): Before any vegan ticket can be executed, verify: (1) Dedicated tongs, spatula, and press marked VEGAN are at the vegan station. (2) Dedicated section of grill (or dedicated vegan griddle) confirmed clean — no beef, no dairy residue. (3) Dedicated cutting board marked VEGAN for tomato, onion, and garnish. (4) Dedicated squeeze bottle for vegan chipotle mayo — not shared with any egg-based product. Allergen segregation is the FIRST law of this product. It precedes every other operational step.",
      "VEGAN PATTY PREP — DRAIN LAW: Remove vegan patty from packaging using DEDICATED tongs. Some plant-based patties release excess moisture during cooking — the Drain Law applies. (NEEDS VALIDATION: confirm cook method with Head Chef — grill, oven, or dedicated fryer.) Do NOT cook vegan patty on same grill surface as beef without confirmed clean segregation. If in doubt: dedicated vegan griddle.",
      "COOK VEGAN PATTY: Cook per manufacturer guidance and Head Chef specification (NEEDS VALIDATION: full cook protocol, temp, and time). Confirm internal temp: NEEDS VALIDATION (plant-based patties do not follow same internal temp law as beef — confirm food safety temp target with Head Chef). Drain excess moisture from patty after cooking — wire rack for 30 seconds before building.",
      "BUN — DEDICATED TOAST ZONE: Toast vegan bun in a clean, segregated area of grill or on dedicated flat-top zone — confirmed free from any butter, beef fat, or dairy residue. Golden cut-face. Confirm bun is allergen-compliant (egg-free, dairy-free — NEEDS VALIDATION with bun supplier batch).",
      "MISE-EN-PLACE: All garnish components prepared on DEDICATED vegan board. Lettuce cold and dry. Tomato sliced 8mm. Red onion thin. Any additional garnish (avocado, jalapeños — NEEDS VALIDATION) prepped separately. Vegan chipotle mayo in dedicated bottle — confirmed separate from PREP-004 (egg-based).",
      "BUILD — CC Zero-Tolerance during assembly: Every component placed using DEDICATED vegan utensils only. No cross-use of beef-side tongs, spatulas, or squeeze bottles. Wash hands between any non-vegan activity and vegan build. Stack Order: Heel → Vegan chipotle mayo (20ml) → Lettuce (cold barrier) → Tomato → Optional garnish (NEEDS VALIDATION) → VEGAN PATTY (drained, centred) → Red onion → Crown (vegan mayo 15ml). Wrap in dedicated wrapper if available.",
      "DRAIN LAW — FINAL CHECK: Before passing, lift burger and inspect base. No moisture visible at heel. Plant-based patties can release moisture post-build — if moisture visible, the drain step was insufficient. Cannot rebuild — drain was the gate.",
      "PASS PROTOCOL — Specialist Cover: This ticket is flagged VEGAN SPECIALIST. Section chef personally passes this cover — not via standard pass line. Verbal confirmation to FOH: 'This is the Vegan Specialist cover — fully segregated build, dedicated equipment used throughout.' FOH must confirm dietary request matches cover before serving.",
      "ALLERGEN DECLARATION: This product MUST be free of all animal products. Primary allergen risks are cross-contamination events — every stage must be audited. FOH must confirm with guest: no animal protein, dairy, or egg anywhere in the build. If there is any uncertainty at any stage: void the ticket, start again.",
    ],
    allergens: ["VEGAN — no animal products", "Gluten (wheat bun — NEEDS VALIDATION: confirm gluten-free option availability)", "Sulphites (jalapeños — NEEDS VALIDATION)", "CROSS-CONTAMINATION RISK: dedicated equipment mandatory at all stages"],
    portionWeight: "NEEDS VALIDATION (vegan patty weight per supplier spec)",
    cookTimeMinutes: 6,
    holdingTempC: null,
    maxHoldingMinutes: 2,
    printSize: "A4",
    version: "1.0",
    approvedBy: "Head Chef Cole",
    state: "ACTIVE",
    serviceImpact: "CRITICAL",
    failureClass: "CONTAMINATION",
    extendedData: {
      controlLaw:
        "CROSS-CONTAMINATION ZERO-TOLERANCE LAW: Dedicated equipment throughout — tongs, spatula, press, board, squeeze bottle. Dedicated grill zone or vegan griddle. No shared surfaces, no shared utensils, no hand transfer. DRAIN LAW: vegan patty drained on wire rack after cooking — no wet base on build. If ANY contamination doubt at any stage: void ticket immediately, start again. The vegan guest's safety is the highest law.",
      stationCommand: "GARDE MANGER",
      systemLock: "FORGE-BRG-006 // REV 1.0 // LOCKED",
      thermalTarget:
        "Cook temp: NEEDS VALIDATION (plant-based patty internal temp — confirm with Head Chef and manufacturer guidance). Grill zone: clean and at temperature before vegan ticket executes. All cold components: 2–4°C.",
      yieldOutput: "1 cover per ticket / specialist build — not batch-produced",
      shelfLife: "Vegan patty: per manufacturer specification — NEEDS VALIDATION. Built burger: immediate service only.",
      entropyClass: "Contamination / Commercial",
      downstreamSystems: [],
      binaryPassSignals: [
        "Dedicated equipment confirmed in use throughout — visually verified by section chef",
        "Dedicated grill zone or vegan griddle confirmed — no animal protein residue",
        "Vegan chipotle mayo: separate dedicated bottle, not PREP-004 (egg-based)",
        "Drain law passed — no moisture visible at heel after 10-second hold",
        "Section chef personal pass — verbal FOH confirmation given",
        "Allergen declaration to FOH: fully segregated build confirmed",
      ],
      rejectSignals: [
        "Any beef-side tong or utensil contacted vegan build — void ticket immediately",
        "Grill zone shared with beef without confirmed clean separation — void ticket",
        "PREP-004 (egg-based mayo) used instead of vegan mayo — void ticket, allergen incident",
        "Non-vegan bun used — void ticket, allergen incident",
        "Moisture at heel — drain insufficient; cannot rebuild — void ticket",
        "Section chef pass not executed — hold at pass until personal confirmation given",
      ],
      criticalFailureLaw:
        "Any cross-contamination contact — animal protein, dairy, egg — void ticket, full allergen incident log. Wrong sauce (egg-based mayo used) — allergen incident. Shared equipment — allergen incident. ANY contamination event = STOP SERVICE on this ticket, notify management, log incident. This is a legal and safety failure, not an operational one.",
      jemmaMapping: [
        {
          code: "J-BRG-006-01",
          error: "Cross-contamination suspected — non-dedicated equipment used",
          recovery: "Void ticket immediately. Do not send product. Notify Head Chef and management. Log allergen incident. Re-brief entire kitchen team on vegan segregation protocol before continuing service.",
        },
        {
          code: "J-BRG-006-02",
          error: "Wrong sauce — PREP-004 (egg-based) applied to vegan build",
          recovery: "Void ticket immediately. Allergen incident — notify management. Discard all components. Verify dedicated vegan mayo bottle is separately labelled and positioned away from PREP-004. Re-confirm with FOH if guest has already received order.",
        },
        {
          code: "J-BRG-006-03",
          error: "Non-vegan bun used — egg or dairy-containing bun",
          recovery: "Void ticket. Allergen incident. Discard all components. Verify vegan bun supply and ensure dedicated vegan bun storage separate from standard brioche.",
        },
        {
          code: "J-BRG-006-04",
          error: "Moisture at heel — drain law failed",
          recovery: "Void build. Cannot separate soggy heel from build. Void ticket. Ensure next cook drains patty on wire rack minimum 30 seconds. Log quality failure.",
        },
      ],
      recoveryMove:
        "Any contamination event: void ticket, allergen incident log, notify management, re-brief team. Wrong sauce: void and allergen incident. Wrong bun: void and allergen incident. Drain failure: void build. There is no partial recovery for an allergen incident. The only recovery is a clean rebuild from zero with all dedicated equipment verified.",
      preServiceChecks: [
        "Dedicated vegan tongs, spatula, press confirmed at vegan station — physically checked",
        "Dedicated vegan cutting board confirmed — VEGAN marking visible",
        "Dedicated vegan mayo squeeze bottle confirmed — separate from PREP-004",
        "Vegan grill zone or dedicated griddle confirmed clean — no beef/dairy residue",
        "Vegan bun batch confirmed allergen-compliant — supplier batch record reviewed",
        "Vegan patty stock confirmed — manufacturer allergen declaration reviewed",
        "Section chef briefed: personal pass protocol for every vegan ticket",
        "FOH briefed: vegan specialist flag in POS — every vegan ticket flagged at pass",
      ],
      atPassChecks: [
        "Section chef personal pass — not delegated",
        "Verbal FOH confirmation: 'Vegan Specialist — fully segregated build, dedicated equipment'",
        "Drain law: no moisture visible at base within 10 seconds",
        "Visual: no cheese, no animal protein visible in build",
        "Dedicated wrapper or vegan-flagged container if available",
        "FOH confirms dietary request with guest before placing on table",
      ],
    },
  });
  console.log("  ✅ The Galyons Vegan (Specialist) — spec created");

  console.log("\n─────────────────────────────────────────────");
  console.log("✅ Burger Engine migration complete.");
  console.log("   6 spec entries created in specs table.");
  console.log("   Existing spec_burger_smash preserved.");
  process.exit(0);
}

seedBurgerSpecs().catch((e) => {
  console.error("Burger seed failed:", e);
  process.exit(1);
});
