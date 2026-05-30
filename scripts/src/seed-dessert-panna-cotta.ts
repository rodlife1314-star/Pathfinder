import { db, specsTable } from "@workspace/db";
import { inArray } from "drizzle-orm";

async function seedDessertPannaCotta() {
  console.log("🍮 Dessert Engine Migration — DESSERT-007");
  console.log("─────────────────────────────────────────────");

  await db.delete(specsTable).where(inArray(specsTable.id, ["spec_dessert_panna_cotta"]));
  console.log("  Cleared spec_dessert_panna_cotta slot for clean insert.");

  await db.insert(specsTable).values({
    id: "spec_dessert_panna_cotta",
    engineId: "eng_dessert",
    engineSlug: "dessert",
    dishName: "Vanilla Bean Panna Cotta",
    description:
      "Cold acid-balanced cream dessert. The Set Law governs this product absolutely — the panna cotta must hold structure while remaining soft under spoon pressure. Silk, not rubber. Hold the wobble. Over-set is a failed product. Loose-set is a failed product. There is a precise calibration window between these two failure states and it is controlled by gelatin leaf count, infusion temperature, and cold set time. This dessert cannot be rushed, patched, or corrected after it has set. Calibrate correctly or rebatch.",
    ingredients: [
      { name: "Double cream (20-unit batch)", quantity: "2.5", unit: "L" },
      { name: "Whole milk", quantity: "1", unit: "L" },
      { name: "Caster sugar", quantity: "350", unit: "g" },
      { name: "Vanilla pods, split and scraped", quantity: "3", unit: "whole" },
      { name: "Gelatin leaves (platinum grade — NEEDS VALIDATION: confirm grade with Head Chef)", quantity: "12", unit: "leaves" },
      { name: "Fine salt", quantity: "6", unit: "g" },
      { name: "Lemon zest (optional — NEEDS VALIDATION: confirm inclusion)", quantity: "TBC", unit: "" },
      { name: "Macerated berries or berry gel (garnish — service)", quantity: "TBC", unit: "per cover" },
      { name: "Biscuit crumb or pistachio crumb (texture garnish — NEEDS VALIDATION: confirm spec)", quantity: "TBC", unit: "per cover" },
      { name: "Citrus oil (finish — NEEDS VALIDATION: confirm inclusion)", quantity: "TBC", unit: "per cover" },
    ],
    steps: [
      "GELATIN BLOOM: Submerge gelatin leaves (12) in a bowl of iced water. Bloom 5–10 minutes until fully softened and pliable. Do not use cold water — iced water slows bloom to the correct rate and prevents partial dissolving. Do not bloom in warm water — gelatin begins dissolving and loses setting strength. Bloomed gelatin must be used immediately after squeezing.",
      "VANILLA PREP: Split vanilla pods lengthways. Scrape seeds from both sides of each pod with the back of a knife. Reserve both pods and seeds — both go into the cream for infusion.",
      "CREAM INFUSION — HEAT: Combine double cream (2.5L), whole milk (1L), caster sugar (350g), fine salt (6g), vanilla seeds, and vanilla pods in a heavy saucepan. Add lemon zest if confirmed. Heat gently over medium-low heat, stirring to dissolve sugar. TARGET: hot enough to steam — NOT boiling. A boil will damage the cream proteins and the vanilla aromatic profile. Remove from heat the moment the surface begins to tremor.",
      "INFUSION REST: Cover the pan immediately with a lid or clingfilm. Rest for 20 minutes minimum. The infusion window is 20 minutes at heat — do not cut short. The vanilla compounds extract at temperature. After 20 minutes the liquid should be fragrant, amber-tinted from the pods, and intensely vanilla-aromatic.",
      "GELATIN INCORPORATION: Squeeze excess water firmly from bloomed gelatin leaves one at a time. Rewarm the cream base gently over low heat — the cream should be warm but not boiling (60–65°C). Whisk squeezed gelatin leaves into the warm cream base one at a time. Whisk until each leaf is fully dissolved before adding the next. The cream should be smooth, with no gelatin strands visible.",
      "STRAIN: Pass the panna cotta base through a fine chinois — no vanilla pod fragments, no undissolved gelatin strands, no zest pieces. The strained base should be smooth, lightly amber, and fragrant. If the base is bubbling or foamy from whisking: rest 2–3 minutes and skim surface before pouring.",
      "POUR: Ladle or pour strained base into service moulds, glasses, or ramekins. Fill to 15–20mm from rim — room for garnish at service. Pour gently — rapid pour introduces air bubbles. If air bubbles are visible on the surface: tap moulds gently on the bench or draw the back of a spoon across the surface.",
      "COLD SET — THE SET LAW: Transfer moulds to refrigerator immediately. Hold at ≤5°C. Minimum set time: 6 hours. Optimal service window: 6–36 hours from set. Do not serve before 6 hours — the panna cotta will be loose at centre. Label each mould with: preparation time, 6-hour minimum service gate, 48-hour discard deadline. CHAOS OVERRIDE: if panna cotta batch shows calibration failure (rubber texture or liquid centre at the 6-hour test), reject entire batch. No gelatin patching or correction after set is permitted.",
      "SET TEST (at 6h gate): Remove one test mould from refrigerator. Tilt gently — the panna cotta should wobble with control. Not rigid. Not liquid. A controlled wobble that returns to rest. Press surface lightly with fingertip — it should hold, then yield softly under pressure. If rubber: batch failed, reject. If liquid centre: set incomplete, hold for further 2h and retest. If still liquid at 8h: batch failed, reject.",
      "BUILD — Fellini Finesse Layer (≤45 seconds from refrigerator to pass): Release mould onto cold plate (NEEDS VALIDATION: confirm if serving in glass/ramekin or turned out). If turning out: warm base of mould with warm cloth for 3 seconds only, invert onto cold plate. Add acid component (macerated berries or berry gel) — offset beside the cream body, not pooled over the top. Add texture element (biscuit or pistachio crumb) — opposite side. Citrus oil finish if confirmed — 3 drops only. Minimal garnish: cream body is the visual focal point. Negative space preserved. SEND: cold from refrigerator to pass in ≤45 seconds. No ambient hold beyond 10 minutes. No heat lamp.",
    ],
    allergens: [
      "Dairy (double cream, whole milk)",
      "Gelatin (bovine — NEEDS VALIDATION: confirm source for dietary declarations, particularly vegetarian/vegan guests)",
      "Gluten (biscuit crumb garnish — NEEDS VALIDATION: confirm garnish spec and allergen declaration)",
      "Nuts (pistachio crumb garnish if used — NEEDS VALIDATION: confirm garnish spec)",
    ],
    portionWeight: "NEEDS VALIDATION — depends on mould size (approx 120–150ml per cover)",
    cookTimeMinutes: 20,
    holdingTempC: 5,
    maxHoldingMinutes: 2880,
    printSize: "A4",
    version: "1.0",
    approvedBy: "Head Chef Cole",
    state: "ACTIVE",
    serviceImpact: "HIGH",
    failureClass: "STRUCTURAL",
    extendedData: {
      rootLayer:
        "Gelatin-set infused cream — no eggs, no starch, no cooking in the traditional sense. The set is provided by gelatin hydrocolloid forming a protein network within the fat and water of the cream. Three variables control the set: gelatin leaf count (12 leaves per 3.5L total liquid), liquid temperature during gelatin incorporation (warm, not boiling), and cold set duration (6 hours minimum). All three must be correct. Any deviation produces a failed batch.",
      serviceStandard:
        "Cold silk under pressure. No rubber texture, no overloaded garnish, no warm plate. The panna cotta is the product — the garnish supports it. Negative space is the visual discipline. Cream body remains the focal point. The acid component cuts the richness. The texture element provides contrast. The send must be cold.",
      controlLaw:
        "THE SET LAW: Panna cotta must hold structure while remaining soft under spoon pressure. Silk, not rubber. Hold the wobble. Over-set = gelatin excess or over-concentration — reject batch. Loose-set = insufficient gelatin or infusion temperature too low — reject batch. No gelatin patching permitted after set. Cream must NOT boil during infusion — boil damages proteins and vanilla aromatics. CHAOS OVERRIDE: texture calibration failure = reject entire batch without exception.",
      stationCommand: "PÂTISSIER / COLD DESSERT PASS",
      systemLock: "FORGE-DST-007 // REV 1.0 // LOCKED",
      thermalTarget:
        "Cream infusion: hot but not boiling (target 65–70°C, remove from heat before first boil). Gelatin incorporation: 60–65°C warm cream. Cold set: ≤5°C minimum 6h. Service: cold from refrigerator, 4–5°C at pass. No ambient hold beyond 10 minutes at pass.",
      yieldOutput: "20 portions from 3.5L total liquid / portion size NEEDS VALIDATION (approx 120–150ml per mould)",
      shelfLife:
        "Set panna cotta: 48 hours maximum at ≤5°C. Optimal service window: 6–36 hours from set. Before 6h: set incomplete. Beyond 48h: gelatin network begins to weep and contract. Date/time label mandatory on every mould.",
      entropyClass: "Structural / Thermal",
      downstreamSystems: [],
      yieldData: {
        founderTest6:
          "6 moulds — verify at the 6-hour gate: controlled wobble on tilt, soft yield under fingertip pressure, smooth surface with no skin, vanilla aromatic on approach, no air bubbles visible. Founder test confirms gelatin calibration before 20-unit production commitment.",
        production20:
          "20 moulds from full 3.5L batch. Gelatin leaf count is fixed at 12 for this volume — do not scale without Head Chef authorisation. Confirm all 20 moulds show consistent wobble at 6h gate before service commitment.",
        portionSize:
          "120–150ml per mould. NEEDS VALIDATION: confirm mould size and format with Head Chef (glass, ramekin, or turned-out).",
      },
      mep: {
        core: [
          "Set panna cotta moulds: ≤5°C, covered, 6h minimum gate confirmed on label",
          "Set test passed at 6h: wobble confirmed, surface clean, no skin",
        ],
        sauce: [
          "Acid component: macerated berries or berry gel — cold, Garde-Manger prepared and chilled",
        ],
        texture: [
          "Biscuit crumb or pistachio crumb: dry, at ambient — portioned at pass only",
        ],
        garnish: [
          "Citrus oil: in dropper or squeeze bottle (NEEDS VALIDATION: 3 drops per cover)",
          "Minimal — cream body is the focal point, not the garnish",
        ],
        holding:
          "Panna cotta moulds covered at ≤5°C. Acid component: chilled ≤5°C. Crumb: dry at ambient, covered. Citrus oil: ambient.",
        service:
          "Release or plate cold from refrigerator. Acid component offset. Texture element opposite. Citrus oil drops if confirmed. Send ≤45 seconds.",
      },
      timeLaw: {
        prepWindow:
          "Gelatin bloom: 5–10 min in iced water. Cream infusion heat: approx 10 min. Infusion rest: 20 min covered. Gelatin incorporation: 5 min. Strain and pour: 10 min. Total active prep: approx 45–50 min.",
        setOrBakeWindow:
          "Cold set: minimum 6 hours at ≤5°C. Cannot be expedited. Optimal: 12–18 hours (overnight batch preferred for consistency).",
        holdingWindow:
          "Optimal window: 6–36 hours from set. Maximum: 48 hours at ≤5°C. Label with preparation time and 48h discard deadline. Beyond 48h: gelatin syneresis begins.",
        platingWindow:
          "From refrigerator to pass: ≤45 seconds. No ambient hold beyond 10 minutes. The cold temperature is the product.",
        failureBeginsAt:
          "Set incomplete at 6h gate — liquid centre. Rubber texture at 6h gate — over-set. Surface skin formation — covered storage not maintained. Mould beyond 48h hold. Ambient hold beyond 10 minutes at pass.",
      },
      binaryPassSignals: [
        "Wobble: controlled movement on tilt — panna cotta moves as one piece, does not slosh or remain static",
        "Surface: smooth, clean, no skin — vanilla specks visible throughout",
        "Vanilla: aromatic on approach to the pass — fragrant, not flat",
        "Spoon cut: clean resistance then soft yield — silk, not rubber, not liquid",
        "Balance: sweetness present, not dominant — acid garnish completes the flavour",
        "Temperature: cold throughout — base of mould cold to the back of the hand at pass",
      ],
      rejectSignals: [
        "Rubber texture — gelatin over-set or concentration too high; reject entire batch, rebatch with calibrated leaf count",
        "Liquid centre at 6h gate — set incomplete; hold for further 2h, retest; if still liquid at 8h, reject batch",
        "Surface skin — covered storage not maintained or warm ambient during pour; strip surface if minor, rebatch if throughout",
        "Air bubbles — rapid pour or insufficient resting before pour; acceptable if minor and submerged, reject if surface-dense",
        "Split cream — cream brought to boil during infusion; reject batch, rebatch with controlled heat",
        "Warm at pass — ambient hold exceeded 10 minutes; return to refrigerator, confirm cold before service",
      ],
      criticalFailureLaw:
        "Rubber texture — over-set; reject batch. Liquid centre beyond 8h — set failed; reject batch. Split cream — boil occurred during infusion; reject batch. Surface skin throughout — storage failure; reject batch. Batch beyond 48h. ANY ONE = product voided. CHAOS OVERRIDE: no gelatin patching or correction after set is permitted.",
      jemmaMapping: [
        {
          code: "J-DST-007-01",
          error: "Rubber texture — over-set gelatin",
          recovery:
            "Reject entire batch. Chaos Override activated. Do not attempt to melt and reset — the cream proteins are damaged at this point. Rebatch with reduced gelatin leaf count (reduce by 1 leaf to 11 — NEEDS VALIDATION: confirm calibration adjustment with Head Chef). Log gelatin grade used — platinum vs gold grade sets at different strengths.",
        },
        {
          code: "J-DST-007-02",
          error: "Liquid centre — set incomplete at 6h gate",
          recovery:
            "Hold batch for further 2 hours, retest at 8h. If set confirmed: proceed to service. If still liquid at 8h: reject batch. Check infusion temperature during production — if cream did not reach 65°C, gelatin may not have fully dissolved. Check gelatin bloom — if gelatin was not fully softened before incorporation, incomplete dissolution occurs.",
        },
        {
          code: "J-DST-007-03",
          error: "Split cream — cream boiled during infusion",
          recovery:
            "Reject batch — cream protein structure is damaged; the panna cotta will not set correctly and the texture will be grainy. Rebatch with controlled heat. Remove from heat the moment the surface tremors. Do not leave unattended during heating phase.",
        },
        {
          code: "J-DST-007-04",
          error: "Surface skin formation",
          recovery:
            "If minor (thin surface skin only, body is correct): strip surface carefully with offset spatula before service. If throughout the set (skin visible through sides of glass, textured surface): reject batch, storage failure. Reinforce: cover every mould immediately after pour with clingfilm touching the surface, not bridging over it.",
        },
        {
          code: "J-DST-007-05",
          error: "Batch beyond 48h hold",
          recovery:
            "Discard all moulds from this batch. Reinforce label discipline — every mould labelled with preparation time and 48h discard deadline visible on the shelf. No extension permitted.",
        },
      ],
      recoveryMove:
        "Rubber texture: Chaos Override, reject batch. Liquid centre: hold 2h, retest — if still liquid at 8h reject. Split cream: reject batch. Surface skin minor: strip before service. Surface skin throughout: reject batch. Batch time breach: discard. No in-service correction of set failures is permitted.",
      serviceExecution: {
        ticketIn:
          "Confirm panna cotta on ticket. Check mould label — 6h gate confirmed, within 48h window. Cold confirmed at ≤5°C.",
        buildOrder: [
          "1. Remove mould from refrigerator at moment of plating — NOT before",
          "2. Release or present: warm base 3 seconds with warm cloth and invert onto cold plate (if turning out), OR serve directly in glass/ramekin (NEEDS VALIDATION: confirm service format)",
          "3. Acid component (berries or berry gel) offset beside the cream body — not poured over",
          "4. Texture element (crumb) on opposite side from acid — separated to prevent moisture bleed",
          "5. Citrus oil — 3 drops if confirmed",
          "6. Pass ≤45 seconds",
        ],
        passCheck:
          "Cold from fridge confirmed. Wobble visible on plate approach. Garnish minimal. Negative space present. ≤45 seconds from refrigerator. Allergen flags to FOH.",
      },
      gpLogic: {
        targetGP: "NEEDS VALIDATION — confirm with management. High GP potential — minimal protein cost, cream-based.",
        costControlPoint:
          "Double cream volume (2.5L). Vanilla pod cost (3 pods per batch — premium ingredient). Gelatin leaf grade and count. Garnish component costs (berry gel, pistachio crumb — NEEDS VALIDATION).",
        wasteRisk:
          "Full batch rejection on texture calibration failure — rubber or liquid set. Batch beyond 48h discard. Garnish moisture bleed into crumb if not separated at service.",
      },
      preServiceChecks: [
        "Batch label: 6h gate confirmed — gate time written on label",
        "Batch timestamp: within 48h discard deadline",
        "Set test: controlled wobble on tilt — one mould tested before service, result logged",
        "Surface: clean, no skin visible — remove clingfilm only at service",
        "Acid component: macerated berries or berry gel cold at ≤5°C, Garde-Manger confirmed",
        "Texture element: crumb dry, at ambient, covered — not in contact with moisture",
        "Plates: cold — confirm no plate warmer for this cover",
        "Allergen: Dairy, Gelatin (source TBC), Gluten (crumb TBC), Nuts (pistachio TBC) — FOH briefed",
      ],
      atPassChecks: [
        "Controlled wobble visible on plate approach",
        "Surface: smooth, clean vanilla specks visible",
        "Temperature: cold — base of plate cold to back of hand",
        "Acid component offset — not pooled over the cream body",
        "Crumb separated from acid component on plate",
        "Send ≤45 seconds confirmed",
        "Allergen flags: Dairy, Gelatin, Gluten (TBC), Nuts (TBC) — FOH confirmed per cover",
      ],
      printCard: {
        a5Front:
          "FORGE-DST-007 // VANILLA BEAN PANNA COTTA // v1.0 // LOCKED. Station: PÂTISSIER / COLD DESSERT. THE SET LAW: silk, not rubber. Wobble controlled. Do not boil cream. 6h minimum set. CHAOS OVERRIDE: texture failure = reject batch.",
        a5Back:
          "Cream 2.5L + milk 1L + sugar 350g + 3 pods + 12 gelatin leaves. Bloom gelatin iced water 5–10 min. Heat gently — no boil. Rest 20 min covered. Gelatin in warm cream 60–65°C. Strain. Pour. ≤5°C 6h min, 48h max. Pass ≤45 sec.",
        headChefNotes:
          "Confirm gelatin leaf grade (platinum vs gold) and calibration leaf count. Confirm service format (turned out vs glass). Confirm mould size and portion volume. Confirm garnish spec (berry gel, crumb, citrus oil). Confirm lemon zest inclusion. Confirm gelatin source for vegetarian declaration.",
      },
    },
  });

  console.log("  ✅ DESSERT-007 Vanilla Bean Panna Cotta — spec created");
  console.log("\n─────────────────────────────────────────────");
  console.log("✅ Dessert Engine migration complete.");
  console.log("   1 spec entry created in specs table.");
  process.exit(0);
}

seedDessertPannaCotta().catch((e) => {
  console.error("Panna cotta seed failed:", e);
  process.exit(1);
});
