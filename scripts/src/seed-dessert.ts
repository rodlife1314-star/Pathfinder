import { db, enginesTable, specsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

async function seedDessertEngine() {
  console.log("🍦 Seeding Dessert Engine...");

  await db
    .update(enginesTable)
    .set({
      status: "active",
      stationOwner: "Chef Laurent",
      activeItemCount: 3,
      prepCount: 8,
    })
    .where(eq(enginesTable.id, "eng_dessert"));

  console.log("✅ Dessert Engine set to active");

  const existingDessertSpecs = await db
    .select()
    .from(specsTable)
    .where(eq(specsTable.engineId, "eng_dessert"));

  if (existingDessertSpecs.length > 0) {
    console.log("  Removing existing dessert specs for clean reseed...");
    for (const s of existingDessertSpecs) {
      await db.delete(specsTable).where(eq(specsTable.id, s.id));
    }
  }

  const dessertSpecs = [
    {
      id: "spec_ice_vanilla",
      engineId: "eng_dessert",
      engineSlug: "dessert",
      dishName: "Vanilla Bean Ice Cream",
      description:
        "Madagascar vanilla double-cream base. Hand-churned. Pale ivory, forward vanilla profile, clean sweet finish. No artificial flavouring. The benchmark by which all other ice creams are judged.",
      ingredients: [
        { name: "Whole milk", quantity: "600", unit: "ml" },
        { name: "Double cream", quantity: "300", unit: "ml" },
        { name: "Free-range egg yolks", quantity: "6", unit: "large" },
        { name: "Caster sugar", quantity: "150", unit: "g" },
        { name: "Madagascar vanilla pods", quantity: "2", unit: "pods" },
        { name: "Vanilla paste", quantity: "5", unit: "ml" },
        { name: "Fleur de sel", quantity: "1", unit: "pinch" },
      ],
      steps: [
        "Split vanilla pods lengthways, scrape seeds. Combine seeds, pods, milk, and cream in heavy saucepan. Bring to 80°C — do not boil. Remove from heat. Steep 20 minutes.",
        "Whisk egg yolks and sugar until pale and ribbon-stage — approximately 4 minutes at medium speed.",
        "Remove vanilla pods from cream mixture. Re-warm to 70°C. Slowly temper cream into yolk mixture — ladle by ladle, whisking constantly.",
        "Return mixture to saucepan. Cook over medium-low heat, stirring continuously with a silicone spatula, until custard coats the back of the spoon and reads 82°C on probe thermometer. Do not exceed 85°C.",
        "Strain through fine-mesh sieve into clean bowl. Add vanilla paste and fleur de sel. Chill over ice bath to below 10°C. Cover and refrigerate minimum 4 hours — overnight preferred.",
        "Churn in ice cream machine until soft-set — approximately 25 minutes. Target 6–8% overrun. Transfer to pre-chilled container.",
        "Press parchment against surface. Seal and blast-freeze at −18°C for minimum 2 hours. Pull 5 minutes before service. Hold at −14°C.",
      ],
      allergens: ["Dairy", "Egg"],
      portionWeight: "75g",
      cookTimeMinutes: 30,
      holdingTempC: -14,
      maxHoldingMinutes: 2880,
      printSize: "A4",
      version: "1.0",
      approvedBy: "Head Chef Cole",
      extendedData: {
        controlLaw:
          "Churn to 6–8% overrun maximum. Freeze at −14°C. No flavour drift from Madagascar vanilla profile permitted. Any batch reading below 6% overrun is a reject. Any batch reaching −12°C at service is a reject.",
        stationCommand: "GENERAL",
        systemLock: "FORGE-ICE-001 // REV 1.0 // LOCKED",
        thermalTarget: "Hold −14°C ±1°C. Service pull at −12°C. Plate within 90 seconds.",
        yieldOutput: "1.2L per batch / 16 portions at 75g",
        binaryPassSignals: [
          "Smooth, drag-free scoop — no tearing or ice resistance",
          "Visible vanilla speckling distributed throughout portion",
          "No ice crystal sheen or frost on cut surface",
          "Clean sweet cream aroma — vanilla forward, no eggy note",
          "Portion holds shape 45 seconds at pass temp without collapse",
        ],
        criticalFailureLaw:
          "Crystalline texture visible on cut surface. Off-eggy aroma on scoop. Soft-serve consistency at −14°C. Pale white colour without vanilla speckling. Any artificial vanilla detected. ONE failure = discard entire batch — no partial recovery.",
        jemmaMapping: [
          {
            code: "J-VAN-01",
            error: "Overrun below 6% — dense, heavy texture",
            recovery: "Re-churn max 3 minutes with 10ml additional cream. Re-check. If still below 6%: discard.",
          },
          {
            code: "J-VAN-02",
            error: "Ice crystal formation on surface or interior",
            recovery: "Discard. No recovery. Check blast freezer calibration before next batch.",
          },
          {
            code: "J-VAN-03",
            error: "Weak vanilla signal — aroma and flavour insufficient",
            recovery: "Add 0.5ml vanilla paste per litre, fold gently, re-churn 2 minutes maximum. If still weak: discard.",
          },
          {
            code: "J-VAN-04",
            error: "Custard split during cooking — grainy texture",
            recovery: "Discard immediately. Start new batch. Do not attempt to rescue split custard.",
          },
        ],
        recoveryMove:
          "Overrun failure: re-churn max 3 minutes only. Crystal formation: discard, no exceptions. Split custard: discard, clean all equipment before restart. Weak flavour: fold paste and re-check — one attempt only.",
        preServiceChecks: [
          "Confirm batch holding at −14°C ±1°C on calibrated thermometer",
          "Pull portion 5 minutes before first ticket — confirm scoop temp at −12°C",
          "Check vanilla speckling visible throughout — reject if absent",
          "Confirm no ice crust has formed on batch surface",
          "Verify scoop weight 75g ±5g using portion scale",
          "Check plate temperature below 5°C before portioning",
        ],
        atPassChecks: [
          "Scoop shape holds — no slump or collapse at 30 seconds",
          "Colour: pale ivory, NOT white — vanilla present",
          "Vanilla speckling visible in portion — minimum 5 visible seeds per scoop",
          "No melt ring forming within 45 seconds of plating",
          "Clean sweet aroma detectable at arm's length from plate",
        ],
      },
    },
    {
      id: "spec_ice_dark_choc",
      engineId: "eng_dessert",
      engineSlug: "dessert",
      dishName: "Dark Chocolate Ice Cream 70%",
      description:
        "Valrhona Guanaja 70% base. Intense, bitter-forward chocolate profile. Deep mahogany colour. Slow-melt density. Non-negotiable: this is a chocolate product, not a sweet product. The chocolate leads — everything else follows.",
      ingredients: [
        { name: "Whole milk", quantity: "500", unit: "ml" },
        { name: "Double cream", quantity: "250", unit: "ml" },
        { name: "Valrhona Guanaja 70% chocolate", quantity: "200", unit: "g" },
        { name: "Free-range egg yolks", quantity: "5", unit: "large" },
        { name: "Caster sugar", quantity: "120", unit: "g" },
        { name: "Quality cocoa powder", quantity: "30", unit: "g" },
        { name: "Espresso (concentrated)", quantity: "20", unit: "ml" },
        { name: "Fleur de sel", quantity: "2", unit: "pinch" },
      ],
      steps: [
        "Finely chop chocolate. Set aside in heatproof bowl. Whisk cocoa powder into 50ml of the milk to form a smooth paste — no lumps permitted.",
        "Combine remaining milk, cream, and cocoa paste in heavy saucepan. Bring to 75°C. Whisk egg yolks and sugar until pale ribbon stage.",
        "Temper warm cream into yolks — ladle by ladle. Return to heat. Cook to 82°C, stirring continuously. Strain immediately through fine-mesh sieve.",
        "Pour hot custard over chopped chocolate in three additions. Stir from centre outward after each addition until fully emulsified. Add espresso and salt.",
        "Blend with stick blender 30 seconds for final emulsification. Check colour — deep mahogany, not brown.",
        "Cool over ice bath to below 8°C. Refrigerate minimum 6 hours. Overnight preferred for full flavour development.",
        "Churn to soft-set — approximately 20 minutes. Target dense, slow-churn — this is NOT a light ice cream. Transfer to pre-chilled container, press parchment, seal.",
        "Blast-freeze at −18°C minimum 2 hours. Pull to −14°C service hold. Serve within 90 seconds of portioning.",
      ],
      allergens: ["Dairy", "Egg", "Soya (check Valrhona batch)"],
      portionWeight: "70g",
      cookTimeMinutes: 25,
      holdingTempC: -14,
      maxHoldingMinutes: 2880,
      printSize: "A4",
      version: "1.0",
      approvedBy: "Head Chef Cole",
      extendedData: {
        controlLaw:
          "Valrhona Guanaja 70% only — no substitution permitted. No exceptions. Intensity must register as bitter chocolate on palate within 3 seconds of consumption. Pale colour = reject. Any other chocolate brand detected = immediate discard and incident log.",
        stationCommand: "GENERAL",
        systemLock: "FORGE-ICE-002 // REV 1.0 // LOCKED",
        thermalTarget: "Hold −14°C. Dense texture must resist scoop pull. Slow melt — minimum 90 seconds before collapse.",
        yieldOutput: "1.0L per batch / 14 portions at 70g",
        binaryPassSignals: [
          "Deep mahogany — holds visual depth on scoop and plate",
          "Bitter chocolate registers within 3 seconds on first bite",
          "Sweetness does NOT dominate — chocolate leads throughout",
          "Dense, slow-melt texture — no immediate collapse",
          "Clean cocoa finish — no artificial, waxy, or off note on aftertaste",
        ],
        criticalFailureLaw:
          "Pale brown colour — chocolate insufficient. Sweetness registers before chocolate. Off-texture — any graininess or separation. Substituted or blended chocolate detected. Artificial flavouring present. ANY ONE of these = discard entire batch and raise incident report.",
        jemmaMapping: [
          {
            code: "J-CHO-01",
            error: "Pale colour — chocolate concentration insufficient",
            recovery: "Discard. Cannot correct colour post-churn. Check cocoa paste preparation on next batch.",
          },
          {
            code: "J-CHO-02",
            error: "Sweet dominance — not enough bitter chocolate signal",
            recovery: "Discard. Sugar ratio was incorrect. Review recipe before next batch.",
          },
          {
            code: "J-CHO-03",
            error: "Grainy texture — chocolate seized during emulsification",
            recovery: "Discard. Check chocolate temper temperature and pouring sequence on next batch.",
          },
          {
            code: "J-CHO-04",
            error: "Waxy mouthfeel — incorrect chocolate brand used",
            recovery: "Discard entire batch. Full audit of chocolate stock. Incident log required.",
          },
        ],
        recoveryMove:
          "No recovery for colour failures. No recovery for chocolate substitution. Emulsification graininess: discard and review technique. All chocolate failures require full batch discard — partial correction not permitted.",
        preServiceChecks: [
          "Confirm batch at −14°C on probe thermometer",
          "Scoop resistance check — pull should require firm pressure (dense texture confirmed)",
          "Colour verification: deep mahogany on cut surface",
          "Aroma check: strong cocoa and chocolate — detectable from 30cm",
          "Portion weight 70g ±5g confirmed on scale",
        ],
        atPassChecks: [
          "Colour on plate — deep mahogany, no pale patches",
          "Scoop holds structural integrity for 60 seconds minimum",
          "Bitter chocolate registers on first palate contact",
          "No melt ring visible within 45 seconds of plating",
          "Allergen confirmation: dairy, egg, soya (Valrhona) — flag to FOH",
        ],
      },
    },
    {
      id: "spec_ice_pistachio",
      engineId: "eng_dessert",
      engineSlug: "dessert",
      dishName: "Sicilian Pistachio Gelato",
      description:
        "Bronte DOP pistachio paste base. 25% lower overrun than standard ice cream — this is gelato, not ice cream. Dense, slow-melt. Natural green — no colouring permitted. The pistachio must be tasted before the sweetness and after the sweetness. It owns the entire experience.",
      ingredients: [
        { name: "Whole milk", quantity: "700", unit: "ml" },
        { name: "Double cream", quantity: "100", unit: "ml" },
        { name: "Bronte DOP pistachio paste", quantity: "180", unit: "g" },
        { name: "Free-range egg yolks", quantity: "4", unit: "large" },
        { name: "Caster sugar", quantity: "140", unit: "g" },
        { name: "Dextrose powder", quantity: "20", unit: "g" },
        { name: "Skimmed milk powder", quantity: "30", unit: "g" },
        { name: "Fleur de sel", quantity: "1", unit: "pinch" },
      ],
      steps: [
        "Warm milk to 45°C. Whisk in skimmed milk powder and dextrose until fully dissolved. Combine with cream.",
        "Whisk egg yolks and caster sugar to pale ribbon stage. Temper warm milk mixture into yolks. Return to heat.",
        "Cook base to 82°C, stirring continuously. Strain through fine-mesh sieve immediately.",
        "Add pistachio paste to hot custard — whisk vigorously until fully incorporated. The colour should be naturally pale green. If it looks grey: paste quality issue.",
        "Add fleur de sel. Cool over ice bath to below 8°C. Refrigerate 4–6 hours minimum.",
        "Churn at lower speed setting than ice cream — gelato requires slower churn for lower overrun. Target 4–5% overrun. 20–25 minutes. Transfer to chilled container.",
        "Pack tightly — gelato has lower overrun so pack density is higher. Press parchment, seal. Hold at −11°C (warmer than ice cream — gelato serves at a softer temperature).",
      ],
      allergens: ["Dairy", "Egg", "Tree Nuts (Pistachio)"],
      portionWeight: "80g",
      cookTimeMinutes: 25,
      holdingTempC: -11,
      maxHoldingMinutes: 2160,
      printSize: "A4",
      version: "1.0",
      approvedBy: "Head Chef Cole",
      extendedData: {
        controlLaw:
          "Bronte DOP pistachio paste only — no substitution, no blending. 4–5% overrun maximum — exceeding this makes it ice cream, not gelato. Hold at −11°C, NOT −14°C. Natural green colour only — any artificial colouring = immediate discard and supplier audit.",
        stationCommand: "GENERAL",
        systemLock: "FORGE-ICE-003 // REV 1.0 // LOCKED",
        thermalTarget: "Hold −11°C ±1°C. Gelato serves warmer than ice cream — pull 3 minutes before service.",
        yieldOutput: "1.1L per batch / 13 portions at 80g",
        binaryPassSignals: [
          "Natural pale-green colour — no grey or brown tones",
          "Pistachio flavour registers immediately on first contact",
          "Dense, smooth texture — no air pockets or lightness",
          "Slow melt — maintains shape 60 seconds at −11°C service temp",
          "Bronte paste aroma detectable — nutty, slightly sweet, unmistakably pistachio",
        ],
        criticalFailureLaw:
          "Grey or brown colour — paste quality compromised or artificial. Light, airy texture — overrun too high (ice cream, not gelato). Neutral nut flavour — not Bronte paste. Any artificial colouring or flavouring. ANY ONE = discard and supplier incident log.",
        jemmaMapping: [
          {
            code: "J-PST-01",
            error: "Grey colour — paste oxidised or low-quality batch",
            recovery: "Discard. Raise supplier quality issue. Check paste storage — must be sealed, refrigerated.",
          },
          {
            code: "J-PST-02",
            error: "Overrun too high — light texture (ice cream consistency)",
            recovery: "Cannot correct post-churn. Discard. Review churn speed and time for next batch.",
          },
          {
            code: "J-PST-03",
            error: "Weak pistachio flavour — paste ratio insufficient",
            recovery: "Discard. Increase paste to 200g per batch on next attempt. Confirm paste quality before use.",
          },
        ],
        recoveryMove:
          "Colour failures: discard and raise supplier issue. Overrun failures: discard and review churn parameters. Flavour weakness: increase paste ratio on next batch — never adjust mid-batch.",
        preServiceChecks: [
          "Confirm batch at −11°C ±1°C — gelato runs warmer than ice cream",
          "Pull 3 minutes before service — confirm scoop temp at −9°C",
          "Colour check: natural pale green, no grey or brown",
          "Density check: scoop should require firm pull — dense pack",
          "Pistachio aroma detectable from batch on opening",
          "Confirm Bronte DOP certification visible on paste tin",
        ],
        atPassChecks: [
          "Colour: pale natural green on plate — flag if grey or off",
          "Dense pack visible — no air holes on cut face",
          "Pistachio registers within 2 seconds on first bite",
          "Shape holds 60 seconds — gelato holds longer than ice cream",
          "Allergen flag: Tree Nuts (Pistachio), Dairy, Egg — confirm with FOH",
        ],
      },
    },
    {
      id: "spec_ice_strawberry",
      engineId: "eng_dessert",
      engineSlug: "dessert",
      dishName: "Strawberry Sorbet",
      description:
        "Dairy-free. Single-ingredient fruit purity. British strawberries in season, Mara des Bois when available. Brix 28–32 at draw. Natural fruit red only — no colouring, no essence, no shortcuts. Clean acid finish. The simplest and the hardest thing on the menu.",
      ingredients: [
        { name: "Fresh strawberries (hulled)", quantity: "800", unit: "g" },
        { name: "Caster sugar", quantity: "200", unit: "g" },
        { name: "Water", quantity: "100", unit: "ml" },
        { name: "Fresh lemon juice", quantity: "30", unit: "ml" },
        { name: "Liquid glucose", quantity: "40", unit: "g" },
      ],
      steps: [
        "Combine sugar and water in saucepan. Bring to boil, dissolve fully. Add glucose. Cool to room temperature. Refrigerate.",
        "Hull strawberries. Blend on high speed until fully smooth — 90 seconds minimum. Pass through fine-mesh sieve — discard seeds and fibrous matter.",
        "Combine strawberry purée with cold sugar syrup. Add lemon juice. Blitz briefly to combine.",
        "Check Brix with refractometer — target 28–32°Bx. If below 28: add syrup. If above 32: add purée. Do not add water.",
        "Refrigerate mixture minimum 2 hours. Churn in ice cream machine 20–25 minutes until set but slightly soft.",
        "Transfer to chilled container. Press parchment. Seal. Freeze at −14°C minimum 2 hours before service.",
      ],
      allergens: [],
      portionWeight: "80g",
      cookTimeMinutes: 20,
      holdingTempC: -14,
      maxHoldingMinutes: 2880,
      printSize: "A4",
      version: "1.0",
      approvedBy: "Head Chef Cole",
      extendedData: {
        controlLaw:
          "Dairy-free execution — this product must remain free from all dairy cross-contamination. Brix 28–32 at draw — no deviation. Natural fruit red only — no artificial colour. Brix deviation ±2 from target = adjust and re-churn. No recovery if artificial colour detected — discard and incident log.",
        stationCommand: "GENERAL",
        systemLock: "FORGE-ICE-004 // REV 1.0 // LOCKED",
        thermalTarget: "Hold −14°C. Sorbet scoops cleaner from cold — no warm pull needed.",
        yieldOutput: "1.0L per batch / 12 portions at 80g",
        binaryPassSignals: [
          "Natural deep red/pink colour — vibrant, not faded or artificial",
          "Strawberry flavour registers immediately — clean, fresh, no cooked note",
          "Clean acid finish from lemon — balances sweetness",
          "No dairy flavour or texture present — clean sorbet mouthfeel",
          "Brix confirmed 28–32 before service — refractometer check logged",
        ],
        criticalFailureLaw:
          "Artificial colour detected. Dairy contamination — any milky note in flavour or texture. Brix outside 26–34 range. Dull, faded colour — fruit quality compromised. Any of these = discard batch and raise sourcing or equipment alert.",
        jemmaMapping: [
          {
            code: "J-SBT-01",
            error: "Brix below 26 — sorbet too watery, will not set correctly",
            recovery: "Warm batch slightly, add sugar syrup incrementally, re-check Brix, re-churn.",
          },
          {
            code: "J-SBT-02",
            error: "Brix above 34 — too sweet, poor texture",
            recovery: "Add strawberry purée incrementally, re-check Brix, re-churn.",
          },
          {
            code: "J-SBT-03",
            error: "Faded colour — fruit quality poor or old stock used",
            recovery: "Discard. Source fresh fruit. Do not attempt to colour-correct.",
          },
          {
            code: "J-SBT-04",
            error: "Dairy flavour detected — cross-contamination",
            recovery: "Discard immediately. Full equipment audit and sanitise. Incident log required.",
          },
        ],
        recoveryMove:
          "Brix correction: adjust with syrup or purée only — never water. Colour failure: discard, source better fruit. Dairy contamination: full discard, equipment audit, and incident log — no recovery permitted.",
        preServiceChecks: [
          "Confirm dairy-free batch — dedicated equipment only, no shared scoops",
          "Confirm batch at −14°C",
          "Brix re-check with refractometer — log reading before service",
          "Colour: vibrant deep red/pink on surface — no fading",
          "Strawberry aroma strong on opening batch container",
          "Confirm allergen-free status with FOH for any guest dietary requirements",
        ],
        atPassChecks: [
          "Clean, vibrant colour on plate — natural red/pink only",
          "No dairy texture or flavour — confirm clean sorbet mouthfeel",
          "Strawberry registers immediately — fresh and clean",
          "Holds shape on plate — no immediate collapse",
          "Allergen status: no known allergens — confirm with FOH",
        ],
      },
    },
    {
      id: "spec_ice_tiramisu",
      engineId: "eng_dessert",
      engineSlug: "dessert",
      dishName: "Tiramisu Ice Cream",
      description:
        "Coffee and mascarpone ice cream with Savoiardi biscuit pieces folded at finish. The coffee must register mid-palate, not front. The biscuit gives texture, not sweetness. The mascarpone enriches — it does not dominate. Ratio law: 1:4 biscuit to base by weight. This is a sophisticated product. It must taste like tiramisu, not coffee ice cream.",
      ingredients: [
        { name: "Whole milk", quantity: "400", unit: "ml" },
        { name: "Double cream", quantity: "200", unit: "ml" },
        { name: "Mascarpone", quantity: "200", unit: "g" },
        { name: "Free-range egg yolks", quantity: "5", unit: "large" },
        { name: "Caster sugar", quantity: "130", unit: "g" },
        { name: "Espresso (double, chilled)", quantity: "60", unit: "ml" },
        { name: "Marsala wine", quantity: "20", unit: "ml" },
        { name: "Savoiardi biscuits", quantity: "80", unit: "g" },
        { name: "Cocoa powder (for finish)", quantity: "10", unit: "g" },
      ],
      steps: [
        "Whisk egg yolks and sugar until pale and thick. Bring milk and cream to 70°C. Temper into yolks. Return to heat — cook to 82°C, stirring continuously.",
        "Strain through fine-mesh sieve into bowl. Add espresso and Marsala. Whisk briefly to combine.",
        "While hot, whisk in mascarpone until fully smooth. No lumps. Blend with stick blender 20 seconds.",
        "Chill over ice bath to below 8°C. Refrigerate minimum 6 hours — overnight preferred for coffee to penetrate base.",
        "Rough-break Savoiardi biscuits into 1–2cm pieces. Keep dry — do not pre-soak. Set aside.",
        "Churn base in ice cream machine 20–25 minutes to soft-set stage. Do NOT churn to firm — biscuit will be added post-churn.",
        "Fold Savoiardi pieces through churned base by hand — ratio 1:4 (biscuit:base by weight). Fold gently — 8 folds maximum. You want biscuit pieces, not mush.",
        "Transfer to pre-chilled container. Dust surface with cocoa powder. Press parchment, seal. Freeze at −14°C minimum 3 hours.",
      ],
      allergens: ["Dairy", "Egg", "Gluten", "Alcohol (Marsala)"],
      portionWeight: "90g",
      cookTimeMinutes: 30,
      holdingTempC: -14,
      maxHoldingMinutes: 2160,
      printSize: "A4",
      version: "1.0",
      approvedBy: "Head Chef Cole",
      extendedData: {
        controlLaw:
          "Savoiardi biscuit ratio 1:4 (biscuit:base) by weight — non-negotiable. Mascarpone fold executed last — never churn with base. Coffee must register mid-palate, NOT front of mouth. Alcohol note present but NOT dominant. Biscuit pieces must be identifiable — not dissolved.",
        stationCommand: "GENERAL",
        systemLock: "FORGE-ICE-005 // REV 1.0 // LOCKED",
        thermalTarget: "Hold −14°C. Pull 5 minutes before service. Tiramisu serves at −12°C for biscuit piece texture.",
        yieldOutput: "1.2L per batch / 13 portions at 90g",
        binaryPassSignals: [
          "Coffee registers mid-palate — not first, not absent",
          "Biscuit pieces identifiable by texture in each portion",
          "Mascarpone richness present — smooth, not heavy",
          "Alcohol note (Marsala) present but not dominant",
          "Cocoa finish on aftertaste — clean and dry",
        ],
        criticalFailureLaw:
          "Coffee dominates front-of-mouth — recipe ratio error. No biscuit texture identifiable — over-folded or biscuit dissolved. Mascarpone not incorporated — lumpy texture. Biscuit ratio incorrect — too much (sweet and heavy) or too little (just coffee ice cream). ANY = discard batch.",
        jemmaMapping: [
          {
            code: "J-TIR-01",
            error: "Coffee dominates front palate — espresso ratio too high",
            recovery: "Discard. Reduce espresso by 10ml on next batch. Confirm mid-palate target.",
          },
          {
            code: "J-TIR-02",
            error: "No biscuit texture — pieces dissolved or over-folded",
            recovery: "Discard. Add biscuit at end of churn. Max 8 folds — do not stir.",
          },
          {
            code: "J-TIR-03",
            error: "Mascarpone lumps — not fully incorporated",
            recovery: "If detected before churn: re-blend hot. If post-churn: discard.",
          },
          {
            code: "J-TIR-04",
            error: "Alcohol dominant — Marsala overpowering",
            recovery: "Discard. Reduce Marsala to 15ml on next batch.",
          },
        ],
        recoveryMove:
          "Coffee dominance: discard, reduce espresso next batch. Biscuit dissolved: discard, add biscuit post-churn with max 8 folds. Mascarpone lumps: re-blend if pre-churn only. Alcohol dominance: discard, reduce Marsala. No in-service recovery for any of these failures.",
        preServiceChecks: [
          "Confirm batch at −14°C on probe thermometer",
          "Pull 5 minutes before service — target service at −12°C",
          "Biscuit piece check: scoop a test portion — pieces must be visible and identifiable",
          "Coffee aroma detectable but not overwhelming when batch is opened",
          "Confirm allergen list: Dairy, Egg, Gluten, Alcohol (Marsala) — inform FOH",
          "Cocoa dusting visible on batch surface",
        ],
        atPassChecks: [
          "Biscuit texture identifiable in each portion — must be felt on first bite",
          "Coffee registers mid-palate on tasting — not immediate",
          "Mascarpone smoothness present — no graininess",
          "Portion weight 90g ±5g confirmed",
          "Allergen flag: Dairy, Egg, Gluten, Alcohol — confirmed with FOH before service",
        ],
      },
    },
  ];

  for (const spec of dessertSpecs) {
    await db.insert(specsTable).values(spec);
    console.log(`  ✅ Seeded: ${spec.dishName}`);
  }

  console.log("🎉 Dessert Engine seed complete — 5 specs loaded");
  process.exit(0);
}

seedDessertEngine().catch((err) => {
  console.error("❌ Seed failed:", err);
  process.exit(1);
});
