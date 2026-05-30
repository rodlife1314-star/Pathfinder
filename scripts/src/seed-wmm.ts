/**
 * seed-wmm.ts
 * Seeds Weights · Measures · Method data from FormatOS / Ripley into
 * spec extendedData.wmm for matched FORGE spec IDs.
 * Source: rodz-forge-master-bible-main (synthesizedWmm.ts + dessertEngineData.ts)
 */

import { db, specsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

interface WmmEntry {
  weights: string[];
  measures: string[];
  method: string[];
}

// FormatOS → FORGE spec ID mapping with full WMM data
const WMM_MAP: Record<string, WmmEntry> = {

  // ── PREP ENGINE ─────────────────────────────────────────────────────────────

  "spec_prep_beef_stock": {
    weights: [
      "Roasted Beef/Veal Bones: 5.0kg",
      "White Onions (Rough Cut): 500g",
      "Carrots (Rough Cut): 300g",
      "Celery Stalks (Rough Cut): 200g",
      "Tomato Paste: 150g",
    ],
    measures: [
      "Cold Water baseline: 10L",
      "Black Peppercorns: 10g",
      "Fresh Herbs (Thyme & Rosemary): 1 Bouquet",
      "Bay Leaves: 4 dry",
    ],
    method: [
      "Roast bones at 220°C until deep mahogany (approx 45 min).",
      "Melt fat in pan, caramelise mirepoix (onions/carrots/celery) with tomato paste until sweet and glazed.",
      "Combine roasted bones and glazed mirepoix into large stockpot; deglaze roasting trays with a splash of water and pour in.",
      "Add remaining cold water, peppercorns, herbs, and bay leaves; bring to a lazy hum (92°C) for 4–6 hours, skimming grease continuously.",
      "Pass through a fine chinois lined with cheesecloth into a clean container, then blast-chill over an ice bath.",
    ],
  },

  "spec_prep_p002": {
    weights: [
      "Concentrated Bone Stock (spec_prep_beef_stock): 2L",
      "Unsalted Butter: 50g",
      "Strong Wheat Flour (for Roux): 50g",
      "Fine Sea Salt: 8g",
      "Cracked Black Pepper: 4g",
    ],
    measures: [
      "Caramelised Meat Roasting Juices: 200ml",
      "Full-Bodied Dry Red Wine: 150ml",
    ],
    method: [
      "Melt unsalted butter in a thick-bottomed saucepan over medium heat; whisk in flour incrementally to form a dark blonde roux.",
      "Pour in red wine slowly to deglaze the roux, stirring continuously to prevent lump formation.",
      "Gradually incorporate the pre-warmed bone stock base and meat roasting juices.",
      "Bring to a low simmer and reduce slowly until the viscosity registers clean nappe coverage on the back of a spoon.",
      "Season with sea salt and cracked black pepper, then pass through a fine chinois to guarantee zero particulate drift.",
    ],
  },

  // ── MAINS ENGINE ────────────────────────────────────────────────────────────

  "spec_mains_ribeye": {
    weights: [
      "35-Day Aged Ribeye Steaks: 6 portions (300g each)",
      "Coarse Maldon Sea Salt: 24g",
      "Fresh Crushed Black Pepper: 12g",
    ],
    measures: [
      "Clarified Butter (for pan basting): 80ml",
      "High-smoke Canola Oil: 40ml",
      "Fresh Thyme Sprigs: 6 units",
      "Whole Garlic Cloves (Smashed): 4 cloves",
    ],
    method: [
      "Remove steaks from cooling system exactly 60 minutes prior to service to equalize core temperature to room levels.",
      "Pat steaks completely dry with paper towels; season generously with Maldon salt and black pepper on all exterior faces immediately before cooking.",
      "Heat canola oil in heavy cast-iron pan until white wisps of smoke begin to ascend (approx 210°C).",
      "Lay steaks in pan away from yourself; sear aggressively for 2 minutes, flip, add clarified butter, thyme, and garlic, then baste core continually with hot butter.",
      "Remove steaks once internal temperature probe reads 52°C (for Medium-Rare) and rest on a warm rack for 5–8 minutes prior to carving.",
    ],
  },

  // ── BURGER ENGINE ───────────────────────────────────────────────────────────

  "spec_burger_galyons_beef": {
    weights: [
      "Aged Beef Chuck & Brisket Mince (80/20 ratio): 1.38kg (6 × 230g patties)",
      "Maldon Sea Salt: 18g",
      "Cracked Black Pepper: 9g",
      "Aged Cheddar Slices: 6 slices (150g)",
    ],
    measures: [
      "Artisanal Brioche Buns: 6 units",
      "Unsalted Butter (for bun toast): 50g",
      "Special House Sauce: 90ml",
    ],
    method: [
      "Weigh out beef mince into 230g units, shaping them gently into round, even patties without compacting the grain.",
      "Refrigerate patties for 30 minutes to lock shape stability prior to cooking.",
      "Toast halved brioche buns in melted butter on a moderately hot flat-top until golden brown.",
      "Season patties heavily with salt and pepper, cook on high heat for 3 minutes on side one to develop a deep brown crust.",
      "Flip patties, immediately top with cheddar slices, cover under dome for 2 minutes to melt, then rest 2 minutes before bun build.",
    ],
  },

  "spec_burger_smash": {
    weights: [
      "Coarsely Ground Ribeye & Chuck (75/25 ratio): 1.44kg (12 × 120g balls)",
      "Fine Sea Salt: 15g",
      "Smoked Burger Cheese Slices: 12 slices",
    ],
    measures: [
      "Soft Potato Buns: 6 units",
      "Clarified Butter (for flat-top toast): 45ml",
      "Dill Pickle Coins: 18 slices",
    ],
    method: [
      "Scale ground beef mince into exactly twelve 120g round meatballs; keep ice cold until the moment they touch the heat.",
      "Preheat high-conductivity steel plancha/flat-top to 230°C.",
      "Apply thin coat of clarified butter, place meat balls down, and smash absolutely flat using a heavy press and greaseproof paper.",
      "Cook for 90 seconds until edges are deeply caramelised and crispy. Scrape and flip with sharp spatula.",
      "Layer burger cheese on top of each patty, stack two patties together, place between toasted buns with pickle coins.",
    ],
  },

  // ── PIZZA ENGINE ────────────────────────────────────────────────────────────

  "spec_pizza_margherita": {
    weights: [
      "Tipo 00 Neapolitan Wheat Flour: 1.0kg",
      "Fine Sea Salt (Trapani): 28g",
      "Fresh Mozzarella / Fior di Latte (Drained): 600g",
      "San Marzano Peeled Tomatoes: 500g",
    ],
    measures: [
      "Chilled Filtered Water (65% hydration): 650ml",
      "Fresh Brewer's Yeast: 2.5g",
      "Extra Virgin Olive Oil: 40ml",
      "Fresh Basil Leaves: 1 bunch",
    ],
    method: [
      "Dissolve yeast in chilled water, gradually mix in Tipo 00 flour and sea salt; knead for 15 minutes until smooth and elastic.",
      "Bulk ferment for 2 hours, then divide into six equal 270g dough balls and cold proof for 24 hours at 4°C.",
      "Bring dough back to room temperature 2 hours before stretching; hand-stretch each ball to a 12-inch circular base.",
      "Spread hand-crushed San Marzano tomatoes evenly, dot with drained mozzarella, and lay fresh basil.",
      "Load onto pizza stone heated to 400°C+; bake for 60 to 90 seconds until the crust leopard spots beautifully.",
    ],
  },

  // ── ICE CREAM / DESSERT ENGINE ───────────────────────────────────────────────

  "spec_ice_pistachio": {
    weights: [
      "Raw Bronte Pistachio Paste (100% Nut): 120g",
      "Whole Channel Island Milk: 650g",
      "Double Cream (48% fat): 150g",
      "Granulated Beet Sugar: 140g",
      "Skim Milk Powder: 40g",
      "Dextrose: 50g",
    ],
    measures: [
      "Ice Cream/Gelato Stabilizer (Neutro): 5g",
      "Water (for paste hydration fallback): 20ml",
    ],
    method: [
      "Combine whole milk and double cream in pasteurizer, whisk in sugar, dextrose, milk powder and stabilizer at 40°C.",
      "Heat base paste up to 85°C to pasteurize, keeping constant agitation; cool down instantly over ice to 4°C.",
      "Whisk Bronte pistachio paste thoroughly into the cold milk base until completely emulsified.",
      "Leave gelato mixture to age in cold room for 4 hours to hydrate the stabilizer matrix completely.",
      "Pour into continuous gelato batch freezer; churn until smooth, then extract into frozen pans and blast-freeze.",
    ],
  },

  "spec_ice_strawberry": {
    weights: [
      "Ripe Senga Sengana Strawberries: 800g",
      "Granulated Sugar: 180g",
      "Dextrose: 65g",
      "Dry Glucose Powder (DE40): 40g",
    ],
    measures: [
      "Filtered Deep Water: 120ml",
      "Freshly Squeezed Lemon Juice: 15ml",
      "Sorbet Stabilizer: 4g",
    ],
    method: [
      "Blend fresh strawberries with lemon juice until completely smooth; pass through a fine sieve to strain out all seeds.",
      "Boil water, sugar, dextrose, glucose powder and stabilizer together for 1 minute to form a base syrup.",
      "Cool syrup down completely, then thoroughly blend the strawberry purée into the cooled syrup base.",
      "Incorporate and verify sweetness using refractometer — Brix target must register strictly 28–32°.",
      "Churn mixture in ice cream machine until firm; store in freezer cabinet at -18°C.",
    ],
  },

  "spec_dessert_tiramisu_cls": {
    weights: [
      "Fresh Italian Mascarpone Cheese: 500g",
      "Savoiardi Ladyfingers: 200g",
      "White Caster Sugar: 100g",
    ],
    measures: [
      "Strong Brewed Espresso: 300ml",
      "Dry Marsala Wine (DOC): 50ml",
      "Dark Cocoa Powder (dusting): 20g",
    ],
    method: [
      "Whisk egg yolks and caster sugar over a hot water bath until thick, pale, and double in volume.",
      "Cool mixture slightly, fold gently into room-temperature mascarpone until a smooth cream forms.",
      "Fold in whisked egg whites to aerate the mascarpone cream.",
      "Quick-soak ladyfingers in espresso and Marsala mix — 1 second each, no water-logging.",
      "Layer: cream → sponge → cream. Dust cocoa powder. Set in cold room for minimum 12 hours.",
    ],
  },

  "spec_dessert_stp": {
    weights: [
      "Medjool Dates (Pitted): 500g",
      "Unsalted Butter: 250g",
      "Dark Brown Sugar: 250g",
      "Self-Raising Flour: 500g",
      "Free-Range Eggs: 4 units",
    ],
    measures: [
      "Boiling Water: 500ml",
      "Bicarbonate of Soda: 10g",
      "Vanilla Extract: 20ml",
    ],
    method: [
      "Simmer dates in boiling water with bicarbonate until a smooth paste forms — no skin fragments.",
      "Cream butter and sugar until pale; add eggs one by one, beating continuously.",
      "Fold in flour incrementally, then fold in the date paste.",
      "Divide evenly into individual moulds. Bake at 170°C for 22 minutes.",
      "Turn out when slightly cooled. Store chilled in vac-packs. Reheat to 75°C core before service.",
    ],
  },

  "spec_dessert_lemon_posset": {
    weights: [
      "Double Cream: 1.00kg",
      "White Caster Sugar: 300g",
    ],
    measures: [
      "Freshly Squeezed Lemon Juice (Strained): 150ml",
      "Finely Grated Lemon Zest: 2 lemons",
    ],
    method: [
      "Combine double cream and sugar in a heavy saucepan; bring to a full boil and hold for exactly 3 minutes.",
      "Remove from heat, add lemon juice and zest, stir thoroughly.",
      "Pass through a fine sieve twice to remove all zest particulate.",
      "Pour immediately into ramekins or glass jars; allow to cool to room temperature.",
      "Refrigerate for minimum 6 hours until firmly set. Serve direct from fridge.",
    ],
  },

  "spec_dessert_choc_mousse": {
    weights: [
      "70% Dark Chocolate: 500g",
      "Double Cream (semi-whipped): 750ml",
      "Egg Yolks (Organic): 6 units",
      "White Caster Sugar: 100g",
    ],
    measures: [
      "Raspberry Acid Gel: 200ml",
      "Cocoa Nib Crunch: 100g",
    ],
    method: [
      "Melt chocolate to 45°C — no higher.",
      "Make Pâte à Bombe: whisk yolks with hot sugar syrup until thick, pale ribbon stage.",
      "Fold melted chocolate into Pâte à Bombe, working quickly to avoid seizing.",
      "Fold in semi-whipped cream in three stages — maintain aeration, do not over-fold.",
      "Set in piping bags for 4 hours minimum at 4°C before service. Quenelle at pass.",
    ],
  },

  "spec_dessert_crumble": {
    weights: [
      "Braeburn Apples (Peeled & Cored): 2.00kg",
      "Pre-baked Crumble Mix: 1.00kg",
      "Sultanas: 200g",
    ],
    measures: [
      "Ground Cinnamon: 5g",
      "White Caster Sugar: 100g",
      "Unsalted Butter: 50g",
    ],
    method: [
      "Sauté apples in butter with sugar and cinnamon to 'tender-lock' stage — soft but holding shape, not mush.",
      "Add sultanas and fold through. Remove from heat and cool completely.",
      "Fill individual service pots to three-quarter depth with cooled fruit mix.",
      "Refrigerate fruit pots. Keep crumble mix in separate airtight container.",
      "At service: reheat fruit pot to 80°C core, then top generously with pre-baked crumble at the pass.",
    ],
  },

  "spec_dessert_torta": {
    weights: [
      "Dark Chocolate (70%): 400g",
      "Unsalted Butter: 350g",
      "Ground Almonds: 400g",
      "White Caster Sugar: 300g",
      "Free-Range Eggs: 8 units",
    ],
    measures: [
      "Unsweetened Cocoa Powder: 50g",
      "Fine Sea Salt: 2g",
    ],
    method: [
      "Melt chocolate and butter together gently over a bain-marie until smooth — do not overheat.",
      "Whisk egg yolks with half the sugar until pale and thick ribbon stage; fold in chocolate mixture.",
      "Sift in ground almonds and cocoa powder; fold to combine.",
      "Whisk egg whites with remaining sugar to soft peak. Fold into batter in three stages.",
      "Bake in lined cake rings at 160°C for 45 minutes. Cool completely before portioning — never slice warm.",
    ],
  },

  // ── SIDES ENGINE ─────────────────────────────────────────────────────────────

  "spec_sides_triple_chips": {
    weights: [
      "Maris Piper Potatoes (Peeled): 1.5kg",
      "Finely Grated Parmigiano-Reggiano (24 months): 75g",
      "Flaky Maldon Sea Salt: 15g",
    ],
    measures: [
      "High-grade White Truffle Oil (Urbani): 25ml",
      "Beef Dripping / Oil (for frying): 2.5L",
      "Chopped Fresh Flat-leaf Parsley: 1 bunch",
    ],
    method: [
      "Peel potatoes and cut into uniform 10mm batons; rinse in cold running water for 10 minutes to wash away starch.",
      "Blanch batons in simmering salted water for 8 minutes until slightly tender but holding shape; drain and steam dry.",
      "Freeze-dry batons on trays for 1 hour to remove surface and internal moisture.",
      "First fry in beef dripping at 130°C for 6 minutes until soft and pale; drain and cool completely.",
      "Flash fry at 180°C for 3 minutes until crisp and glass-hard; toss instantly with Parmigiano, truffle oil, and salt.",
    ],
  },

  // ── STARTERS ENGINE ─────────────────────────────────────────────────────────

  "spec_starter_calamari": {
    weights: [
      "Fresh Loligo Squid (Patagonian): 900g",
      "Ultra-fine Cornflour (Dusting): 180g",
      "Coarse Flaky Sea Salt: 15g",
      "Whole Sichuan Peppercorns: 8g",
      "Finely Sliced Red Birds Eye Chilli: 10g",
    ],
    measures: [
      "Neutral Cottonseed Oil (for high heat): 1.5L",
      "Fresh Spring Onion Julienne: 1 bunch",
    ],
    method: [
      "Clean squid tubes, score the interior surfaces in a diamond pattern, then portion into 4cm squares.",
      "Toast Sichuan peppercorns in a dry pan until aromatic; grind finely in pestle and mortar with sea salt.",
      "Toss scored squid pieces in cornflour, shaking off any excess — maintain an ultra-thin coat.",
      "Deep fry squid in searing hot oil (190°C) for exactly 45–60 seconds until curled and crispy.",
      "Drain on paper towels, toss immediately with salt/pepper mix, birds eye chilli, and spring onion.",
    ],
  },

  "spec_starter_duck_parfait": {
    weights: [
      "Premium Cleaned Chicken Livers: 500g",
      "Unsalted Butter (Melted / Separated): 400g",
      "Shallots (Finely Diced): 120g",
      "Nitrite Curing Salt (Prague Powder #1): 2.5g",
    ],
    measures: [
      "Aged Brandy / Cognac: 50ml",
      "Ruby Port Wine (reduced): 50ml",
      "Whole Organic Eggs: 3 units",
    ],
    method: [
      "Sauté diced shallots in 30g butter until completely translucent; deglaze with brandy and port and reduce by half.",
      "Blend chicken livers, reduction, nitrite salt, eggs, and remaining warm butter in high-speed blender until silky smooth.",
      "Pass the mixture through a super-fine chinois to eliminate any vascular elements.",
      "Pour into terrine moulds, bake in a water bath at 120°C until core temperature reads exactly 68°C.",
      "Chill instantly, pour a thin layer of remaining melted butter over the top to seal, and cure in cold room for 24h.",
    ],
  },

  "spec_starter_prawn_cocktail": {
    weights: [
      "Fresh Peeled Coldwater Atlantic Prawns: 450g",
      "Crisp Baby Gem Lettuces (Shredded): 3 heads",
      "Ripe Avocado (Uniformly Diced): 2 units",
    ],
    measures: [
      "Classic Marie Rose Sauce (Mayo/Ketchup blend): 150ml",
      "Fresh Lemon Juice: 10ml",
      "Sweet Smoked Hungarian Paprika (Dust): 2g",
    ],
    method: [
      "Dry coldwater prawns thoroughly on paper towels; toss in lemon juice.",
      "Divide shredded baby gem lettuce and diced avocado evenly among six crystal serving glasses.",
      "Arrange prawns neatly on top of the lettuce beds.",
      "Drizzle Marie Rose sauce in a perfect central pool, leaving outer prawns pristine.",
      "Finish with a subtle dusting of sweet smoked paprika and a lemon wedge on the glass rim.",
    ],
  },
};

async function run() {
  console.log("🔧 FormatOS WMM seed starting...");

  let updated = 0;
  let skipped = 0;
  let notFound = 0;

  for (const [specId, wmm] of Object.entries(WMM_MAP)) {
    const [spec] = await db
      .select()
      .from(specsTable)
      .where(eq(specsTable.id, specId));

    if (!spec) {
      console.warn(`  ⚠  ${specId} — not found in DB, skipping`);
      notFound++;
      continue;
    }

    const current = (spec.extendedData ?? {}) as Record<string, unknown>;

    // Skip if wmm already seeded and matches
    if (current.wmm) {
      console.log(`  ·  ${specId} — wmm already present, overwriting with FormatOS data`);
    }

    const updatedExt = { ...current, wmm };

    await db
      .update(specsTable)
      .set({ extendedData: updatedExt as typeof spec.extendedData })
      .where(eq(specsTable.id, specId));

    console.log(`  ✓  ${specId} — ${spec.dishName} — wmm seeded (${wmm.weights.length}w · ${wmm.measures.length}m · ${wmm.method.length} steps)`);
    updated++;
  }

  console.log(`\n✅ Done — ${updated} seeded, ${skipped} skipped, ${notFound} not found`);
  process.exit(0);
}

run().catch(err => {
  console.error("❌ Seed failed:", err);
  process.exit(1);
});
