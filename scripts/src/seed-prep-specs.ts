import { db, specsTable, prepItemsTable } from "@workspace/db";
import { eq, inArray } from "drizzle-orm";

async function seedPrepSpecs() {
  console.log("🔧 Phase 2B — Prep Engine Doctrine Migration");
  console.log("─────────────────────────────────────────────");

  // ── Remove only the 8 PREP item spec records (preserves spec_prep_beef_stock)
  const prepSpecIds = [
    "spec_prep_p001", "spec_prep_p002", "spec_prep_p003",
    "spec_prep_p004", "spec_prep_p005", "spec_prep_p006",
    "spec_prep_p007", "spec_prep_p032",
  ];
  await db.delete(specsTable).where(inArray(specsTable.id, prepSpecIds));
  console.log("  Cleared existing prep doctrine specs for clean insert.");

  // ═══════════════════════════════════════════════════════════════════════════
  // PREP-001 — FORGE Pizza Dough
  // ═══════════════════════════════════════════════════════════════════════════
  await db.insert(specsTable).values({
    id: "spec_prep_p001",
    engineId: "eng_prep",
    engineSlug: "prep",
    dishName: "FORGE Pizza Dough",
    description:
      "Bread-flour and semolina base. Long cold ferment — minimum 12 hours, maximum 48. Every ball is a constitutional object. No torn balls pass. No over-proved balls pass. The dough owns the pizza — if the dough fails, the engine stops.",
    ingredients: [
      { name: "Strong bread flour (00-grade preferred)", quantity: "3000", unit: "g" },
      { name: "Fine semolina", quantity: "200", unit: "g" },
      { name: "Instant dry yeast", quantity: "14", unit: "g" },
      { name: "Fine salt", quantity: "60", unit: "g" },
      { name: "Extra virgin olive oil", quantity: "80", unit: "ml" },
      { name: "Cold water (approx. 15°C)", quantity: "1800", unit: "ml" },
    ],
    steps: [
      "Weigh all dry ingredients — flour, semolina, yeast, salt — into stand-mixer bowl. Combine on speed 1 for 30 seconds to distribute evenly. IMPORTANT: salt and yeast must not be added simultaneously to the same pile — keep separate until mixing begins.",
      "With mixer on speed 1, add cold water in a slow, steady stream over 2 minutes. Mix until a rough, shaggy mass forms — approximately 3 minutes total.",
      "Increase to speed 2. Mix for 8 minutes until dough is smooth, elastic, pulls cleanly from bowl sides, and does not tear on stretch. Do not exceed 8 minutes at speed 2 — over-mixing tightens gluten excessively.",
      "Reduce to speed 1. Add olive oil in a thin, continuous stream. Mix for 2 minutes to incorporate fully. Dough should be supple and slightly tacky — not sticky.",
      "Turn dough onto clean, unfloured bench. Knead by hand for 1 minute. Perform windowpane test: stretch a golf-ball piece to translucent without tearing. PASS = proceed. FAIL = return to mixer for 2 additional minutes.",
      "Scale dough to 280g portions on calibrated scale. No portion outside ±5g tolerance. Ball each portion using cupped hand with firm, circular motion — seam pressed tight to bench until surface is smooth and taut. No surface tears permitted.",
      "Place balled dough into lightly oiled trays, seam-side down, spaced to allow expansion. Cover with cling film in direct contact with dough surface — no air gaps. Rest at ambient (20–22°C) for 2 hours until dough volume increases by 50–70%.",
      "Punch down gently by pressing once per ball — do not knead again. Cover and refrigerate at 2–4°C. Minimum cold ferment: 12 hours. Maximum: 48 hours. Label trays with batch time, chef initials, date, and discard deadline.",
      "Service pull: remove from refrigerator 30–45 minutes before required. Prove at room temperature until pliable. Dough must not feel cold or stiff — it will not stretch without tearing.",
      "PASS CHECK before stretching: Poke test — indent with fingertip. Dough springs back slowly and partially (not immediately = under-proved; stays indented = over-proved). Windowpane holds thin and clear. Surface smooth with no dry skin. Temperature 20–26°C at core.",
    ],
    allergens: ["Gluten (Wheat)", "Gluten (Semolina)"],
    portionWeight: "280g per ball",
    cookTimeMinutes: 20,
    holdingTempC: null,
    maxHoldingMinutes: 5760,
    printSize: "A4",
    version: "2.0",
    approvedBy: "Head Chef Cole",
    state: "READY",
    serviceImpact: "SEVERE",
    failureClass: "STRUCTURAL",
    extendedData: {
      controlLaw:
        "Every ball is a constitutional object — seam tight, surface smooth, weight within ±5g, windowpane passing. One torn ball fails the batch gate. One over-proved batch is a full discard. Cold ferment minimum 12 hours, maximum 48 hours — no exceptions. Partial salvage of a failed dough batch is not permitted.",
      stationCommand: "PÂTISSIER",
      systemLock: "FORGE-PREP-001 // REV 2.0 // LOCKED",
      thermalTarget:
        "Mix water temp: 15°C. Post-mix dough temp: max 24°C. Cold prove: 2–4°C. Service prove: 20–26°C at core. Dough below 18°C will not stretch cleanly.",
      yieldOutput: "20 × 280g dough balls per batch — 5.6kg total",
      shelfLife: "48 hours refrigerated from time of balling",
      entropyClass: "Structural / Sensory",
      downstreamSystems: ["Pizza Engine", "Sunday Roast Engine"],
      binaryPassSignals: [
        "Poke test: indent springs back slowly and partially — neither immediate nor permanent",
        "Windowpane test passes: dough stretches thin and translucent without tearing",
        "Dough temperature 20–26°C at core after room-temp prove",
        "Surface: smooth, no dry skin, no surface tears, no blistering",
        "Weight: each ball within ±5g of 280g target",
        "No acetone or sour off-odour (over-fermentation signal)",
      ],
      rejectSignals: [
        "Over-proving: dough collapses on touch, surface blistered or pocked — immediate discard",
        "Under-proving: dough resists stretch, tears immediately on windowpane test",
        "Clammy or wet surface — excess moisture not incorporated during mix",
        "Acetone or strong sour odour — over-fermentation; discard entire batch",
        "Dough temperature below 18°C — not pliable, will tear on stretch",
        "Weight deviation >5g from 280g — re-scale and re-ball",
      ],
      criticalFailureLaw:
        "Structural failure — dough splits on stretch. Over-fermentation detected (acetone odour, collapse on touch). Surface tears present on any ball. Weight outside tolerance. ANY ONE = discard entire batch. Partial salvage not permitted. Identify cause before rebatching.",
      jemmaMapping: [
        {
          code: "J-P001-01",
          error: "Windowpane failure — dough tears immediately on stretch",
          recovery: "Return to mixer speed 2 for 2 minutes. Re-test windowpane. One attempt only. If still failing: discard and rebatch.",
        },
        {
          code: "J-P001-02",
          error: "Over-prove detected — collapse on touch or acetone odour",
          recovery: "No recovery. Discard entire batch. Clean trays. Rebatch with fresh yeast and confirm water temperature is ≤15°C.",
        },
        {
          code: "J-P001-03",
          error: "Under-prove at service — dough cold, tight, resists stretch",
          recovery: "Return to warm prove environment (24–26°C) for 30 further minutes. Reassess. If poke test still fails after 30 minutes: discard.",
        },
        {
          code: "J-P001-04",
          error: "Surface tears or seam splitting on balled dough",
          recovery: "Re-ball immediately if within 10 minutes of balling — seam must be sealed before prove begins. Post-prove tears are a discard signal.",
        },
      ],
      recoveryMove:
        "Under-proved dough: extend room-temp prove by 30 minutes — one extension permitted. If poke test still fails: discard. Windowpane failure at mix stage: 2-minute additional mix — one attempt. Over-fermentation, structural split, or acetone odour: no recovery. Full batch discard.",
      preServiceChecks: [
        "Tray count matches batch count — 20 balls confirmed",
        "All balls covered with contact cling film — no dried skin",
        "Refrigerator confirmed at 2–4°C on calibrated probe",
        "30-minute room-temp prove initiated before first ticket",
        "Cold ferment minimum 12 hours confirmed — label checked",
        "Batch discard deadline confirmed — no balls beyond 48-hour mark",
      ],
      atPassChecks: [
        "Poke test executed on EACH ball before stretching — no exceptions",
        "Core temperature spot-check on random ball: 20–26°C confirmed",
        "Windowpane check on first ball of service — if it fails, halt service and assess batch",
        "No surface tears, no blistering, no sour odour on any ball",
        "Allergen flag: Gluten (Wheat, Semolina) — confirm with FOH for all covers",
      ],
    },
  });
  console.log("  ✅ PREP-001 spec created — FORGE Pizza Dough");

  // ═══════════════════════════════════════════════════════════════════════════
  // PREP-002 — Bone Reduction (Gravy Base)
  // ═══════════════════════════════════════════════════════════════════════════
  await db.insert(specsTable).values({
    id: "spec_prep_p002",
    engineId: "eng_prep",
    engineSlug: "prep",
    dishName: "Bone Reduction (Gravy Base)",
    description:
      "Long-simmered bone and vegetable reduction — the structural foundation of three engines. Clarity and nappe are constitutional. A cloudy reduction is a failed reduction. A bitter reduction is a failed reduction. This object carries CRITICAL impact across the Burger, Pizza, and Sunday Roast engines. One batch failure cascades to all three.",
    ingredients: [
      { name: "Mixed beef and veal bones (roasted weight)", quantity: "4000", unit: "g" },
      { name: "Brown chicken wings (body and colour)", quantity: "500", unit: "g" },
      { name: "Onion, halved", quantity: "400", unit: "g" },
      { name: "Carrot, rough chopped", quantity: "300", unit: "g" },
      { name: "Celery, rough chopped", quantity: "200", unit: "g" },
      { name: "Tomato paste", quantity: "80", unit: "g" },
      { name: "Red wine — NEEDS VALIDATION (wine type and supplier)", quantity: "500", unit: "ml" },
      { name: "Cold water", quantity: "6000", unit: "ml" },
      { name: "Bay leaves", quantity: "4", unit: "leaves" },
      { name: "Thyme sprigs", quantity: "6", unit: "sprigs" },
      { name: "Black peppercorns", quantity: "10", unit: "whole" },
      { name: "Garlic cloves, unpeeled", quantity: "6", unit: "cloves" },
    ],
    steps: [
      "Preheat oven to 220°C. Spread bones and wings in a single layer across heavy roasting trays — no stacking. Roast for 40–50 minutes, turning once at 25 minutes, until deeply caramelised and golden-brown. No pale bones pass this gate. Pale = no Maillard = no colour = no reduction. Drain excess fat from trays.",
      "Transfer roasted bones and wings to a large, heavy-based stockpot. Deglaze roasting tray with half the red wine over high heat, scraping all caramelised fond from the bottom. Add fond and wine to stockpot.",
      "Add cold water to stockpot. Bring to a boil on high heat. IMMEDIATELY reduce to a gentle simmer. Skim impurities aggressively and continuously for the first 10 minutes — grey foam and fat must be removed before any aromatics are added. NEVER allow a rolling boil — boiling produces a cloudy, muddy reduction.",
      "In a dry heavy pan, char onion halves cut-side down on high heat until the cut surface is blackened (not burnt — charred). This provides colour depth without bitterness. Add to stockpot.",
      "Add carrot, celery, tomato paste, bay leaves, thyme, peppercorns, and garlic. Stir gently once to distribute. Do NOT add salt at stock stage — season only at final reduction.",
      "Simmer uncovered for 6–8 hours on the lowest heat setting that maintains movement. Skim every 30 minutes — a disciplined skim schedule produces a clean reduction. Timer on bench. No exceptions.",
      "After 6–8 hours, strain stock through fine-mesh chinois into a clean pot. Press vegetables lightly with the back of a ladle — do not force or squeeze. Discard bones and vegetables. Stock should be deep amber-brown and clear.",
      "Return strained stock to a clean heavy-based pan. Reduce by 60–70% on medium-high heat until nappe consistency is achieved. Test: coat the back of a metal spoon — draw a clean line with your finger. The line must hold for 10 seconds.",
      "Season with fine salt at the reduction stage only — never during simmer. No pepper at finish. Taste: rich, deep, complex umami with a slight sweetness from the reduction. No bitterness, no excessive salt.",
      "Blast-chill to below 5°C within 90 minutes of completion. Label immediately: batch date, time, yield, batch number, chef initials. Store at 2–4°C. Reheat to 85°C minimum before portioning.",
    ],
    allergens: ["Celery"],
    portionWeight: "150ml per portion",
    cookTimeMinutes: 480,
    holdingTempC: 75,
    maxHoldingMinutes: 120,
    printSize: "A4",
    version: "2.0",
    approvedBy: "Head Chef Cole",
    state: "ACTIVE",
    serviceImpact: "CRITICAL",
    failureClass: "THERMAL",
    extendedData: {
      controlLaw:
        "Clarity and nappe are constitutional. Stock must NEVER boil — simmer only. A cloudy or grey reduction is a failed batch without exception. A bitter note at nappe stage is a discard — bone burn is not recoverable. CRITICAL impact across three engines — this batch failure does not stay in the Prep Engine.",
      stationCommand: "SAUCIER",
      systemLock: "FORGE-PREP-002 // REV 2.0 // LOCKED",
      thermalTarget:
        "Simmer: gentle movement only — no rolling boil. Service hold: 75°C minimum. Pre-service reheat: 85°C. Blast-chill to <5°C within 90 minutes of completion. Discard any reduction held below 63°C for >2 hours.",
      yieldOutput: "2.8–3.2 litres per batch / 20 portions at 150ml",
      shelfLife: "4 days at 2–4°C from completion",
      entropyClass: "Temporal / Thermal",
      downstreamSystems: ["Burger Engine", "Pizza Engine", "Sunday Roast Engine"],
      binaryPassSignals: [
        "Nappe achieved — coats metal spoon, clean finger line holds for 10 seconds",
        "Colour: deep mahogany — not pale brown, not black, not grey",
        "Flavour: rich, deep umami with complexity — no bitterness, no excessive salt",
        "Yield within 2.8–3.2 litre range — outside this range indicates reduction error",
        "Clarity: clear stock, no cloudiness or grey turbidity",
        "Blast-chilled to below 5°C within 90 minutes — label confirmed",
      ],
      rejectSignals: [
        "Cloudy or grey colour — stock boiled; discard entire batch",
        "Bitter finish — bones over-roasted or burnt; discard batch",
        "Thin consistency below nappe — under-reduced; ONE correction permitted: reduce 15 further minutes",
        "Greasy surface layer after chilling — fat not skimmed; discard",
        "Yield below 2.5L or above 3.5L — under/over-reduction error",
        "Not blast-chilled within 90 minutes — thermal protocol breach; discard",
      ],
      criticalFailureLaw:
        "Cloudy reduction — stock boiled. Bitter finish — bone burn. Insufficient skimming visible in colour. No blast-chill label. ANY ONE = discard entire batch. This is a CRITICAL-impact object. Three engines depend on it. Zero tolerance for quality compromise.",
      jemmaMapping: [
        {
          code: "J-P002-01",
          error: "Cloudy, grey, or turbid stock — boiling confirmed",
          recovery: "No recovery. Discard entire batch. Deep-clean stockpot. Review simmer temperature control for next batch.",
        },
        {
          code: "J-P002-02",
          error: "Bitter finish at nappe stage — bone over-roast",
          recovery: "No recovery. Discard. Inspect roasting procedure — bones must caramelise, not char. Reduce oven temp by 10°C on next batch.",
        },
        {
          code: "J-P002-03",
          error: "Thin consistency — under-reduced at nappe test",
          recovery: "Continue reduction for further 15 minutes on medium-high heat. Re-test nappe. ONE extension permitted. If still failing: discard.",
        },
        {
          code: "J-P002-04",
          error: "Greasy surface after chill — fat not skimmed during simmer",
          recovery: "Discard. Skim discipline failed. Mandatory 30-minute skim schedule must be timed on next batch.",
        },
      ],
      recoveryMove:
        "Thin reduction: reduce by further 15 minutes — one attempt only. Re-test nappe. Cloud, bitterness, fat contamination: no recovery. Full discard. Rebatch from bones. Pre-service thinning of correct reduction: add warm water or stock in 50ml increments only — never more than 5% of batch volume.",
      preServiceChecks: [
        "Nappe re-confirmed on refrigerated batch before service",
        "Reheat to 85°C minimum — probe check on calibrated thermometer",
        "Reduce service hold to 75°C in bain-marie — temp confirmed",
        "Colour check after reheating: deep mahogany confirmed",
        "Taste check by senior chef or sous chef — no bitterness, no excessive salt",
        "Allergen confirmation: Celery — notify FOH for all covers",
      ],
      atPassChecks: [
        "Nappe: spoon coat test at service — confirm line holds",
        "Temperature: 75°C or above in bain-marie — probe check every 30 minutes",
        "Colour: deep mahogany on plate — no pale or cloudy appearance",
        "Portion: 150ml per cover — measured, not free-pour",
        "Celery allergen flagged to FOH before service begins",
      ],
    },
  });
  console.log("  ✅ PREP-002 spec created — Bone Reduction (Gravy Base)");

  // ═══════════════════════════════════════════════════════════════════════════
  // PREP-003 — House Burger Sauce
  // ═══════════════════════════════════════════════════════════════════════════
  await db.insert(specsTable).values({
    id: "spec_prep_p003",
    engineId: "eng_prep",
    engineSlug: "prep",
    dishName: "House Burger Sauce",
    description:
      "Cold-made, batch-rested emulsion sauce. Degradation-class object — it does not fail suddenly, it fades. Mandatory taste audit every 4 hours during service. Full-fat mayonnaise only. No light mayo, no modifications, no substitutions. This is the flavour signature of the Burger Engine.",
    ingredients: [
      { name: "Full-fat mayonnaise (e.g. Hellmann's Real)", quantity: "350", unit: "g" },
      { name: "American yellow mustard", quantity: "40", unit: "g" },
      { name: "Sweet gherkin relish", quantity: "80", unit: "g" },
      { name: "Smoked paprika", quantity: "8", unit: "g" },
      { name: "Garlic powder", quantity: "5", unit: "g" },
      { name: "Onion powder", quantity: "5", unit: "g" },
      { name: "White wine vinegar", quantity: "15", unit: "ml" },
      { name: "Caster sugar", quantity: "10", unit: "g" },
      { name: "Fine salt", quantity: "4", unit: "g" },
      { name: "White pepper, ground", quantity: "2", unit: "g" },
    ],
    steps: [
      "Assemble and weigh all ingredients individually before combining. Nothing added by eye. Mise-en-place complete before mixing begins.",
      "Combine mayonnaise and yellow mustard in mixing bowl. Whisk together until fully incorporated and uniform pale-yellow base forms — approximately 30 seconds.",
      "Add gherkin relish, smoked paprika, garlic powder, and onion powder. Fold with silicone spatula — do not whisk. Folding preserves texture of relish pieces; whisking over-incorporates.",
      "Add white wine vinegar, sugar, salt, and white pepper. Fold until fully combined. Taste at this stage: balance check — creamy, tangy, slightly smoky, faint sweetness. No single element should dominate.",
      "Transfer to labelled squeeze bottle or covered GN tray. Refrigerate immediately at 2–4°C. Label: item name, batch date, batch time, chef initials, discard deadline (72 hours from now).",
      "MANDATORY REST: minimum 2 hours refrigerated before service. Flavours must marry — sauce pulled directly into service without rest will taste disconnected.",
      "PASS CHECK before service: taste test by senior chef or section chef. Consistency: pours smoothly from squeeze bottle, no separation visible. Temperature: 2–4°C confirmed on probe.",
    ],
    allergens: ["Egg", "Mustard"],
    portionWeight: "30ml per portion",
    cookTimeMinutes: 15,
    holdingTempC: null,
    maxHoldingMinutes: 240,
    printSize: "A4",
    version: "2.0",
    approvedBy: "Head Chef Cole",
    state: "READY",
    serviceImpact: "HIGH",
    failureClass: "DEGRADATION",
    extendedData: {
      controlLaw:
        "Full-fat mayonnaise only — no light, no reduced-fat, no substitution. Mandatory 2-hour rest before service. Mandatory taste audit every 4 hours during service. At the first sign of flavour drift, discard and rebatch — commercial integrity of the Burger Engine depends on this sauce being on-spec every serve.",
      stationCommand: "GARDE MANGER",
      systemLock: "FORGE-PREP-003 // REV 2.0 // LOCKED",
      thermalTarget:
        "Storage: 2–4°C. Service: below 8°C at all times. Once squeeze bottle leaves refrigerator for service, 4-hour clock starts. Return to refrigerator between rushes if kitchen ambient exceeds 25°C.",
      yieldOutput: "600ml per batch / 20 portions at 30ml",
      shelfLife: "72 hours at 2–4°C from time of mixing",
      entropyClass: "Sensory / Commercial",
      downstreamSystems: ["Burger Engine"],
      binaryPassSignals: [
        "Smooth, consistent texture with no lumps or visible separation",
        "Flavour: creamy, tangy, smoky, faintly sweet — balanced, no single note dominant",
        "Temperature: 2–4°C from refrigerator storage confirmed",
        "Label present: date, time, batch ref, chef initials, discard deadline",
        "Minimum 2-hour rest completed — time confirmed on label",
        "Pours smoothly from squeeze bottle — no separation visible in bottle",
      ],
      rejectSignals: [
        "Visible oil separation — mayonnaise has split; discard immediately",
        "Over-sour or over-sweet — recipe ratio error; discard, rebatch with correct quantities",
        "Watery or thin consistency — wrong mayo used or diluted; discard",
        "Above 8°C at service check — cold chain breach; discard",
        "No label or discard time missing — discard immediately (food safety)",
        "Flavour drift on taste audit — sauce has degraded; discard and rebatch",
      ],
      criticalFailureLaw:
        "Oil separation visible. Above 8°C at service. No label. Flavour drift confirmed on taste audit. ANY ONE = discard without further tasting. Degradation is irreversible — there is no recipe correction that restores a drifted sauce.",
      jemmaMapping: [
        {
          code: "J-P003-01",
          error: "Oil separation — mayonnaise split in bottle or container",
          recovery: "No recovery. Discard immediately. Check mayo storage temperature — it may have been left ambient. Rebatch with refrigerated mayo.",
        },
        {
          code: "J-P003-02",
          error: "Flavour drift on taste audit — sauce below standard",
          recovery: "No recovery. Degradation is irreversible. Discard and rebatch. Note batch time and service hours to identify optimal audit frequency.",
        },
        {
          code: "J-P003-03",
          error: "Above 8°C at service — cold chain breach",
          recovery: "Discard. Return fresh batch from refrigerator. Do not re-chill and reuse a bottle that has been above 8°C.",
        },
        {
          code: "J-P003-04",
          error: "No label or discard time missing",
          recovery: "Discard immediately — unlabelled food product is a food safety failure. Rebatch and label correctly before service resumes.",
        },
      ],
      recoveryMove:
        "Degradation has no recovery. Separation has no recovery. Cold chain breach has no recovery. All three responses are: discard and rebatch. The only operational recovery is speed — rebatching takes 15 minutes. Ensure a reserve batch is in refrigerator at all times during service.",
      preServiceChecks: [
        "Taste check by senior chef — balanced flavour confirmed",
        "Consistency check: flows from bottle without separation",
        "Temperature check: 2–4°C confirmed on probe",
        "Label verified: date, time, initials, 72-hour discard deadline",
        "Minimum 2-hour rest confirmed from label time",
        "Reserve batch in refrigerator — confirmed quantity for full service",
      ],
      atPassChecks: [
        "Portion: 30ml per cover via squeeze bottle — consistent application",
        "Temperature of sauce on burger: applied cold from refrigerator",
        "Visual: even coverage, no pooling, no separation visible on plate",
        "4-hour taste audit timer: set at start of service, reset on each rebatch",
        "Allergen flags: Egg, Mustard — confirmed with FOH",
      ],
    },
  });
  console.log("  ✅ PREP-003 spec created — House Burger Sauce");

  // ═══════════════════════════════════════════════════════════════════════════
  // PREP-004 — Chipotle Lime Mayo
  // ═══════════════════════════════════════════════════════════════════════════
  await db.insert(specsTable).values({
    id: "spec_prep_p004",
    engineId: "eng_prep",
    engineSlug: "prep",
    dishName: "Chipotle Lime Mayo",
    description:
      "Cold-made chipotle and fresh lime emulsion. Degradation-class. Chipotle paste must be blended smooth — lumps are a reject. Fresh lime juice only — bottled lime is not permitted under any circumstances. The colour is the signal: warm orange-blush confirms correct chipotle ratio. Feeds Burger and Pizza Engines.",
    ingredients: [
      { name: "Full-fat mayonnaise (e.g. Hellmann's Real)", quantity: "350", unit: "g" },
      { name: "Chipotle paste (blended from chipotles in adobo)", quantity: "45", unit: "g" },
      { name: "Fresh lime juice", quantity: "30", unit: "ml" },
      { name: "Fresh lime zest (from approx. 2 limes)", quantity: "4", unit: "g" },
      { name: "Garlic powder", quantity: "4", unit: "g" },
      { name: "Fine salt", quantity: "3", unit: "g" },
      { name: "Caster sugar", quantity: "5", unit: "g" },
    ],
    steps: [
      "Prepare chipotle paste: weigh chipotles in adobo from tin. Blend to smooth, uniform paste using stick blender or food processor — minimum 60 seconds. No lumps, no fibre pieces. Weigh 45g from blended paste. Seal and label remaining paste; refrigerate.",
      "Zest limes before juicing: fine zest only, no white pith. Juice limes through strainer. Both zest and juice measured and weighed before combining.",
      "Weigh all remaining ingredients individually. Nothing by eye.",
      "Combine mayonnaise and chipotle paste in mixing bowl. Fold with silicone spatula — do not whisk. Folding maintains proper texture; whisking aerates unnecessarily and can thin the mayo.",
      "Add lime juice, lime zest, garlic powder, salt, and sugar. Fold until fully and evenly incorporated. Colour should be warm orange-blush throughout — pale or white streaks indicate incomplete mixing.",
      "Taste: smoky, spicy, citrus-bright, creamy. Heat level: medium — noticeable but not aggressive. No single element dominant.",
      "Transfer to labelled squeeze bottle or lidded container. Refrigerate immediately at 2–4°C. Label: item name, date, time, chef initials, 48-hour discard deadline.",
      "Minimum 1-hour rest before service — lime juice and chipotle must bind with the mayo base.",
      "PASS CHECK: colour uniform warm orange-blush — no pale streaks. Consistency flows from bottle without separation. Temperature 2–4°C. Taste confirmed.",
    ],
    allergens: ["Egg"],
    portionWeight: "25ml per portion",
    cookTimeMinutes: 10,
    holdingTempC: null,
    maxHoldingMinutes: 240,
    printSize: "A4",
    version: "2.0",
    approvedBy: "Head Chef Cole",
    state: "READY",
    serviceImpact: "MEDIUM",
    failureClass: "DEGRADATION",
    extendedData: {
      controlLaw:
        "Chipotle paste must be blended smooth — lumps are a reject. Fresh lime juice only — bottled lime is not permitted. 48-hour shelf life hard stop. Day 2 mandatory taste audit. Colour is the visual confirmation of correct chipotle ratio: warm orange-blush only.",
      stationCommand: "GARDE MANGER",
      systemLock: "FORGE-PREP-004 // REV 2.0 // LOCKED",
      thermalTarget:
        "Storage: 2–4°C. Service: below 8°C. 4-hour service window from leaving refrigerator. Day 2 taste audit mandatory before service use.",
      yieldOutput: "500ml per batch / 20 portions at 25ml",
      shelfLife: "48 hours at 2–4°C from time of mixing",
      entropyClass: "Sensory / Commercial",
      downstreamSystems: ["Burger Engine", "Pizza Engine"],
      binaryPassSignals: [
        "Colour: warm orange-blush throughout — no pale or white streaks",
        "Smooth texture: flows from bottle, no lumps or paste particles visible",
        "Flavour: smoky heat, citrus brightness, creamy balance — all three present",
        "Temperature: 2–4°C from refrigerator confirmed",
        "Label confirmed: date, time, initials, 48-hour discard deadline",
        "Minimum 1-hour rest completed — time confirmed",
      ],
      rejectSignals: [
        "Oil separation — mayo has split; discard",
        "Lumps or chipotle fibre visible — paste not blended smooth; discard",
        "Pale or white colour — insufficient chipotle; discard and rebatch with correct ratio",
        "No citrus brightness — lime underperforming or omitted; discard",
        "Above 8°C at service — cold chain breach; discard",
        "Beyond 48-hour shelf life — mandatory discard regardless of appearance",
      ],
      criticalFailureLaw:
        "Lumps in sauce. Pale colour (chipotle ratio error). No citrus signal. Above 8°C. Beyond 48 hours. ANY ONE = discard. Degradation-class failure — no recovery once flavour has drifted. Citrus note fades fastest — lime is the first signal of age.",
      jemmaMapping: [
        {
          code: "J-P004-01",
          error: "Lumps or texture inconsistency — chipotle not fully blended",
          recovery: "No recovery post-mix. Discard. Ensure full 60-second blend time on next batch. Check blender blade condition.",
        },
        {
          code: "J-P004-02",
          error: "Pale colour — chipotle paste ratio insufficient",
          recovery: "No recovery post-mix. Discard. Re-weigh chipotle portion for next batch — verify scale accuracy.",
        },
        {
          code: "J-P004-03",
          error: "Separation or split texture",
          recovery: "No recovery. Discard. Check mayo storage temperature — cold mayo must be used.",
        },
        {
          code: "J-P004-04",
          error: "Citrus brightness absent at Day 2 audit",
          recovery: "Discard. Degradation has occurred. Citrus fade is irreversible. Rebatch with fresh lime.",
        },
      ],
      recoveryMove:
        "No recovery exists for lumps, colour failure, separation, or flavour degradation. All responses: discard and rebatch. Rebatch takes 10 minutes. Bottled lime juice remains prohibited — if fresh limes are unavailable, this product is held until sourcing is resolved.",
      preServiceChecks: [
        "Colour verified: warm orange-blush — no pale patches",
        "Consistency: flows smoothly from squeeze bottle",
        "Temperature: 2–4°C confirmed on probe",
        "Label verified: date, time, chef initials, discard deadline",
        "1-hour minimum rest confirmed from label",
        "Day 2 taste audit completed if batch is 24+ hours old",
      ],
      atPassChecks: [
        "Portion: 25ml per cover — consistent via squeeze bottle",
        "Colour visible on plate: warm orange-blush",
        "4-hour service window timer running from time bottle left refrigerator",
        "Allergen flag: Egg — confirm with FOH",
      ],
    },
  });
  console.log("  ✅ PREP-004 spec created — Chipotle Lime Mayo");

  // ═══════════════════════════════════════════════════════════════════════════
  // PREP-005 — Kitchen Tartare Sauce
  // ═══════════════════════════════════════════════════════════════════════════
  await db.insert(specsTable).values({
    id: "spec_prep_p005",
    engineId: "eng_prep",
    engineSlug: "prep",
    dishName: "Kitchen Tartare Sauce",
    description:
      "Classical emulsion with gherkin, caper, shallot, and fresh herb. Temporal-class object — time is the only law. 48-hour hard stop, no extension. Herbs must be dry before folding — wet herbs cause structural failure from inside. Shallots must be squeezed dry. Discard at the 48-hour mark without tasting. The clock is constitutional.",
    ingredients: [
      { name: "Full-fat mayonnaise (e.g. Hellmann's Real)", quantity: "500", unit: "g" },
      { name: "Gherkins, finely chopped (3mm dice)", quantity: "80", unit: "g" },
      { name: "Capers, rinsed, drained, and chopped", quantity: "40", unit: "g" },
      { name: "Shallots, finely minced and squeezed dry", quantity: "60", unit: "g" },
      { name: "Fresh flat-leaf parsley, chopped and dried", quantity: "20", unit: "g" },
      { name: "Fresh dill, chopped and dried", quantity: "10", unit: "g" },
      { name: "Fresh lemon juice", quantity: "25", unit: "ml" },
      { name: "Fresh lemon zest (from approx. 1 lemon)", quantity: "3", unit: "g" },
      { name: "Dijon mustard", quantity: "15", unit: "g" },
      { name: "Fine salt", quantity: "4", unit: "g" },
      { name: "White pepper, ground", quantity: "2", unit: "g" },
    ],
    steps: [
      "Mise-en-place is the foundation of tartare. All components prepared before combining: gherkins chopped to 3mm dice; capers rinsed under cold water, drained thoroughly, roughly chopped; shallots finely minced then wrapped in clean cloth and squeezed vigorously to remove all raw moisture — dry shallot is mandatory.",
      "Chop parsley and dill separately. Transfer each herb to a clean cloth — squeeze and pat dry aggressively. Wet herbs cause sauce to weep liquid during rest. Herbs must be visibly dry before combining.",
      "Combine mayonnaise and Dijon mustard in mixing bowl. Fold together until smooth and fully incorporated.",
      "Add gherkins, capers, and shallots. Fold with silicone spatula — retain texture. Do not purée or over-mix.",
      "Add dried parsley and dill, lemon juice, and lemon zest. Fold gently — 8–10 folds maximum. Herbs must be distributed without being bruised. Bruised herbs turn grey in hours.",
      "Season with salt and white pepper. Taste: bright citrus acid, caper brine, herb freshness, creamy mayo balance. Shallot should be present but mellow. If shallot is sharp, it was not squeezed dry enough — note for next batch.",
      "Transfer to labelled container. Refrigerate immediately at 2–4°C. Label: item name, date, TIME OF COMPLETION (the clock starts here), chef initials, 48-hour discard deadline.",
      "Minimum 1-hour rest — shallot must mellow before service. If shallot is still sharp at 1-hour taste, return for 30 further minutes.",
      "PASS CHECK: herbs visually green, not olive or grey; sauce thick and spreadable, not pourable; flavour balanced. Temperature 2–4°C.",
    ],
    allergens: ["Egg", "Sulphites (capers and gherkins — check batch)"],
    portionWeight: "40ml per portion",
    cookTimeMinutes: 20,
    holdingTempC: null,
    maxHoldingMinutes: 120,
    printSize: "A4",
    version: "2.0",
    approvedBy: "Head Chef Cole",
    state: "ACTIVE",
    serviceImpact: "MEDIUM",
    failureClass: "TEMPORAL",
    extendedData: {
      controlLaw:
        "48-hour hard stop — no extension, no negotiation. Discard at the 48-hour mark without tasting. Herbs dry before folding — this is structural, not aesthetic. Shallots squeezed dry — this is structural, not optional. Fresh lemon only. Time law is constitutional.",
      stationCommand: "GARDE MANGER",
      systemLock: "FORGE-PREP-005 // REV 2.0 // LOCKED",
      thermalTarget:
        "Storage: 2–4°C throughout. Service: maximum 2 hours above 8°C. Clock starts at completion time (not service time). 48-hour discard from completion — not from service start.",
      yieldOutput: "800ml per batch / 20 portions at 40ml",
      shelfLife: "48 hours maximum from time of completion — hard stop, no extension",
      entropyClass: "Temporal / Commercial",
      downstreamSystems: ["Fish Engine", "Burger Engine"],
      binaryPassSignals: [
        "Herbs visually fresh green — parsley and dill bright, not olive or grey",
        "Texture: thick and spreadable — not pourable, not watery",
        "Flavour: bright citrus, caper brine, shallot mellowed, herbs present",
        "Temperature: 2–4°C confirmed",
        "No liquid weeping at bottom of container — herbs and shallots were dry",
        "Within 48-hour clock — time confirmed on label",
      ],
      rejectSignals: [
        "Grey-green or olive herbs — sauce too old or herbs bruised at mixing; discard",
        "Watery bottom layer — gherkins or shallots not dried; discard and rebatch with dry components",
        "Sharp, raw shallot at service — insufficient drying and rest; return to refrigerator 30 minutes",
        "Beyond 48-hour clock — mandatory discard regardless of appearance or smell",
        "Above 8°C for more than 2 hours at service — discard",
        "Separation or oil pooling — structural failure; discard",
      ],
      criticalFailureLaw:
        "Beyond 48 hours from completion. Grey herbs. Liquid separation. Above 8°C for 2+ hours. ANY ONE = discard without tasting. Temporal failure is the primary class for this object. The clock does not care about appearance.",
      jemmaMapping: [
        {
          code: "J-P005-01",
          error: "Grey or olive herb colour at service — degradation or bruising",
          recovery: "No recovery. Discard. Check herb handling — chop gently, do not bruise. Verify sauce was not stored >48 hours.",
        },
        {
          code: "J-P005-02",
          error: "Liquid weeping from base — wet herbs or shallots",
          recovery: "No recovery. Discard. Next batch: squeeze shallots more firmly, pat herbs drier before folding.",
        },
        {
          code: "J-P005-03",
          error: "Sharp raw shallot at 1-hour rest",
          recovery: "Return to refrigerator for additional 30 minutes. Re-taste. If still sharp after total 90-minute rest: discard and rebatch — shallots were not dried sufficiently.",
        },
        {
          code: "J-P005-04",
          error: "48-hour clock expired",
          recovery: "No recovery. Discard without tasting. The clock is the only authority. Rebatch immediately if stock is needed.",
        },
      ],
      recoveryMove:
        "Temporal failure: discard at clock expiry, no exceptions. Herb discolouration: discard, no recovery. Liquid separation: discard, rebatch with properly dried components. Sharp shallot: 30-minute rest extension — one extension only. All other failures: discard without delay.",
      preServiceChecks: [
        "48-hour clock status confirmed — batch within time window",
        "Herb colour check: parsley and dill visually bright green",
        "Texture check: thick and spreadable — no liquid at base",
        "Temperature: 2–4°C on probe",
        "Taste check: flavour balance confirmed by senior chef",
        "Service window timer set: 2 hours maximum above 8°C",
      ],
      atPassChecks: [
        "Portion: 40ml per cover — measured, not free-pour",
        "Herb colour visible on plate — fresh green",
        "Service clock running: 2-hour ambient maximum from this point",
        "Allergen flags: Egg, Sulphites — confirm with FOH",
      ],
    },
  });
  console.log("  ✅ PREP-005 spec created — Kitchen Tartare Sauce");

  // ═══════════════════════════════════════════════════════════════════════════
  // PREP-006 — Master Slaw Dressing
  // ═══════════════════════════════════════════════════════════════════════════
  await db.insert(specsTable).values({
    id: "spec_prep_p006",
    engineId: "eng_prep",
    engineSlug: "prep",
    dishName: "Master Slaw Dressing",
    description:
      "Mustard-forward emulsion for coleslaw application. Structural-class — the emulsion must hold throughout service. Dressing must not be applied to slaw more than 1 hour before plating. Dressed slaw wilts. Wilted slaw is a discard regardless of dressing state. The dressing and the slaw product are separate objects with separate time laws.",
    ingredients: [
      { name: "Full-fat mayonnaise (e.g. Hellmann's Real)", quantity: "400", unit: "g" },
      { name: "Cider vinegar", quantity: "60", unit: "ml" },
      { name: "Caster sugar", quantity: "30", unit: "g" },
      { name: "Dijon mustard", quantity: "25", unit: "g" },
      { name: "Celery salt", quantity: "8", unit: "g" },
      { name: "Wholegrain mustard — NEEDS VALIDATION", quantity: "20", unit: "g" },
      { name: "Fine salt", quantity: "4", unit: "g" },
      { name: "White pepper, ground", quantity: "3", unit: "g" },
    ],
    steps: [
      "Weigh all ingredients individually. Nothing by eye. Celery salt and regular salt are separate ingredients — do not confuse.",
      "Combine mayonnaise, Dijon mustard, and wholegrain mustard in bowl. Whisk together for 30 seconds until smooth and evenly mixed.",
      "Add cider vinegar in a slow, steady stream while whisking continuously. Adding vinegar too quickly will split the emulsion. If splitting occurs: discard — no recovery.",
      "Add caster sugar, celery salt, salt, and white pepper. Whisk to fully dissolve. Taste: tangy, creamy, mustard-forward with celery note and gentle sweetness. Balance check — no single element dominant.",
      "Transfer to labelled container. Refrigerate at 2–4°C. Label: item name, date, time, chef initials, 5-day discard deadline.",
      "Dressing application protocol: apply to slaw only at service or maximum 1 hour before. Dressed slaw must be held in refrigerator — not at ambient. Dressed slaw beyond 1 hour: mandatory discard.",
      "PASS CHECK: dressing clings to whisk — not pourable thin. Colour: cream-yellow, consistent. No separation or oil pooling. Flavour confirmed in balance.",
    ],
    allergens: ["Egg", "Mustard"],
    portionWeight: "40ml per portion",
    cookTimeMinutes: 15,
    holdingTempC: null,
    maxHoldingMinutes: 60,
    printSize: "A4",
    version: "2.0",
    approvedBy: "Head Chef Cole",
    state: "READY",
    serviceImpact: "MEDIUM",
    failureClass: "STRUCTURAL",
    extendedData: {
      controlLaw:
        "Structural-class emulsion — must hold throughout service. Vinegar added slowly to prevent split. Dressing must never be applied to slaw more than 1 hour before plating. Dressed slaw held beyond 1 hour is mandatory discard — wilted slaw represents engine failure.",
      stationCommand: "GARDE MANGER",
      systemLock: "FORGE-PREP-006 // REV 2.0 // LOCKED",
      thermalTarget:
        "Dressing storage: 2–4°C. Shelf life: 5 days at 2–4°C (undressed). Applied dressed slaw: refrigerated only, maximum 1 hour from application.",
      yieldOutput: "800ml dressing per batch / dressing for 20 portions of slaw",
      shelfLife: "5 days at 2–4°C (undressed dressing). Applied dressed slaw: 1 hour maximum.",
      entropyClass: "Structural / Sensory",
      downstreamSystems: ["Burger Engine", "Sunday Roast Engine"],
      binaryPassSignals: [
        "Clings to whisk — not pourable thin, not stiff",
        "Cream-yellow colour: consistent throughout, no streaks",
        "Flavour: tangy, creamy, mustard-forward, celery note, gently sweet",
        "No separation or oil pooling in container",
        "Temperature: 2–4°C confirmed",
        "Label confirmed: date, time, initials, 5-day undressed deadline",
      ],
      rejectSignals: [
        "Thin and pourable — either over-vinegared or incorrect mayo; discard",
        "Visible oil separation — emulsion split during vinegar addition; discard",
        "Over-sweet — sugar ratio error; discard and rebatch",
        "Dressed slaw beyond 1-hour application window — slaw product discard",
        "Above 8°C at service — cold chain breach; discard",
        "Beyond 5-day undressed shelf life — mandatory discard",
      ],
      criticalFailureLaw:
        "Emulsion split — oil separation visible. Dressed slaw beyond 1-hour window. Beyond 5-day shelf life (undressed). Above 8°C. ANY ONE = discard. Structural failure of emulsion is irreversible — no re-whisking, no recovery.",
      jemmaMapping: [
        {
          code: "J-P006-01",
          error: "Emulsion split during vinegar addition",
          recovery: "No recovery. Discard. Rebatch: add vinegar in a slower, thinner stream. Ensure mayo is cold from refrigerator.",
        },
        {
          code: "J-P006-02",
          error: "Thin, pourable texture — wrong mayo or over-vinegared",
          recovery: "No recovery. Discard. Review recipe — re-weigh ingredients on next batch.",
        },
        {
          code: "J-P006-03",
          error: "Dressed slaw wilting — application >1 hour before service",
          recovery: "Discard dressed slaw product. Dressing may still be usable if within shelf life and temperature. Re-dress fresh slaw portion.",
        },
        {
          code: "J-P006-04",
          error: "Separation visible in container during service",
          recovery: "No recovery. Discard dressing batch. Rebatch. Review storage — separation suggests temperature abuse.",
        },
      ],
      recoveryMove:
        "Emulsion split: no recovery, discard and rebatch. Dressed slaw wilted: discard slaw, salvage dressing if within shelf life and temperature. Thin texture: no recovery. Over-sweet: no recovery. All structural failures require discard — do not attempt to correct an emulsion post-split.",
      preServiceChecks: [
        "Dressing consistency check: clings to whisk at 2–4°C",
        "No separation visible in container",
        "Temperature: 2–4°C on probe",
        "Label confirmed: date, time, initials, shelf life within 5 days",
        "Slaw product prepared and refrigerated undressed — dressing applied at service",
        "Dressed slaw 1-hour timer set from point of application",
      ],
      atPassChecks: [
        "Slaw dressed maximum 1 hour before plating — timer confirmed",
        "Visual on plate: dressed slaw holds structure, no visible liquid pooling",
        "Dressing application: even coating — not drenched, not dry",
        "Allergen flags: Egg, Mustard — confirm with FOH",
      ],
    },
  });
  console.log("  ✅ PREP-006 spec created — Master Slaw Dressing");

  // ═══════════════════════════════════════════════════════════════════════════
  // PREP-007 — Minted Pea Purée
  // ═══════════════════════════════════════════════════════════════════════════
  await db.insert(specsTable).values({
    id: "spec_prep_p007",
    engineId: "eng_prep",
    engineSlug: "prep",
    dishName: "Minted Pea Purée",
    description:
      "Blanch-blended, sieved purée of garden peas with blanched mint. Thermal-class — colour is the law. Vivid green is the only acceptable outcome; grey or olive is a discard without exception. Blanch timer is mandatory: 90 seconds only. Over-blanching destroys colour and cannot be reversed. The entremetier owns this product from blanch to plate.",
    ingredients: [
      { name: "Frozen garden peas", quantity: "2000", unit: "g" },
      { name: "Fresh mint leaves (picked, no stalks)", quantity: "25", unit: "g" },
      { name: "Unsalted butter", quantity: "80", unit: "g" },
      { name: "Double cream — NEEDS VALIDATION (confirm vs. stock)", quantity: "100", unit: "ml" },
      { name: "Fine salt", quantity: "8", unit: "g" },
      { name: "White pepper, ground", quantity: "3", unit: "g" },
      { name: "Fresh lemon juice", quantity: "15", unit: "ml" },
    ],
    steps: [
      "Prepare ice bath before blanching — a large bowl of water and ice, fully chilled. This step is completed BEFORE peas enter boiling water. There is no pause for ice bath preparation mid-execution.",
      "Bring large pot of heavily salted water to a rolling boil. This is not lightly salted water — the salt must be aggressive to season the peas and preserve colour.",
      "Add peas to boiling water. Set timer immediately for 90 seconds. NINETY SECONDS ONLY. Over-blanching destroys the chlorophyll that gives the purée its colour. At 90 seconds, drain immediately through colander.",
      "Transfer peas directly to ice bath. Submerge fully. Hold in ice bath for minimum 2 minutes to stop cooking completely and lock colour. Drain thoroughly — excess water in purée weakens flavour and breaks structure.",
      "Blanch mint: dip mint leaves in boiling water (same pot if still hot) for 10 seconds only. Transfer to ice bath for 30 seconds. Squeeze completely dry in clean cloth. Rough-chop.",
      "Combine drained peas, cold butter (cut into cubes), cream, and blanched mint in high-speed blender. Blend on high for minimum 90 seconds until silky smooth. If blender labours, process in two batches.",
      "Season with salt, white pepper, and lemon juice. Blend for a further 30 seconds to incorporate seasoning.",
      "Pass through fine drum sieve or fine chinois — this step is mandatory for service-grade texture. Un-sieved purée is a reject. Use a plastic scraper to push purée through — work efficiently to minimise heat loss.",
      "Taste immediately after sieving. Adjust salt only if clearly underseasoned. Colour check: vivid, bright green — any grey or olive tone is a discard.",
      "Service options: (A) Bain-marie at 70–75°C for maximum 90 minutes. (B) Blast-chill to below 5°C and reheat to order at 75°C. If bain-marie option chosen, label with start time. At 90 minutes, blast-chill remainder.",
    ],
    allergens: ["Dairy"],
    portionWeight: "80g per portion",
    cookTimeMinutes: 20,
    holdingTempC: 74,
    maxHoldingMinutes: 90,
    printSize: "A4",
    version: "2.0",
    approvedBy: "Head Chef Cole",
    state: "ACTIVE",
    serviceImpact: "HIGH",
    failureClass: "THERMAL",
    extendedData: {
      controlLaw:
        "Colour is the first and final law. Vivid green is the only acceptable outcome — grey or olive is a discard, no exceptions. Blanch timer: 90 seconds only — no estimation, no approximation. Sieving is mandatory — un-sieved purée does not leave the prep section. Temperature in bain-marie: 70–75°C. Below 63°C for >10 minutes = thermal failure = discard.",
      stationCommand: "ENTREMETIER",
      systemLock: "FORGE-PREP-007 // REV 2.0 // LOCKED",
      thermalTarget:
        "Bain-marie: 70–75°C. Below 63°C for >10 minutes = discard. Reheat from refrigerator: 75°C. Second reheat is a discard. Blast-chill: <5°C within 60 minutes of completion.",
      yieldOutput: "Approximately 1.6kg per batch / 20 portions at 80g",
      shelfLife: "24 hours at 2–4°C. Colour check mandatory at 24 hours — any greyness = discard.",
      entropyClass: "Thermal / Sensory",
      downstreamSystems: ["Sunday Roast Engine", "Mains Engine"],
      binaryPassSignals: [
        "Colour: vivid, bright green throughout — no grey, no olive, no dull patches",
        "Texture: silky smooth — passes finger-drag test on spoon with no graininess",
        "Flavour: sweet pea forward, clean mint background — neither dominates",
        "Temperature in bain-marie: 70–75°C confirmed on probe",
        "No liquid separation visible in bain-marie — purée holds structure",
        "Sieve completed — no visible skin or fibre in finished purée",
      ],
      rejectSignals: [
        "Grey or olive colour — over-blanched or over-held in bain-marie; discard entire batch",
        "Grainy texture — insufficient blending or sieve not completed; return to blender one time only",
        "Mint dominates on palate — ratio error; discard and rebatch with less mint",
        "Below 70°C in bain-marie without active reheating — bring back to temperature immediately",
        "Water separation visible in bain-marie — purée breaking down; discard",
        "Beyond 90-minute bain-marie hold — blast-chill remainder immediately",
      ],
      criticalFailureLaw:
        "Colour failure: grey or olive. Temperature below 63°C for >10 minutes. Beyond 90-minute bain-marie without blast-chill. ANY ONE = discard entire current batch. Colour failure is instantaneous and irreversible — there is no colour correction for a grey purée.",
      jemmaMapping: [
        {
          code: "J-P007-01",
          error: "Grey or olive colour post-blend",
          recovery: "No recovery. Discard. Over-blanching confirmed. Reduce blanch time to 80 seconds for next batch as diagnostic — if colour improves, 90 seconds was too long for this pea batch.",
        },
        {
          code: "J-P007-02",
          error: "Grainy texture after blending",
          recovery: "Return to blender, blend additional 60 seconds on high. Re-sieve. One attempt only — if still grainy after second sieve: discard.",
        },
        {
          code: "J-P007-03",
          error: "Temperature dropped below 63°C in bain-marie",
          recovery: "Reheat immediately to 75°C using gas or induction burner. Stir throughout. Confirm temperature on probe. Log the event. Check bain-marie water level — low water causes cold spots.",
        },
        {
          code: "J-P007-04",
          error: "Liquid separation in bain-marie — purée breaking down",
          recovery: "Discard. Purée has been held too long or at too high a temperature. Next batch: reduce bain-marie temp to 70°C and audit more frequently.",
        },
      ],
      recoveryMove:
        "Colour failure: no recovery, discard. Thermal drop: reheat to 75°C immediately — one reheat from bain-marie. Second reheat from any state: discard. Graininess: additional blend and sieve — one attempt. Beyond 90-minute bain-marie: blast-chill immediately, reheat to order only.",
      preServiceChecks: [
        "Colour check: vivid bright green confirmed before entering bain-marie",
        "Bain-marie temperature: 70–75°C on probe before adding purée",
        "Portion weight confirmed on calibrated scale: 80g ±5g",
        "Sieve completed — smooth texture confirmed by finger-drag on spoon",
        "Blast-chill equipment available if bain-marie reaches 90-minute mark",
        "90-minute bain-marie timer set from point purée entered bain-marie",
      ],
      atPassChecks: [
        "Colour on plate: vivid bright green — flag immediately if any grey visible",
        "Temperature: served hot — purée must steam on plate",
        "Portion: 80g confirmed — not free-pour, not estimated",
        "Texture: smooth surface, no skin or lumps visible on plate",
        "Allergen flag: Dairy (butter, cream) — confirm with FOH",
      ],
    },
  });
  console.log("  ✅ PREP-007 spec created — Minted Pea Purée");

  // ═══════════════════════════════════════════════════════════════════════════
  // PREP-032 — Sticky Toffee Sauce
  // ═══════════════════════════════════════════════════════════════════════════
  await db.insert(specsTable).values({
    id: "spec_prep_p032",
    engineId: "eng_prep",
    engineSlug: "prep",
    dishName: "Sticky Toffee Sauce",
    description:
      "Muscovado, treacle, and butter reduction with double cream. Structural-class — the emulsion between butter, sugar, and cream must hold throughout service. The sauce must never be brought to a boil after finishing: a second boil breaks the emulsion and the batch is a discard. Pâtissier owns this sauce from first heat to service pass.",
    ingredients: [
      { name: "Double cream", quantity: "600", unit: "ml" },
      { name: "Dark muscovado sugar", quantity: "250", unit: "g" },
      { name: "Unsalted butter", quantity: "150", unit: "g" },
      { name: "Black treacle", quantity: "30", unit: "g" },
      { name: "Golden syrup", quantity: "30", unit: "g" },
      { name: "Pure vanilla extract (not essence)", quantity: "5", unit: "ml" },
      { name: "Fleur de sel — NEEDS VALIDATION (confirm vs. standard sea salt)", quantity: "3", unit: "g" },
    ],
    steps: [
      "Heavy-based saucepan is mandatory — thin-based pans create hot spots that scorch the sugar. Confirm pan weight before starting.",
      "Combine cold butter (cubed), muscovado sugar, black treacle, and golden syrup in heavy pan. Place over medium heat. Stir with silicone spatula as butter melts and sugar dissolves. Do not increase heat until all dry sugar is dissolved — undissolved sugar is a crystallisation risk.",
      "Once butter is fully melted and sugar is dissolved, increase heat to medium-high. STOP STIRRING. Allow mixture to reach a rapid bubble and cook for exactly 3 minutes — set a timer. Watch edges for any scorching. If smoking occurs, reduce heat immediately.",
      "Remove pan from heat. Stand back. Add double cream in a slow, steady pour — the mixture will boil vigorously on cream contact. This is expected. Continue pouring steadily — do not dump.",
      "Return pan to low heat. Stir continuously with silicone spatula for 2–3 minutes until the mixture is smooth, glossy, and fully combined. Colour: deep amber-brown. Texture: flows slowly when tilted.",
      "Remove from heat. Add vanilla extract and fleur de sel. Stir to incorporate.",
      "Pass through fine-mesh chinois into a clean container — this removes any crystallised sugar granules. Any grit in the sauce is a structural failure.",
      "Cool to room temperature — do not refrigerate while hot. Cover with cling film in contact with sauce surface to prevent skin formation. Once at room temperature, refrigerate at 2–4°C.",
      "Service reheating: bain-marie at 55–65°C or microwave in 30-second bursts, stirring between each burst. NEVER boil the finished sauce — a second boil breaks the emulsion. If sauce accidentally boils post-finishing: discard.",
      "PASS CHECK: sauce runs freely when poured hot but coats the back of a spoon. Colour: deep amber-brown, consistent throughout. Flavour: deep toffee, muscovado richness, treacle bitterness, salt finish. No granular texture.",
    ],
    allergens: ["Dairy"],
    portionWeight: "60ml per portion",
    cookTimeMinutes: 20,
    holdingTempC: 60,
    maxHoldingMinutes: 120,
    printSize: "A4",
    version: "2.0",
    approvedBy: "Head Chef Cole",
    state: "READY",
    serviceImpact: "HIGH",
    failureClass: "STRUCTURAL",
    extendedData: {
      controlLaw:
        "Structural-class emulsion — must hold throughout service. Heavy-based pan mandatory. Never boil after finishing — a second boil breaks the emulsion immediately. Pass through chinois before chilling — grit is a reject. Sauce must never drop below 55°C in bain-marie during service.",
      stationCommand: "PÂTISSIER",
      systemLock: "FORGE-PREP-032 // REV 2.0 // LOCKED",
      thermalTarget:
        "Service bain-marie: 55–65°C. Below 55°C = immediate reheat required. Above 70°C = risk of re-boiling and split — reduce heat immediately. Shelf life: 7 days at 2–4°C (made). Never reheat to boiling.",
      yieldOutput: "Approximately 1.2 litres per batch / 20 portions at 60ml",
      shelfLife: "7 days at 2–4°C from time of completion",
      entropyClass: "Structural / Sensory",
      downstreamSystems: ["Dessert Engine", "Mains Engine"],
      binaryPassSignals: [
        "Deep amber-brown colour — consistent throughout, no pale patches or dark burnt streaks",
        "Texture: flows slowly when poured hot, coats back of spoon cleanly",
        "Flavour: deep toffee, muscovado richness, treacle note, salt at finish — complex, not one-dimensional sweet",
        "No grit or sugar crystals on tongue — chinois completed",
        "Glossy, smooth surface when hot in bain-marie",
        "Temperature in bain-marie: 55–65°C confirmed on probe",
      ],
      rejectSignals: [
        "Grainy or crystallised texture — sugar re-crystallised; discard, do not attempt re-melt",
        "Sauce splits into butter and liquid — structural failure; discard",
        "Scorched or bitter flavour note — pan base burnt; discard",
        "Pale colour — muscovado ratio or cook time insufficient; discard",
        "Below 55°C in bain-marie without active reheating — bring up immediately",
        "Accidental boil post-finishing — sauce will split; discard",
      ],
      criticalFailureLaw:
        "Structural split — butter separated from liquid. Crystallisation — grit on tongue. Scorching — bitter burnt note. Post-finish boil — automatic structural failure. ANY ONE = discard entire batch. No re-emulsification is possible once the sauce has split.",
      jemmaMapping: [
        {
          code: "J-P032-01",
          error: "Sauce splits — butter separates from liquid",
          recovery: "No recovery. Discard. Check heat control: likely exceeded safe temperature or accidentally re-boiled. Rebatch using controlled heat.",
        },
        {
          code: "J-P032-02",
          error: "Grainy, crystallised texture",
          recovery: "No recovery. Discard. On next batch: ensure all sugar fully dissolves before increasing heat. Use a clean, dry pan.",
        },
        {
          code: "J-P032-03",
          error: "Thin, pourable consistency — under-reduced",
          recovery: "Return to low heat. Stir and reduce by 15% — approximately 3 further minutes. ONE reduction attempt only. Re-test spoon coat. If still thin: discard.",
        },
        {
          code: "J-P032-04",
          error: "Scorched or bitter note at taste",
          recovery: "No recovery. Discard. Inspect pan base — if scorching visible, deep-clean before next batch. Reduce cook time by 30 seconds.",
        },
      ],
      recoveryMove:
        "Structural split: no recovery, discard. Crystallisation: no recovery, discard. Thin sauce: reduce 15% on low heat — one attempt. Scorching: no recovery, discard and clean pan. No second attempts on any structural failure. Rebatch takes 20 minutes — plan ahead.",
      preServiceChecks: [
        "Colour confirmed: deep amber-brown throughout",
        "Temperature in bain-marie: 55–65°C on probe",
        "Texture: coats back of spoon — not thin, not crystallised",
        "Taste check: depth, salt finish, no bitterness, no burnt note",
        "No grit or granularity on finger-drag spoon test",
        "Label confirmed: date, time, initials, 7-day shelf life within",
      ],
      atPassChecks: [
        "Portion: 60ml per cover — measured ladle, not free-pour",
        "Temperature: sauce poured hot from bain-marie — steams on plate",
        "Colour: deep amber on plate — consistent with batch",
        "Glossy finish visible on plate — no dulling or separation",
        "Allergen flag: Dairy (butter, cream) — confirm with FOH",
      ],
    },
  });
  console.log("  ✅ PREP-032 spec created — Sticky Toffee Sauce");

  // ═══════════════════════════════════════════════════════════════════════════
  // UPDATE PREP ITEMS — enrich WMM steps, signals, fail states, laws
  // ═══════════════════════════════════════════════════════════════════════════
  console.log("\n  Enriching prep_items doctrine data...");

  await db.update(prepItemsTable).set({
    wmmSteps: [
      "Scale all dry ingredients (flour, semolina, yeast, salt) into mixer bowl. Combine speed 1 for 30 seconds.",
      "Add cold water (15°C) in a slow stream on speed 1 over 2 minutes. Mix 3 minutes to rough mass.",
      "Speed 2 for 8 minutes. Dough smooth, elastic, clears bowl. Do not exceed 8 minutes.",
      "Speed 1, add olive oil in thin stream over 2 minutes. Dough supple and slightly tacky.",
      "Windowpane test: stretch thin without tearing. Pass = proceed. Fail = 2 more minutes mixing.",
      "Scale 280g portions (±5g). Ball with cupped hand — seam tight to bench, surface smooth, no tears.",
      "Oiled trays, seam-down, cling film contact. Ambient rest (20–22°C) 2 hours until 50–70% increase.",
      "Punch down. Cover. Refrigerate 2–4°C. Minimum 12h, maximum 48h. Label with discard deadline.",
      "Service pull 30–45 min before required. Room temp prove until pliable.",
      "Poke test per ball. Windowpane confirm. Surface check. Temp 20–26°C. PASS or discard.",
    ],
    passSignals: [
      "Poke test: indent springs back slowly and partially",
      "Windowpane test: thin and translucent, no tearing",
      "Dough temp 20–26°C after room-temp prove",
      "Surface smooth — no skin, no tears, no blistering",
      "Weight within ±5g of 280g",
      "No acetone or sour off-odour",
    ],
    rejectSignals: [
      "Over-proved: collapses on touch or surface blistered",
      "Under-proved: resists stretch, tears on windowpane",
      "Clammy or wet surface — moisture not incorporated",
      "Acetone odour — over-fermentation: discard entire batch",
      "Dough below 18°C — will tear on stretch",
      "Weight deviation >5g from 280g target",
    ],
    failStates: [
      "Structural failure: dough splits on stretch — discard full batch",
      "Over-fermentation: acetone smell, collapse — discard, deep-clean mixer",
      "Under-prove at service: dough cold and tight after 30-min extension",
    ],
    controlLaw: "Every ball is a constitutional object. No torn balls pass. No over-proved balls pass. Cold ferment minimum 12h, maximum 48h. Partial salvage of any failed batch is not permitted.",
    timeLaw: "Cold prove: 12h minimum, 48h maximum. Room-temp service prove: max 90 minutes. Once proved and built: fire within 2 hours.",
    recoveryMove: "Under-proved: 30-minute warm prove extension (one attempt). Windowpane fail at mix: 2 additional minutes (one attempt). Over-fermentation or structural split: no recovery — full batch discard.",
    owner: "Chef Pâtissier",
    shelfLife: "48 hours refrigerated from time of balling",
    optimalWindow: "30–90 min post-prove at room temp",
  }).where(eq(prepItemsTable.id, "PREP-001"));
  console.log("    PREP-001 updated");

  await db.update(prepItemsTable).set({
    wmmSteps: [
      "Roast bones at 220°C for 40–50 min, turning at 25 min. Deep caramelisation only — no pale bones pass.",
      "Transfer to stockpot. Deglaze roasting tray with half the red wine, scraping all fond. Add to pot.",
      "Add cold water. Bring to boil. Reduce to gentle simmer. Skim aggressively for 10 minutes.",
      "Char onion halves cut-side down in dry pan until blackened. Add to pot.",
      "Add carrot, celery, tomato paste, bay, thyme, peppercorns, garlic. Do not salt. Simmer uncovered 6–8 hours, skim every 30 minutes.",
      "Strain through fine chinois, press vegetables lightly. Discard bones and veg.",
      "Return to clean pan. Reduce 60–70% on medium-high until nappe (spoon coat, clean line holds 10 seconds).",
      "Season with salt at reduction stage only. Taste: rich, complex, no bitterness.",
      "Blast-chill to below 5°C within 90 minutes. Label immediately.",
    ],
    passSignals: [
      "Nappe achieved — spoon coat, finger line holds for 10 seconds",
      "Colour: deep mahogany — not pale, not grey, not black",
      "Flavour: rich, umami, no bitterness or excessive salt",
      "Yield: 2.8–3.2 litres from 4kg bone batch",
      "Clarity: clear stock, no cloudiness",
      "Blast-chilled to below 5°C within 90 minutes",
    ],
    rejectSignals: [
      "Cloudy or grey colour — stock boiled rather than simmered",
      "Bitter finish — bones over-roasted; discard entire batch",
      "Thin consistency — under-reduced; ONE 15-minute extension permitted",
      "Greasy surface layer after chilling — fat not skimmed",
      "Yield below 2.5L or above 3.5L — reduction error",
    ],
    failStates: [
      "Thermal failure: stock boiled — cloudy, unusable; discard",
      "Contamination: cross-contamination with allergen; discard and sanitise",
      "Over-reduction: tar-like viscosity or burning at base; discard",
    ],
    controlLaw: "Clarity and nappe are constitutional. Stock must NEVER boil — simmer only. A cloudy or bitter reduction is a discard without exception. CRITICAL impact across three engines.",
    timeLaw: "Simmer: 6–8 hours maximum. Post-chill shelf life: 4 days at 2–4°C. Pre-service reheat: 85°C minimum. Service hold: 75°C or above. Discard held below 63°C for more than 2 hours.",
    recoveryMove: "Thin reduction: 15-minute further reduction — one attempt. Cloud, bitterness, fat contamination: no recovery. Discard and rebatch from bones.",
    owner: "Chef Saucier",
    shelfLife: "4 days at 2–4°C from completion",
    optimalWindow: "2-hour service hold at 75°C",
  }).where(eq(prepItemsTable.id, "PREP-002"));
  console.log("    PREP-002 updated");

  await db.update(prepItemsTable).set({
    wmmSteps: [
      "Weigh all ingredients individually. Nothing by eye. Mise-en-place complete before mixing.",
      "Combine mayonnaise and yellow mustard. Whisk 30 seconds to uniform pale-yellow base.",
      "Add relish, paprika, garlic powder, onion powder. Fold with spatula — do not whisk.",
      "Add vinegar, sugar, salt, white pepper. Fold until combined. Taste and balance check.",
      "Transfer to labelled squeeze bottle. Refrigerate immediately at 2–4°C. Label with 72h discard deadline.",
      "Minimum 2-hour rest in refrigerator before service — mandatory.",
      "Pass check: taste, consistency from bottle, temperature 2–4°C.",
    ],
    passSignals: [
      "Smooth, consistent — no lumps, no visible separation",
      "Flavour: creamy, tangy, smoky, faintly sweet — balanced",
      "Temperature: 2–4°C from refrigerator",
      "Label present: date, time, chef initials, 72-hour discard deadline",
      "Minimum 2-hour rest completed",
      "Flows smoothly from squeeze bottle — no separation in bottle",
    ],
    rejectSignals: [
      "Oil separation — mayo has split; discard immediately",
      "Over-sour or over-sweet — recipe ratio error; discard and rebatch",
      "Watery or thin — wrong mayo or diluted; discard",
      "Above 8°C — cold chain breach; discard",
      "No label or time missing — discard (food safety)",
      "Flavour drift on 4-hour taste audit; discard and rebatch",
    ],
    failStates: [
      "Degradation: beyond 72 hours or flavour drift on audit — discard",
      "Contamination: contact with raw protein — discard, sanitise, rebatch",
      "Separation: oil visible in bottle — discard immediately",
    ],
    controlLaw: "Full-fat mayo only. 2-hour minimum rest. Mandatory 4-hour taste audit during service. At first flavour drift, discard and rebatch — degradation is irreversible.",
    timeLaw: "Shelf life: 72 hours at 2–4°C. Service bottle window: 4 hours from leaving refrigerator. At 4 hours: return to refrigerator and restart clock, or discard if flavour has drifted.",
    recoveryMove: "No recovery for degradation or separation. Discard and rebatch. Reserve batch in refrigerator at all times during service.",
    owner: "Chef Garde Manger",
    shelfLife: "72 hours at 2–4°C from time of mixing",
    optimalWindow: "First 4 hours of service from refrigerator",
  }).where(eq(prepItemsTable.id, "PREP-003"));
  console.log("    PREP-003 updated");

  await db.update(prepItemsTable).set({
    wmmSteps: [
      "Blend chipotles in adobo to smooth paste — minimum 60 seconds. No lumps, no fibre. Weigh 45g from blended paste.",
      "Zest limes before juicing. Weigh all ingredients individually.",
      "Combine mayo and chipotle paste. Fold with spatula — do not whisk.",
      "Add lime juice, zest, garlic powder, salt, sugar. Fold to incorporate. Colour: warm orange-blush throughout.",
      "Taste: smoky, spicy, citrus-bright, creamy. Heat level: medium.",
      "Transfer to labelled container. Refrigerate at 2–4°C. Label with 48h discard deadline.",
      "Minimum 1-hour rest. PASS CHECK: colour uniform, consistency smooth, temperature 2–4°C.",
    ],
    passSignals: [
      "Warm orange-blush colour throughout — no pale or white streaks",
      "Smooth flow — no lumps or paste particles visible",
      "Flavour: smoky, citrus, creamy — all three present and balanced",
      "Temperature: 2–4°C confirmed",
      "Label confirmed: date, time, initials, 48h deadline",
      "1-hour minimum rest completed",
    ],
    rejectSignals: [
      "Oil separation — mayo split; discard",
      "Lumps or chipotle fibre visible — paste not blended smooth; discard",
      "Pale or white colour — insufficient chipotle ratio; discard",
      "No citrus brightness — lime omitted or underperforming; discard",
      "Above 8°C — cold chain breach; discard",
      "Beyond 48-hour shelf life — mandatory discard",
    ],
    failStates: [
      "Degradation: citrus brightness fades by Day 2 — mandatory audit",
      "Structural: separation visible in bottle — discard immediately",
      "Temporal: beyond 48-hour hard stop — discard regardless of appearance",
    ],
    controlLaw: "Chipotle paste blended smooth — lumps are a reject. Fresh lime only — bottled lime not permitted. Day 2 mandatory taste audit. 48-hour hard stop.",
    timeLaw: "Shelf life: 48 hours at 2–4°C. Service window: 4 hours from leaving refrigerator. Day 2 taste audit mandatory.",
    recoveryMove: "No recovery for lumps, colour failure, separation, or flavour degradation. Discard and rebatch. Bottled lime prohibited — hold until fresh limes sourced.",
    owner: "Chef Garde Manger",
    shelfLife: "48 hours at 2–4°C from time of mixing",
    optimalWindow: "First 24 hours after minimum 1-hour rest",
  }).where(eq(prepItemsTable.id, "PREP-004"));
  console.log("    PREP-004 updated");

  await db.update(prepItemsTable).set({
    wmmSteps: [
      "Chop gherkins to 3mm dice. Rinse and drain capers, rough-chop. Finely mince shallots, squeeze dry in cloth — all raw moisture removed.",
      "Chop parsley and dill separately. Pat dry in clean cloth — herbs must be visibly dry before folding.",
      "Combine mayonnaise and Dijon mustard. Fold together.",
      "Add gherkins, capers, shallots. Fold with spatula — retain texture, do not purée.",
      "Add dried herbs, lemon juice, lemon zest. Fold gently — 8–10 folds maximum.",
      "Season with salt and white pepper. Taste: bright acid, caper brine, herb freshness, creamy balance.",
      "Transfer to labelled container. Refrigerate at 2–4°C. Label with TIME OF COMPLETION and 48-hour hard stop.",
      "Minimum 1-hour rest. PASS CHECK: herbs bright green, texture thick and spreadable.",
    ],
    passSignals: [
      "Herbs visually fresh green — parsley and dill bright, not olive or grey",
      "Texture: thick and spreadable — not pourable, not watery",
      "Flavour: bright citrus acid, caper brine, shallot mellowed, herbs present",
      "Temperature: 2–4°C confirmed",
      "No liquid weeping from base — all components were dry",
      "Within 48-hour clock from completion",
    ],
    rejectSignals: [
      "Grey-green or olive herbs — sauce too old or herbs bruised; discard",
      "Liquid weeping at base — gherkins or shallots not dried; discard",
      "Sharp raw shallot — insufficient drying or rest; 30-minute extension permitted",
      "Beyond 48-hour completion clock — discard without tasting",
      "Above 8°C for more than 2 hours — discard",
      "Separation or oil pooling — structural failure; discard",
    ],
    failStates: [
      "Temporal failure: past 48-hour clock from completion — mandatory discard, no extension",
      "Herb discolouration: grey or olive — quality or time failure; discard",
      "Contamination: contact with raw fish without barrier — discard entire batch",
    ],
    controlLaw: "48-hour hard stop from time of completion. Clock starts at completion, not service. Herbs dry before folding. Shallots squeezed dry. Fresh lemon only. Time law is constitutional.",
    timeLaw: "48 hours maximum from COMPLETION TIME. No extension. Above 8°C: maximum 2-hour service window. Clock from completion, not service start.",
    recoveryMove: "Temporal failure: discard at clock expiry — no tasting, no exceptions. Sharp shallot: 30-minute rest extension (one only). Herb discolouration: discard. Liquid separation: discard. All structural failures: discard.",
    owner: "Chef Garde Manger",
    shelfLife: "48 hours maximum from time of completion — hard stop",
    optimalWindow: "2–24 hours after completion",
  }).where(eq(prepItemsTable.id, "PREP-005"));
  console.log("    PREP-005 updated");

  await db.update(prepItemsTable).set({
    wmmSteps: [
      "Weigh all ingredients individually. Celery salt and regular salt are separate.",
      "Combine mayo, Dijon, and wholegrain mustard. Whisk 30 seconds until smooth.",
      "Add cider vinegar in a slow, steady stream while whisking continuously — do not dump.",
      "Add sugar, celery salt, salt, white pepper. Whisk to dissolve.",
      "Taste: tangy, creamy, mustard-forward, celery note. No single element dominant.",
      "Transfer to labelled container. Refrigerate at 2–4°C. Label with 5-day undressed deadline.",
      "Apply to slaw at service or max 1 hour before. Dressed slaw must stay refrigerated.",
      "PASS CHECK: clings to whisk, cream-yellow, no separation.",
    ],
    passSignals: [
      "Clings to whisk — not pourable thin",
      "Cream-yellow colour — consistent throughout",
      "Flavour: tangy, creamy, mustard-forward, celery note, gently sweet",
      "No separation or oil pooling",
      "Temperature: 2–4°C from refrigerator",
      "Dressed slaw applied within 1-hour window",
    ],
    rejectSignals: [
      "Thin and pourable — over-vinegared or wrong mayo; discard",
      "Visible oil separation — split during vinegar addition; discard",
      "Over-sweet — sugar ratio error; discard",
      "Dressed slaw beyond 1-hour application window — slaw product discard",
      "Above 8°C — cold chain breach; discard",
    ],
    failStates: [
      "Structural failure: emulsion break — separation visible; discard and rebatch",
      "Applied slaw wilted beyond 1 hour: slaw product discard (dressing may remain if within shelf life)",
      "Beyond 5-day undressed shelf life — mandatory discard",
    ],
    controlLaw: "Vinegar added slowly — split during addition is an immediate discard. Dressing never applied to slaw more than 1 hour before plating. Wilted slaw is a reject regardless of dressing state.",
    timeLaw: "Dressing shelf life: 5 days at 2–4°C undressed. Dressed slaw product: 1 hour maximum from application. Dressed slaw beyond 1 hour: mandatory discard.",
    recoveryMove: "Emulsion split: no recovery, discard and rebatch. Wilted slaw: discard slaw, dressing may be salvaged if within shelf life and correct temperature. Thin texture: no recovery.",
    owner: "Chef Garde Manger",
    shelfLife: "5 days at 2–4°C (undressed dressing). Applied dressed slaw: 1 hour maximum.",
    optimalWindow: "Dressing applied within 60 minutes of service",
  }).where(eq(prepItemsTable.id, "PREP-006"));
  console.log("    PREP-006 updated");

  await db.update(prepItemsTable).set({
    wmmSteps: [
      "Prepare ice bath BEFORE blanching. Large bowl, water and ice fully chilled.",
      "Bring large pot of heavily salted water to a rolling boil.",
      "Add peas. Set timer: 90 SECONDS ONLY. Drain immediately through colander at 90 seconds.",
      "Transfer peas to ice bath immediately. Hold 2 minutes minimum. Drain thoroughly.",
      "Blanch mint leaves 10 seconds in same boiling water. Ice bath 30 seconds. Squeeze completely dry. Rough-chop.",
      "Blend peas, cold butter, cream, and blanched mint on HIGH for minimum 90 seconds. Process in batches if needed.",
      "Season with salt, white pepper, lemon juice. Blend 30 further seconds.",
      "Pass through fine drum sieve or fine chinois — MANDATORY. Push with scraper. Un-sieved purée is a reject.",
      "Taste and colour check: vivid bright green only. Any grey or olive = discard entire batch.",
      "Service: bain-marie 70–75°C (max 90 min) OR blast-chill and reheat to order.",
    ],
    passSignals: [
      "Colour: vivid bright green throughout — no grey, no olive",
      "Texture: silky smooth — finger-drag test shows no graininess",
      "Flavour: sweet pea forward, clean mint background",
      "Temperature in bain-marie: 70–75°C on probe",
      "No liquid separation in bain-marie",
      "Sieve completed — no skin or fibre visible",
    ],
    rejectSignals: [
      "Grey or olive colour — over-blanched or over-held; discard entire batch",
      "Grainy texture — insufficient blend or sieve not done; return to blender once",
      "Mint dominates — ratio error; discard",
      "Below 70°C in bain-marie without active reheating",
      "Water separation visible in bain-marie — purée breaking down; discard",
      "Beyond 90-minute bain-marie hold — blast-chill remainder",
    ],
    failStates: [
      "Thermal failure: below 63°C for more than 10 minutes — discard current batch",
      "Colour failure: grey or olive — blanching error; discard and rebatch with fresh peas",
      "Contamination: contact with fish allergen — discard, sanitise, rebatch",
    ],
    controlLaw: "Colour is the law. Vivid green is the only outcome — grey or olive is a discard, no exceptions. Blanch timer: 90 seconds — mandatory, not estimated. Sieving is non-negotiable. Temperature in bain-marie: 70–75°C.",
    timeLaw: "Bain-marie hold: maximum 90 minutes. Post-90 minutes: blast-chill and reheat to order only. Refrigerated: 24 hours. One reheat from refrigerator permitted. Second reheat = discard.",
    recoveryMove: "Colour failure: no recovery, discard. Thermal drop in bain-marie: reheat to 75°C immediately — one reheat. Second reheat: discard. Grainy texture: additional blend and sieve — one attempt. Over-blanched: no recovery, discard with fresh peas.",
    owner: "Chef Entremetier",
    shelfLife: "24 hours at 2–4°C (after blast-chill)",
    optimalWindow: "Service in bain-marie within 90 minutes of blanch",
  }).where(eq(prepItemsTable.id, "PREP-007"));
  console.log("    PREP-007 updated");

  await db.update(prepItemsTable).set({
    wmmSteps: [
      "Heavy-based saucepan mandatory — confirm pan weight before starting.",
      "Combine cold butter, muscovado sugar, black treacle, golden syrup in pan. Medium heat. Stir until butter melted and sugar fully dissolved — no dry sugar visible.",
      "Increase to medium-high. STOP STIRRING. Rapid bubble for exactly 3 minutes. Watch for edge scorching. Smoking = reduce heat immediately.",
      "Remove from heat. Stand back. Add cream in slow, steady pour — vigorous boiling is expected. Continue pouring steadily.",
      "Return to low heat. Stir continuously 2–3 minutes until smooth, glossy, fully combined.",
      "Remove from heat. Add vanilla extract and fleur de sel. Stir to incorporate.",
      "Pass through fine-mesh chinois into clean container. Remove any crystallised sugar.",
      "Cool to room temperature with contact cling film. Refrigerate at 2–4°C once cool.",
      "Reheat: bain-marie 55–65°C or microwave 30-second bursts stirring between. NEVER BOIL POST-FINISH.",
      "PASS CHECK: flows slowly when poured hot, coats spoon, deep amber-brown, no grit.",
    ],
    passSignals: [
      "Deep amber-brown colour — consistent, no pale patches or dark burnt streaks",
      "Texture: flows slowly when poured hot, coats spoon cleanly",
      "Flavour: deep toffee, muscovado richness, treacle note, salt at finish",
      "No grit or sugar crystals — chinois completed",
      "Glossy surface when hot in bain-marie",
      "Bain-marie temperature: 55–65°C on probe",
    ],
    rejectSignals: [
      "Grainy or crystallised texture — re-crystallised sugar; discard",
      "Sauce splits into butter and liquid — structural failure; discard",
      "Scorched or bitter flavour — pan base burnt; discard",
      "Pale colour — insufficient muscovado or cook time; discard",
      "Below 55°C in bain-marie — bring up immediately",
      "Post-finish boil — automatic discard",
    ],
    failStates: [
      "Structural split: butter separated from liquid — discard",
      "Crystallisation: grit on tongue — discard",
      "Scorching: bitter burnt note — discard and clean pan before next batch",
    ],
    controlLaw: "Heavy-based pan mandatory. Never boil after finishing — post-finish boil = immediate structural failure = discard. Chinois mandatory — grit is a reject. Pâtissier owns from first heat to service pass.",
    timeLaw: "Shelf life: 7 days at 2–4°C. Service bain-marie: 55–65°C. Maximum 2-hour bain-marie hold. Below 55°C: reheat immediately. Above 70°C: risk of re-boiling — reduce heat.",
    recoveryMove: "Structural split: no recovery, discard. Crystallisation: no recovery, discard. Thin sauce: reduce 15% on low heat — one attempt. Scorching: no recovery, discard and clean pan. Rebatch takes 20 minutes — plan ahead.",
    owner: "Chef Pâtissier",
    shelfLife: "7 days at 2–4°C from completion",
    optimalWindow: "Service in bain-marie at 55–65°C within 2 hours of reheating",
  }).where(eq(prepItemsTable.id, "PREP-032"));
  console.log("    PREP-032 updated");

  console.log("\n─────────────────────────────────────────────");
  console.log("✅ Phase 2B complete — Prep Engine doctrine migrated.");
  console.log("   8 spec entries created in specs table.");
  console.log("   8 prep_items enriched with full doctrine data.");
  process.exit(0);
}

seedPrepSpecs().catch((e) => {
  console.error("Seed failed:", e);
  process.exit(1);
});
