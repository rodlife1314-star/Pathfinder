/**
 * GEMINI BIBLE SYNTHESIS SEED
 * Maps Gemini Bible recipe intelligence into FORGE engine spec structure.
 *
 * Source: Gemini_Bible-main — proprietary kitchen recipe bible
 * Target engines: starters, fish, mains, sides
 * Engines skipped: burger, pizza, dessert, ice_cream, sunday_roast (already seeded)
 *
 * Zero Drift notes → controlLaw + binaryPassSignals
 * Plating notes → serviceStandard
 * Classical references → description
 * Difficulty → stationCommand
 *
 * Version: 0.5 (Gemini Bible base layer — doctrine augmentation required)
 * ApprovedBy: Gemini Bible Synthesis
 */

import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { eq } from "drizzle-orm";
import { specsTable } from "@workspace/db";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool);

// ─── Helpers ──────────────────────────────────────────────────────────────────

function parseMinutes(time: string): number {
  const hrMatch = time.match(/(\d+)\s*hr/i);
  const minMatch = time.match(/(\d+)\s*min/i);
  const hrs = hrMatch ? parseInt(hrMatch[1]) * 60 : 0;
  const mins = minMatch ? parseInt(minMatch[1]) : 0;
  return hrs + mins || 10;
}

function parseIngredient(item: string, qty: string, prep: string) {
  const name = prep ? `${item} (${prep})` : item;
  const numMatch = qty.match(/^([\d.\/]+)\s*(.*)$/);
  if (numMatch) return { name, quantity: numMatch[1], unit: numMatch[2].trim() };
  return { name, quantity: qty, unit: "" };
}

function normalizeAllergen(a: string): string {
  const map: Record<string, string> = {
    "dairy": "DAIRY",
    "milk": "DAIRY",
    "gluten": "GLUTEN",
    "egg": "EGG",
    "eggs": "EGG",
    "fish": "FISH",
    "nuts": "TREE NUTS",
    "nut": "TREE NUTS",
    "crustacean": "CRUSTACEANS",
    "crustaceans": "CRUSTACEANS",
    "shellfish": "CRUSTACEANS",
    "molluscs": "MOLLUSCS",
    "mollusks": "MOLLUSCS",
    "mustard": "MUSTARD",
    "sesame": "SESAME",
    "sulphites": "SULPHITES",
    "celery": "CELERY",
    "soya": "SOYA",
    "lupin": "LUPIN",
    "peanuts": "PEANUTS",
  };
  return map[a.toLowerCase()] ?? a.toUpperCase();
}

function extractZeroDrift(driftNotes: string): string[] {
  const zeroDrift = driftNotes.match(/Zero Drift[:\s]+([^.]+\.?)/gi);
  if (!zeroDrift) return [];
  return zeroDrift.map(s =>
    s.replace(/^Zero Drift[:\s]+/i, "").trim().replace(/\.$/, "")
  ).filter(Boolean);
}

function buildControlLaw(driftNotes: string): string {
  return driftNotes;
}

function mapStationCommand(station: string, difficulty: string): string {
  const base = station.toUpperCase().replace(/\s+/g, " ");
  if (difficulty === "Head Chef") return `${base} // HEAD CHEF REQUIRED`;
  return base;
}

function buildDescription(dishName: string, driftNotes: string, classicNote?: string): string {
  const classic = classicNote ? ` ${classicNote}.` : "";
  const drift = driftNotes.replace(/Zero Drift[:\s]+[^.]+\./gi, "").trim();
  return `${drift}${classic}`.replace(/\.\s*$/, "").replace(/\s+/g, " ").trim() + ".";
}

// ─── Spec definition ─────────────────────────────────────────────────────────

const ENGINE_ID_MAP: Record<string, string> = {
  starters: "eng_starters",
  fish: "eng_fish",
  mains: "eng_mains",
  sides: "eng_sides",
};

interface GeminiSpec {
  id: string;
  dishName: string;
  engineSlug: string;
  station: string;
  difficulty: "Line" | "Head Chef" | "Operator";
  time: string;
  servings: number;
  ingredients: { item: string; qty: string; prep: string }[];
  method: string[];
  allergens: string[];
  driftNotes: string;
  plating: string;
  price?: number;
  cost?: number;
  classicNote?: string;
}

// ─── STARTERS ─────────────────────────────────────────────────────────────────

const starters: GeminiSpec[] = [
  {
    id: "spec_starter_duck_salad",
    dishName: "Crispy Duck Salad",
    engineSlug: "starters",
    station: "Cold",
    difficulty: "Line",
    time: "6 min",
    servings: 1,
    ingredients: [
      { item: "Crispy duck leg", qty: "½ leg", prep: "shredded" },
      { item: "Five-spice dressing", qty: "40ml", prep: "" },
      { item: "Cashews", qty: "15g", prep: "toasted" },
      { item: "Watermelon", qty: "50g", prep: "cubed" },
      { item: "Beansprouts", qty: "30g", prep: "" },
    ],
    method: [
      "Pull and warm crispy duck leg — skin must be audibly crisp before shredding.",
      "Toss shredded duck with five-spice dressing, toasted cashews, watermelon cubes and beansprouts.",
      "Plate immediately into wide shallow bowl. Duck must be warm. Dressing cold. Contrast is the dish.",
    ],
    allergens: ["Nuts"],
    driftNotes: "Ginger Pig meat discipline. Serve warm. Zero Drift: crisp texture must survive plating — not soft, not soggy.",
    plating: "Wide shallow bowl — warm duck on cold dressed leaves. Contrasting textures visible.",
    price: 14,
    cost: 5.8,
    classicNote: "Ginger Pig technique",
  },
  {
    id: "spec_starter_tuna_carpaccio",
    dishName: "Tuna Carpaccio",
    engineSlug: "starters",
    station: "Cold",
    difficulty: "Line",
    time: "4 min",
    servings: 1,
    ingredients: [
      { item: "Yellowfin tuna", qty: "80g", prep: "slice 2mm" },
      { item: "Ponzu dressing", qty: "30ml", prep: "" },
      { item: "Miso mayo", qty: "15g", prep: "" },
      { item: "Sesame seeds", qty: "3g", prep: "" },
    ],
    method: [
      "Slice tuna 2mm — uniform, cold blade, chilled board. Each slice must be translucent.",
      "Arrange on cold marble plate — fan layout, no overlapping.",
      "Drizzle ponzu dressing in a fine stream. Dot miso mayo at intervals.",
      "Finish with sesame seeds. Serve immediately on chilled plate.",
    ],
    allergens: ["Fish", "Sesame"],
    driftNotes: "Larousse raw fish precision. Zero Drift on slicing thickness — 2mm is not 3mm.",
    plating: "Cold marble plate. Fanned slices, minimal dressing, precise dotting.",
    price: 16,
    cost: 6.2,
    classicNote: "Larousse raw fish preparation",
  },
  {
    id: "spec_starter_smoked_salmon",
    dishName: "Oak Smoked Salmon",
    engineSlug: "starters",
    station: "Cold",
    difficulty: "Line",
    time: "3 min",
    servings: 1,
    ingredients: [
      { item: "Oak smoked salmon", qty: "80g", prep: "sliced" },
      { item: "Rye soda bread", qty: "2 slices", prep: "toasted" },
      { item: "Lemon", qty: "½", prep: "wedge" },
      { item: "Black pepper", qty: "pinch", prep: "" },
    ],
    method: [
      "Remove salmon from cold storage. Arrange generous slices on chilled plate.",
      "Toast rye soda bread — not too dark. Serve alongside with lemon wedge and cracked black pepper.",
      "Plate must be chilled before service. Salmon temperature: 3–5°C.",
    ],
    allergens: ["Fish", "Gluten"],
    driftNotes: "Leiths execution standard. Zero Drift on temperature — salmon at service temp 3–5°C. Not room temperature.",
    plating: "Chilled plate. Salmon draped naturally, not folded tight.",
    price: 15,
    cost: 5.5,
  },
  {
    id: "spec_starter_duck_parfait",
    dishName: "Duck Liver Parfait",
    engineSlug: "starters",
    station: "Cold",
    difficulty: "Line",
    time: "5 min",
    servings: 1,
    ingredients: [
      { item: "Duck liver parfait", qty: "80g", prep: "chilled" },
      { item: "Caramelized hazelnuts", qty: "10g", prep: "" },
      { item: "Truffle", qty: "3g", prep: "shaved" },
      { item: "Toasted brioche", qty: "2 slices", prep: "" },
    ],
    method: [
      "Remove parfait from chilled storage. Quenelle or spoon 80g onto chilled plate.",
      "Top with caramelized hazelnuts and shaved truffle. Truffle at pass only.",
      "Toast brioche — warm, not burnt. Serve immediately alongside parfait.",
    ],
    allergens: ["Nuts", "Gluten"],
    driftNotes: "Ginger Pig liver discipline. Zero Drift on temperature — parfait must be set, cold, not warmed through at edges.",
    plating: "Small ramekin or slate. Parfait clean, truffle last.",
    price: 13,
    cost: 4.8,
  },
  {
    id: "spec_starter_prawn_cocktail",
    dishName: "Prawn Cocktail",
    engineSlug: "starters",
    station: "Cold",
    difficulty: "Line",
    time: "4 min",
    servings: 1,
    ingredients: [
      { item: "Prawns", qty: "6 each", prep: "cooked, peeled" },
      { item: "Baby gem", qty: "½", prep: "shredded" },
      { item: "Marie Rose sauce", qty: "40ml", prep: "" },
      { item: "Avocado", qty: "¼", prep: "sliced" },
      { item: "Cherry tomatoes", qty: "3", prep: "halved" },
    ],
    method: [
      "Shred baby gem into chilled coupe glass. Add avocado slices and halved cherry tomatoes.",
      "Arrange 6 prawns on top of leaves — curved, facing outward.",
      "Spoon Marie Rose sauce over prawns. Do not drown the dish.",
      "Serve on underliner with lemon wedge and brown bread.",
    ],
    allergens: ["Crustaceans"],
    driftNotes: "Classic Leiths style. Zero Drift on sauce consistency — Marie Rose must be silky and pink, not pink-grey or watery.",
    plating: "Classic coupe glass on underliner. Structural, visible layers.",
    price: 12,
    cost: 4.2,
  },
  {
    id: "spec_starter_beef_tartare",
    dishName: "Classic Beef Tartare",
    engineSlug: "starters",
    station: "Cold",
    difficulty: "Head Chef",
    time: "10 min",
    servings: 1,
    ingredients: [
      { item: "Beef fillet", qty: "120g", prep: "hand chopped cold" },
      { item: "Quail egg", qty: "1 each", prep: "raw yolk only" },
      { item: "Capers", qty: "10g", prep: "" },
      { item: "Shallots", qty: "10g", prep: "finely diced" },
      { item: "Dijon mustard", qty: "5g", prep: "" },
      { item: "Worcestershire sauce", qty: "3ml", prep: "" },
    ],
    method: [
      "COLD PREP ONLY. Beef fillet must be hand-chopped — never minced. Board and knife chilled.",
      "Mix chopped beef with capers, shallots, mustard, Worcestershire. Season precisely.",
      "Press into ring mould on chilled flat plate. Unmould clean.",
      "Place raw quail egg yolk in centre depression. Serve with toast points or frites.",
      "Allergen declaration mandatory at every cover — raw egg, raw beef.",
    ],
    allergens: ["Egg", "Mustard"],
    driftNotes: "Master meat discipline. Temperature control is safety-critical — beef at 4°C maximum through entire prep. Zero Drift: texture is hand-chopped not minced — course not paste.",
    plating: "Flat circle on chilled plate. Egg yolk in crown depression. Toast points alongside.",
    price: 18,
    cost: 6.5,
    classicNote: "Escoffier classic",
  },
  {
    id: "spec_starter_scallops_pea",
    dishName: "Scallops & Pea Purée",
    engineSlug: "starters",
    station: "Hot Line",
    difficulty: "Line",
    time: "10 min",
    servings: 1,
    ingredients: [
      { item: "King scallops", qty: "3 each", prep: "" },
      { item: "Pea purée", qty: "60g", prep: "vibrant green, warm" },
      { item: "Pancetta", qty: "20g", prep: "crispy" },
    ],
    method: [
      "Pat scallops dry — bone dry. Season just before searing. Any moisture = no colour.",
      "Sear in very hot pan with neutral oil. 90 seconds per side. No moving.",
      "Golden crust, translucent centre. Scallop must be firm at edge, soft at core.",
      "Warm purée, swipe on plate. Place scallops in staggered layout. Lay crispy pancetta over.",
    ],
    allergens: ["Molluscs", "DAIRY"],
    driftNotes: "Larousse searing precision. Golden crust, translucent center. Zero Drift: no grey scallop — overcooked = reject. No moisture on pan = no colour = reject.",
    plating: "Staggered layout on clean white plate. Purée swiped left-to-right. Scallops proud of sauce.",
    price: 17,
    cost: 6.2,
  },
  {
    id: "spec_starter_burrata",
    dishName: "Burrata & Heritage Tomato",
    engineSlug: "starters",
    station: "Cold",
    difficulty: "Line",
    time: "5 min",
    servings: 1,
    ingredients: [
      { item: "Burrata", qty: "150g", prep: "room temp" },
      { item: "Heritage tomatoes", qty: "150g", prep: "sliced, seasoned" },
      { item: "Basil oil", qty: "15ml", prep: "" },
      { item: "Aged balsamic", qty: "5ml", prep: "" },
    ],
    method: [
      "Tomatoes must be room temperature — not from cold storage. Season generously 3 minutes before plating.",
      "Arrange sliced heritage tomatoes across plate — colour variety visible.",
      "Place burrata centrally — do not cut. Guest breaks it at table.",
      "Drizzle basil oil over tomatoes. Dot aged balsamic. Fleur de sel finish.",
    ],
    allergens: ["DAIRY"],
    driftNotes: "Larousse produce selection. Serve at room temp — tomatoes must never be cold. Zero Drift: burrata must be whole at pass — guest breaks it.",
    plating: "Vibrant colour palette. Burrata central, intact. Seasonal tomatoes arranged by colour.",
    price: 14,
    cost: 5.5,
  },
  {
    id: "spec_starter_french_onion",
    dishName: "French Onion Soup",
    engineSlug: "starters",
    station: "Hot Line",
    difficulty: "Line",
    time: "5 min",
    servings: 1,
    ingredients: [
      { item: "Onion soup base", qty: "350ml", prep: "hot" },
      { item: "Crouton", qty: "1 large", prep: "house sourdough" },
      { item: "Gruyère", qty: "30g", prep: "grated" },
    ],
    method: [
      "Ladle 350ml hot soup into lion-head bowl. Soup must be boiling before service.",
      "Place crouton on surface — do not submerge before service.",
      "Top generously with grated Gruyère. Gratinate under salamander until dark gold — not pale.",
      "Serve immediately in oven-safe bowl on underliner. Surface must be bubbling at pass.",
    ],
    allergens: ["Gluten", "DAIRY"],
    driftNotes: "Escoffier deep caramelization tradition. Zero Drift: no pale cheese — Gruyère must be dark gold and bubbling at pass.",
    plating: "Lion head bowl on underliner. Dark gold cheese crust. Serve immediately from salamander.",
    price: 10,
    cost: 2.5,
    classicNote: "Escoffier foundational French technique",
  },
  {
    id: "spec_starter_calamari",
    dishName: "Calamari Fritti",
    engineSlug: "starters",
    station: "Fry",
    difficulty: "Line",
    time: "6 min",
    servings: 1,
    ingredients: [
      { item: "Squid rings", qty: "150g", prep: "dusted in seasoned flour" },
      { item: "Lemon aioli", qty: "40ml", prep: "" },
    ],
    method: [
      "Oil at 180°C minimum — verify before every batch. Cold oil = sodden calamari.",
      "Flash fry dusted squid rings 60 seconds. No longer — rubber is failure.",
      "Drain immediately on paper. Salt while hot.",
      "Serve in paper-lined bowl with lemon aioli. Must snap when broken — not chew.",
    ],
    allergens: ["Molluscs", "Gluten", "EGG"],
    driftNotes: "Zero Drift on toughness — 60 seconds at 180°C. Must snap, not chew. Overcooked = rubber = reject.",
    plating: "Paper-lined bowl. Aioli on side. Lemon wedge. Serve immediately.",
    price: 12,
    cost: 3.8,
  },
  {
    id: "spec_starter_oysters_rockefeller",
    dishName: "Oysters Rockefeller",
    engineSlug: "starters",
    station: "Hot Line",
    difficulty: "Line",
    time: "8 min",
    servings: 1,
    ingredients: [
      { item: "Rock oysters", qty: "6 each", prep: "shucked, on half shell" },
      { item: "Spinach & herb mix", qty: "50g", prep: "" },
      { item: "Breadcrumbs", qty: "20g", prep: "golden" },
      { item: "Butter", qty: "10g", prep: "" },
    ],
    method: [
      "Shuck oysters. Retain liquor. Nestle on coarse salt bed to stabilise shells.",
      "Top each oyster with spinach mix and buttered breadcrumbs.",
      "Bake at 220°C until golden and bubbling — 4–5 minutes.",
      "Critical: Do not overcook the oyster heart — edge sets, centre warm and yielding.",
    ],
    allergens: ["Molluscs", "Gluten", "DAIRY"],
    driftNotes: "Zero Drift: do not overcook the oyster heart. Edges set — centre warm and trembling. Overcooked = rubbery = reject.",
    plating: "Bed of coarse salt on slate or plate. 6 shells in fan. Bubbling at pass.",
    price: 24,
    cost: 8.5,
    classicNote: "New Orleans classic — Antoine's 1899",
  },
  {
    id: "spec_starter_crab_cake",
    dishName: "Crab Cake & Remoulade",
    engineSlug: "starters",
    station: "Fry",
    difficulty: "Line",
    time: "8 min",
    servings: 1,
    ingredients: [
      { item: "Crab cake", qty: "1 each", prep: "90g formed" },
      { item: "Celeriac remoulade", qty: "50g", prep: "" },
      { item: "Dill", qty: "3g", prep: "" },
    ],
    method: [
      "Fry crab cake in shallow oil until golden on each side — 3 minutes per side at 170°C.",
      "Core temperature must reach 75°C minimum before service.",
      "Place on bed of celeriac remoulade. Finish with fresh dill.",
    ],
    allergens: ["Crustaceans", "Gluten", "EGG", "Mustard"],
    driftNotes: "Zero Drift on temperature core — must reach 75°C. Under-temp = reject, return to oil.",
    plating: "Central stack — crab cake on remoulade mound. Dill on top.",
    price: 15,
    cost: 5.4,
  },
];

// ─── FISH ─────────────────────────────────────────────────────────────────────

const fish: GeminiSpec[] = [
  {
    id: "spec_fish_dover_sole",
    dishName: "Dover Sole Meunière",
    engineSlug: "fish",
    station: "Fish",
    difficulty: "Head Chef",
    time: "14 min",
    servings: 1,
    ingredients: [
      { item: "Dover sole", qty: "450g", prep: "skinned on dark side only" },
      { item: "Plain flour", qty: "30g", prep: "seasoned" },
      { item: "Clarified butter", qty: "60g", prep: "" },
      { item: "Lemon juice", qty: "20ml", prep: "fresh" },
      { item: "Capers", qty: "10g", prep: "" },
      { item: "Flat-leaf parsley", qty: "5g", prep: "chopped" },
    ],
    method: [
      "Sole must be bone dry before flouring. Any moisture = no crust. Pat all surfaces.",
      "Dust lightly in seasoned flour — shake off excess. Flour is a crust vehicle, not a coating.",
      "Clarified butter foaming in flat pan. Place sole presentation-side down.",
      "Pan fry 6–7 minutes per side without moving. Baste continuously with foaming butter.",
      "Sole is ready when flesh pulls cleanly from bone. Test at thickest point.",
      "Rest 60 seconds. Finish with fresh lemon juice, capers and parsley. Serve on warm platter.",
    ],
    allergens: ["Fish", "Gluten", "DAIRY"],
    driftNotes: "Escoffier classic. Sole must be bone-dry before flouring — moisture is the enemy. Zero Drift: flesh pulls cleanly from bone at thickest point.",
    plating: "Whole on warm platter. Sauce nappé over fish. Lemon cheek alongside.",
    price: 55,
    cost: 24,
    classicNote: "Escoffier foundational meunière",
  },
  {
    id: "spec_fish_salmon",
    dishName: "Pan-Seared Salmon",
    engineSlug: "fish",
    station: "Fish",
    difficulty: "Line",
    time: "12 min",
    servings: 1,
    ingredients: [
      { item: "Salmon fillet", qty: "180g", prep: "skin-on, pin-boned" },
      { item: "Asparagus spears", qty: "5 each", prep: "blanched" },
      { item: "Hollandaise sauce", qty: "50ml", prep: "warm" },
    ],
    method: [
      "Score skin lightly. Season flesh side only.",
      "Sear skin-side down in hot oil — press gently for 30 seconds to prevent curling.",
      "Sear skin-side 7–8 minutes until skin is crisp and releases from pan naturally.",
      "Finish in 180°C oven 4 minutes flesh-side up. Flesh should show gradient — opaque edge, translucent centre.",
      "Rest 1 minute. Serve skin-side up with blanched asparagus and warm hollandaise.",
    ],
    allergens: ["Fish", "EGG", "DAIRY"],
    driftNotes: "Zero Drift: skin must crack when tapped with a spoon — if soft or flaccid, return to pan. Flesh gradient: opaque edge fading to translucent centre.",
    plating: "Modern verticality — salmon skin-up, asparagus leaning. Hollandaise poured at pass.",
    price: 24,
    cost: 8.5,
  },
  {
    id: "spec_fish_cod_chorizo",
    dishName: "Roasted Cod & Chorizo",
    engineSlug: "fish",
    station: "Fish",
    difficulty: "Line",
    time: "15 min",
    servings: 1,
    ingredients: [
      { item: "Cod loin", qty: "180g", prep: "skin-on" },
      { item: "Chorizo crumb", qty: "20g", prep: "" },
      { item: "Cannellini beans", qty: "100g", prep: "cassoulet-style warm" },
    ],
    method: [
      "Sear cod skin-side down in hot pan until skin crisps — do not move.",
      "Flip. Top with chorizo crumb. Transfer to oven at 200°C for 5 minutes.",
      "Fish is done when it flakes along natural muscle lines — no resistance.",
      "Serve over warm cannellini bean cassoulet. Cod on top — skin uppermost.",
    ],
    allergens: ["Fish", "DAIRY"],
    driftNotes: "Zero Drift: fish flaking along natural muscle lines — forced separation is overcooking.",
    plating: "Deep bowl — beans first, cod proud on top. Skin facing up.",
    price: 23,
    cost: 8.1,
  },
  {
    id: "spec_fish_sea_bass",
    dishName: "Sea Bass with Fennel",
    engineSlug: "fish",
    station: "Fish",
    difficulty: "Line",
    time: "14 min",
    servings: 1,
    ingredients: [
      { item: "Sea bass fillets", qty: "2 each", prep: "skin-on" },
      { item: "Shaved fennel", qty: "80g", prep: "" },
      { item: "Orange segments", qty: "4 each", prep: "" },
      { item: "Citrus dressing", qty: "20ml", prep: "" },
    ],
    method: [
      "Score bass skin 3 times. Season. Sear skin-side down in very hot pan.",
      "Cook skin-side 5–6 minutes without moving. Skin must be glass-like.",
      "Flip 90 seconds to finish. Bass done when flesh turns from translucent to opaque near bone.",
      "Toss fennel in citrus dressing. Plate dressed fennel, orange segments, then bass skin-up.",
    ],
    allergens: ["Fish"],
    driftNotes: "Zero Drift: translucent flesh near bone indicates perfect cook — opaque through = overcooked. Glass-like skin mandatory.",
    plating: "Light and airy — fennel base, bass skin-up, orange segments around. No heavy saucing.",
    price: 25,
    cost: 9.2,
  },
  {
    id: "spec_fish_halibut",
    dishName: "Grilled Halibut",
    engineSlug: "fish",
    station: "Grill",
    difficulty: "Head Chef",
    time: "16 min",
    servings: 1,
    ingredients: [
      { item: "Halibut steak", qty: "200g", prep: "" },
      { item: "Salsa verde", qty: "30ml", prep: "" },
      { item: "Crushed new potatoes", qty: "120g", prep: "warm" },
    ],
    method: [
      "Brush halibut with oil. Grill on high heat — 90° rotation after 2 minutes for crosshatch.",
      "Grill 5–6 minutes skin-side first. Halibut has no colour tolerance — watch constantly.",
      "Halibut is done when opaque white throughout with firm flake — dense fish, no translucency.",
      "Serve over crushed potatoes. Salsa verde poured alongside at pass.",
    ],
    allergens: ["Fish"],
    driftNotes: "Zero Drift: opaque white throughout, firm flake structure. Halibut does not telegraph — you must pull it before it signals done.",
    plating: "Rustic modern — potatoes first, halibut leaning. Salsa verde spooned at table.",
    price: 32,
    cost: 12.8,
  },
];

// ─── MAINS ────────────────────────────────────────────────────────────────────

const mains: GeminiSpec[] = [
  {
    id: "spec_mains_shepherds_pie",
    dishName: "Shepherd's Pie",
    engineSlug: "mains",
    station: "Hot Line",
    difficulty: "Head Chef",
    time: "18 min",
    servings: 1,
    ingredients: [
      { item: "Slow-braised lamb & beef", qty: "220g", prep: "hot" },
      { item: "Cheddar mash crust", qty: "180g", prep: "piped" },
    ],
    method: [
      "Reheat braised filling to internal 75°C minimum. Stir to prevent base scorching.",
      "Pipe Cheddar mash crust over filling — even coverage, peaked finish.",
      "Bake at 200°C in individual copper dish until mash crust is golden and edges bubbling — 8 minutes.",
      "Serve in copper dish on underliner. Mash crust must be golden, not pale.",
    ],
    allergens: ["DAIRY"],
    driftNotes: "Leiths execution standard. Zero Drift on mash crust crispness — pale mash is an unfinished dish.",
    plating: "Individual copper dish on underliner. Peaked golden mash crust. No garnish excess.",
    price: 19,
    cost: 7.5,
    classicNote: "Ivy Heritage",
  },
  {
    id: "spec_mains_wellington",
    dishName: "Beef Wellington",
    engineSlug: "mains",
    station: "Oven",
    difficulty: "Head Chef",
    time: "25 min",
    servings: 1,
    ingredients: [
      { item: "Fillet of beef", qty: "200g", prep: "centre cut, seared" },
      { item: "Mushroom duxelles", qty: "50g", prep: "" },
      { item: "Puff pastry", qty: "100g", prep: "" },
      { item: "Crêpe", qty: "1 each", prep: "thin" },
    ],
    method: [
      "Sear beef all sides in very hot oil — 1 minute total. Cool completely before wrapping.",
      "Layer crêpe, then duxelles, then beef. Wrap tight in crêpe to seal.",
      "Encase in puff pastry. Egg wash. Score lightly. Chill 15 minutes before baking.",
      "Bake 200°C for 20 minutes. Core temperature 48°C for medium-rare. Probe before rest.",
      "Rest 10 minutes — mandatory. No cutting before rest. Slice at pass to show pink centre.",
    ],
    allergens: ["Gluten", "EGG", "DAIRY"],
    driftNotes: "Larousse pastry precision. Zero Drift: no soggy bottom — crêpe barrier must be intact. Core temp 48°C before rest.",
    plating: "Thick slice on warm plate — pink centre visible. Jus poured alongside.",
    price: 42,
    cost: 16.5,
    classicNote: "Escoffier festive classic",
  },
  {
    id: "spec_mains_lobster_thermidor",
    dishName: "Lobster Thermidor",
    engineSlug: "mains",
    station: "Hot Line",
    difficulty: "Head Chef",
    time: "20 min",
    servings: 1,
    ingredients: [
      { item: "Lobster", qty: "1 each", prep: "split, cooked" },
      { item: "Thermidor sauce", qty: "100ml", prep: "" },
      { item: "Gruyère", qty: "30g", prep: "grated" },
    ],
    method: [
      "Pick all lobster meat carefully — claw, knuckle, tail. No shell fragments.",
      "Mix picked meat with Thermidor sauce — do not overheat.",
      "Return dressed meat to shells. Top generously with Gruyère.",
      "Gratinate under salamander until cheese is bubbling and golden. Do not overcook the tail.",
      "Serve on plate with lemon muslin and watercress.",
    ],
    allergens: ["Crustaceans", "DAIRY", "Mustard"],
    driftNotes: "Larousse foundational shellfish. Zero Drift: do not overcook the lobster tail — it continues cooking under salamander.",
    plating: "Two halves on plate — gratinated face up. Lemon muslin alongside.",
    price: 78,
    cost: 32,
    classicNote: "Auguste Escoffier, 1894",
  },
  {
    id: "spec_mains_lamb_rack",
    dishName: "Roast Rack of Lamb",
    engineSlug: "mains",
    station: "Hot Line",
    difficulty: "Head Chef",
    time: "22 min",
    servings: 1,
    ingredients: [
      { item: "Lamb rack", qty: "4 bones", prep: "French trimmed" },
      { item: "Herb crust", qty: "30g", prep: "" },
      { item: "Dauphinoise potatoes", qty: "150g", prep: "warm" },
    ],
    method: [
      "Sear rack fat-side down in hot pan — render the fat before sealing the meat. 3 minutes.",
      "Sear all sides. Apply herb crust to fat cap. Press firmly.",
      "Roast at 200°C for 12 minutes for medium-rare. Probe at 52°C before rest.",
      "REST 10 MINUTES — mandatory. Pink gradient must be visible from edge to centre.",
      "Carve into individual chops at pass. Serve with dauphinoise and reduced jus.",
    ],
    allergens: ["DAIRY", "Gluten", "Mustard"],
    driftNotes: "Ginger Pig meat discipline. Pink gradient mandatory — uniform grey is failure. Zero Drift: rest 10 minutes minimum, no exceptions.",
    plating: "Carved into chops — pink gradient visible on each. Dauphinoise alongside. Jus at pass.",
    price: 38,
    cost: 14.8,
  },
  {
    id: "spec_mains_chateaubriand",
    dishName: "Chateaubriand for Two",
    engineSlug: "mains",
    station: "Grill",
    difficulty: "Head Chef",
    time: "35 min",
    servings: 2,
    ingredients: [
      { item: "Beef fillet, centre cut", qty: "500g", prep: "" },
      { item: "Béarnaise sauce", qty: "100ml", prep: "warm" },
      { item: "Triple cooked chips", qty: "300g", prep: "" },
    ],
    method: [
      "Temper fillet 30 minutes before service. Cold beef on grill = uneven cook.",
      "Grill whole fillet over high heat — 4 minutes each side, rotating for crosshatch.",
      "Transfer to oven at 200°C for 10 minutes for rare-medium rare core 48–52°C.",
      "REST 15 MINUTES — non-negotiable. Hydraulic pressure must redistribute.",
      "Carve table-side into thick slices. Béarnaise warm alongside. Chips in copper vessel.",
    ],
    allergens: ["DAIRY", "EGG"],
    driftNotes: "Zero Drift: mandatory resting time for hydraulic pressure balance. Unrested Wellington = juice loss = dry = reject.",
    plating: "Carved on shared platter at table. Béarnaise and chips alongside. Theatre is the dish.",
    price: 95,
    cost: 38,
    classicNote: "The ultimate grill sharing — Vicomte François-René de Chateaubriand, 1822",
  },
  {
    id: "spec_mains_chicken_milanese",
    dishName: "Chicken Milanese",
    engineSlug: "mains",
    station: "Fry",
    difficulty: "Line",
    time: "12 min",
    servings: 1,
    ingredients: [
      { item: "Chicken breast", qty: "180g", prep: "pounded to 1cm, breaded" },
      { item: "Fried egg", qty: "1 each", prep: "" },
      { item: "Rocket", qty: "20g", prep: "" },
      { item: "Parmesan shavings", qty: "10g", prep: "" },
    ],
    method: [
      "Breast pounded to uniform 1cm thickness — uneven = uneven cook.",
      "Bread in flour, egg, seasoned breadcrumbs. Press firmly. Chill 10 minutes if time allows.",
      "Shallow fry in oil at 170°C — 3–4 minutes per side until golden and crisp.",
      "Core temp 75°C before service. Drain on paper. Top with fried egg and rocket salad with parmesan.",
    ],
    allergens: ["Gluten", "EGG", "DAIRY"],
    driftNotes: "Zero Drift: even breading, uniform 3mm thickness. Pale breading = under-fry = reject.",
    plating: "Large flat plate. Schnitzel flat, egg on top, rocket and parmesan over.",
    price: 18,
    cost: 5.2,
  },
  {
    id: "spec_mains_seafood_linguine",
    dishName: "Seafood Linguine",
    engineSlug: "mains",
    station: "Hot Line",
    difficulty: "Line",
    time: "14 min",
    servings: 1,
    ingredients: [
      { item: "Linguine", qty: "100g", prep: "al dente" },
      { item: "King prawns", qty: "60g", prep: "" },
      { item: "Mussels", qty: "60g", prep: "cleaned" },
      { item: "Squid", qty: "30g", prep: "rings" },
      { item: "Chilli and garlic oil", qty: "30ml", prep: "" },
    ],
    method: [
      "Sauté garlic and chilli in oil. Add seafood in order: squid first, then prawns, then mussels.",
      "Add white wine. Cover 2 minutes until mussels open. Discard any that remain closed.",
      "Add cooked linguine with a ladle of pasta water. Toss aggressively to emulsify.",
      "Emulsion must be glossy, coating every strand — not oily soup, not dry noodles.",
    ],
    allergens: ["Gluten", "Crustaceans", "Molluscs"],
    driftNotes: "Zero Drift: glossy emulsion, not oily. Pasta stays alive — al dente survives the toss. Any mussel that won't open is discarded.",
    plating: "Twirl in deep bowl. Seafood proud over pasta. No sauce pooling.",
    price: 21,
    cost: 7.8,
  },
  {
    id: "spec_mains_gnocchi",
    dishName: "Wild Mushroom Gnocchi",
    engineSlug: "mains",
    station: "Hot Line",
    difficulty: "Line",
    time: "10 min",
    servings: 1,
    ingredients: [
      { item: "Potato gnocchi", qty: "200g", prep: "" },
      { item: "Wild mushrooms", qty: "80g", prep: "mixed" },
      { item: "Sage butter", qty: "40g", prep: "" },
      { item: "Pecorino", qty: "15g", prep: "shaved" },
    ],
    method: [
      "Pan-fry gnocchi in brown butter — no moving for 2 minutes per side. Golden crust mandatory.",
      "Remove gnocchi. Sauté wild mushrooms in same pan with sage. 2 minutes high heat.",
      "Return gnocchi. Toss with sage butter. Finish with pecorino and black pepper.",
      "Plate immediately — gnocchi softens as it sits.",
    ],
    allergens: ["Gluten", "DAIRY"],
    driftNotes: "Zero Drift: crispy exterior, fluffy heart. Soggy gnocchi = wrong pan temperature = reject.",
    plating: "Scatter in wide bowl. Mushrooms visible. Sage leaves and shaved pecorino on top.",
    price: 16,
    cost: 4.5,
  },
  {
    id: "spec_mains_duck_confit",
    dishName: "Duck Confit",
    engineSlug: "mains",
    station: "Oven",
    difficulty: "Line",
    time: "20 min",
    servings: 1,
    ingredients: [
      { item: "Duck leg confit", qty: "1 each", prep: "pre-cooked" },
      { item: "Puy lentils", qty: "150g", prep: "braised, warm" },
      { item: "Red wine jus", qty: "40ml", prep: "" },
    ],
    method: [
      "Place duck leg skin-side up in hot oven at 220°C for 12–15 minutes.",
      "Skin must be rendered glass-like — no soft fat visible. Listen for crackling.",
      "Warm braised lentils in small pan with jus. Season.",
      "Plate lentils in deep plate. Place duck leg on top — skin up, no coverage.",
      "Drizzle jus around lentils. Serve immediately.",
    ],
    allergens: [],
    driftNotes: "Larousse classic. Zero Drift: fall-apart meat, glass-like skin. Soft skin = under-rendered = return to oven.",
    plating: "Deep plate — lentils as bed, duck proud on top. Jus around, not over.",
    price: 19,
    cost: 6.8,
    classicNote: "Classical confit technique — Gascony",
  },
  {
    id: "spec_mains_ribeye",
    dishName: "Ribeye Steak 10oz",
    engineSlug: "mains",
    station: "Grill",
    difficulty: "Line",
    time: "15 min",
    servings: 1,
    ingredients: [
      { item: "Dry-aged ribeye", qty: "280g", prep: "tempered" },
      { item: "Peppercorn sauce", qty: "50ml", prep: "warm" },
    ],
    method: [
      "Ribeye must be tempered — minimum 30 minutes at room temp before grill.",
      "Grill on very high heat. One flip only. Guest preference governs cook time.",
      "Rest for HALF the cooking time — this is law, not suggestion.",
      "Slice against grain. Serve with peppercorn sauce poured at table. Crushed peppercorns visible.",
    ],
    allergens: ["DAIRY"],
    driftNotes: "Ginger Pig fat rendering focus. Zero Drift on temp — guest's preference is binary success. One flip. Rest for half cook time.",
    plating: "Cast iron or slate. Steak at rest, sauce in copper jug on side.",
    price: 35,
    cost: 13.2,
  },
  {
    id: "spec_mains_pork_belly",
    dishName: "Slow-Cooked Pork Belly",
    engineSlug: "mains",
    station: "Hot Line",
    difficulty: "Line",
    time: "18 min",
    servings: 1,
    ingredients: [
      { item: "Pork belly", qty: "200g", prep: "braised and pressed" },
      { item: "Apple purée", qty: "40g", prep: "" },
      { item: "Hispi cabbage", qty: "60g", prep: "charred" },
    ],
    method: [
      "Sear pork belly skin-side down in very hot dry pan — no oil. Render until crackling forms.",
      "Flip. Reheat through with pork jus baste. Skin must be hard and blistered.",
      "Warm apple purée. Char hispi cabbage in same pan — cut side down, no movement 2 minutes.",
      "Plate: purée swipe, belly on purée, cabbage alongside. Jus around.",
    ],
    allergens: ["DAIRY"],
    driftNotes: "Zero Drift: fat rendered to creamy texture, skin to hard crackling. Soft skin = undercooked = return to pan.",
    plating: "Structured stack — purée base, belly on top, cabbage leaning. Jus around.",
    price: 21,
    cost: 6.9,
  },
  {
    id: "spec_mains_venison",
    dishName: "Venison Loin",
    engineSlug: "mains",
    station: "Hot Line",
    difficulty: "Head Chef",
    time: "20 min",
    servings: 1,
    ingredients: [
      { item: "Venison loin", qty: "180g", prep: "" },
      { item: "Parsnip purée", qty: "60g", prep: "warm" },
      { item: "Blackberries", qty: "4 each", prep: "" },
      { item: "Berry reduction", qty: "20ml", prep: "" },
    ],
    method: [
      "Sear venison loin on all sides in hot oil — 90 seconds per side.",
      "Roast at 200°C for 4 minutes for rare — core 45°C. Venison must be rare-medium rare.",
      "REST WELL — venison is dense, resting is critical. Minimum 5 minutes.",
      "Slice into medallions. Serve over parsnip purée with blackberries and berry reduction.",
    ],
    allergens: ["DAIRY"],
    driftNotes: "Ginger Pig wild meat discipline. Zero Drift: deep ruby centre mandatory — overcooked venison is unsalvageable. Rare only.",
    plating: "Earth tones — parsnip base, venison sliced and fanned, blackberries and reduction.",
    price: 36,
    cost: 14.5,
  },
  {
    id: "spec_mains_risotto_milanese",
    dishName: "Risotto Milanese",
    engineSlug: "mains",
    station: "Hot Line",
    difficulty: "Line",
    time: "15 min",
    servings: 1,
    ingredients: [
      { item: "Arborio rice", qty: "100g", prep: "" },
      { item: "Saffron", qty: "pinch", prep: "steeped in warm stock" },
      { item: "Bone marrow", qty: "20g", prep: "" },
      { item: "Parmesan", qty: "20g", prep: "grated" },
      { item: "Unsalted butter", qty: "20g", prep: "cold" },
    ],
    method: [
      "Toast rice in hot pan with shallot — 2 minutes, no colour.",
      "Add white wine, reduce completely. Begin adding saffron stock, ladle by ladle.",
      "Stir consistently — 16–18 minutes total. Rice must still have bite at centre.",
      "Remove from heat. Mount with cold butter and parmesan — all onda texture.",
      "Add bone marrow. Plate immediately. Risotto flows on plate like a slow wave.",
    ],
    allergens: ["DAIRY"],
    driftNotes: "Escoffier classic. Zero Drift: vibrant gold colour from saffron, all onda — the rice flows when plate is shaken. Not dry, not soup.",
    plating: "Wide flat plate. Risotto poured in centre — it should spread naturally to a wide circle.",
    price: 18,
    cost: 5.1,
    classicNote: "Escoffier Risotto alla Milanese — saffron is non-negotiable",
  },
];

// ─── SIDES ────────────────────────────────────────────────────────────────────

const sides: GeminiSpec[] = [
  {
    id: "spec_sides_creamed_spinach",
    dishName: "Creamed Spinach",
    engineSlug: "sides",
    station: "Hot Line",
    difficulty: "Line",
    time: "5 min",
    servings: 1,
    ingredients: [
      { item: "Spinach", qty: "200g", prep: "blanched, squeezed dry" },
      { item: "Béchamel", qty: "50ml", prep: "hot" },
      { item: "Nutmeg", qty: "pinch", prep: "fresh grated" },
    ],
    method: [
      "Spinach blanched and squeezed completely dry — any water = watery end dish.",
      "Warm béchamel in pan. Add spinach, fold through at medium heat.",
      "Season. Finish with fresh grated nutmeg.",
      "Must not be watery — if spinach releases water, continue cooking to evaporate.",
    ],
    allergens: ["DAIRY", "Gluten"],
    driftNotes: "Must not be watery. Zero Drift: spinach bone dry before adding to béchamel. Watery creamed spinach = reject.",
    plating: "Side bowl. Smooth, glossy surface. Nutmeg visible.",
    price: 7.95,
    cost: 1.8,
  },
  {
    id: "spec_sides_dauphinoise",
    dishName: "Dauphinoise Potatoes",
    engineSlug: "sides",
    station: "Oven",
    difficulty: "Line",
    time: "60 min",
    servings: 4,
    ingredients: [
      { item: "Potatoes", qty: "1kg", prep: "sliced 3mm, mandoline" },
      { item: "Double cream", qty: "500ml", prep: "" },
      { item: "Garlic", qty: "2 cloves", prep: "crushed" },
      { item: "Gruyère", qty: "50g", prep: "grated" },
    ],
    method: [
      "Infuse cream with garlic and thyme over low heat 10 minutes. Season generously.",
      "Layer sliced potato in buttered dish. Each layer napped with cream. No air gaps.",
      "Top layer: pour remaining cream, cover with Gruyère.",
      "Bake at 160°C for 55–60 minutes. Potato tender at centre, golden crust on top.",
      "Press under weights while hot. Chill. Re-portion cold, reheat to order.",
    ],
    allergens: ["DAIRY"],
    driftNotes: "Golden crust, cream fully absorbed — no raw cream pools. Zero Drift: knife through centre meets no resistance.",
    plating: "Side dish — pressed square or scoop. Golden crust uppermost.",
    price: 6,
    cost: 1.8,
    classicNote: "Larousse Dauphinois — Isère, France",
  },
  {
    id: "spec_sides_green_salad",
    dishName: "House Green Salad",
    engineSlug: "sides",
    station: "Cold",
    difficulty: "Line",
    time: "4 min",
    servings: 1,
    ingredients: [
      { item: "Baby spinach", qty: "50g", prep: "" },
      { item: "Baby gem", qty: "50g", prep: "chopped" },
      { item: "Rocket", qty: "20g", prep: "" },
      { item: "Mâche", qty: "20g", prep: "" },
      { item: "House dressing", qty: "20ml", prep: "" },
    ],
    method: [
      "Leaves from cold storage — dress immediately before service only.",
      "Dress in bowl: dressing in first, then leaves. Toss lightly with tongs — do not compress.",
      "Serve immediately. Dressed salad holds 60 seconds maximum.",
    ],
    allergens: ["Mustard"],
    driftNotes: "Assemble to order only — no pre-dressed salad in service. Zero Drift: wilted or wet salad is rejected.",
    plating: "Starter bowl — light, airy, not compressed.",
    price: 5,
    cost: 1.2,
  },
  {
    id: "spec_sides_triple_chips",
    dishName: "Triple Cooked Chips",
    engineSlug: "sides",
    station: "Fry",
    difficulty: "Line",
    time: "8 min",
    servings: 1,
    ingredients: [
      { item: "Maris Piper potatoes", qty: "200g", prep: "parboiled, steam-dried, par-fried" },
    ],
    method: [
      "Chips are three-stage: parboil until surface fissures, steam-dry until cracked, par-fry at 130°C until fluffy.",
      "At service: finish fry at 190°C for 3 minutes. Drain. Salt immediately while hot.",
      "Chips must rattle in the fryer basket — hollow crunch is the signal.",
      "Serve immediately. Chips held >2 minutes lose all structural integrity.",
    ],
    allergens: [],
    driftNotes: "Three-stage process — skipping any stage produces wrong result. Zero Drift: rattle in the basket at service fry. Soft chips = under-fry = reject.",
    plating: "Copper vessel or paper-lined cone. Salt visible. Serve while steam is rising.",
    price: 5.5,
    cost: 1.2,
    classicNote: "Heston Blumenthal / Fat Duck triple-cook method",
  },
];

// ─── Build full spec list ─────────────────────────────────────────────────────

const allSpecs: GeminiSpec[] = [...starters, ...fish, ...mains, ...sides];

function buildSpec(g: GeminiSpec) {
  const zeroSignals = extractZeroDrift(g.driftNotes);

  return {
    id: g.id,
    dishName: g.dishName,
    engineId: ENGINE_ID_MAP[g.engineSlug],
    engineSlug: g.engineSlug,
    version: "0.5",
    approvedBy: "Gemini Bible Synthesis",
    description: buildDescription(g.dishName, g.driftNotes, g.classicNote),
    cookTimeMinutes: parseMinutes(g.time),
    portionWeight: null as string | null,
    holdingTempC: null as number | null,
    maxHoldingMinutes: null as number | null,
    allergens: g.allergens.map(normalizeAllergen),
    ingredients: g.ingredients.map(i => parseIngredient(i.item, i.qty, i.prep)),
    steps: g.method,
    extendedData: {
      stationCommand: mapStationCommand(g.station, g.difficulty),
      controlLaw: buildControlLaw(g.driftNotes),
      binaryPassSignals: zeroSignals.length > 0 ? zeroSignals : [],
      rejectSignals: [],
      criticalFailureLaw: `Failure to meet Zero Drift criteria for ${g.dishName} constitutes a rejected cover. Do not pass.`,
      jemmaMapping: [],
      recoveryMove: "PENDING — Gemini Bible v0.5 base layer. Doctrine augmentation required before v1.0 promotion.",
      preServiceChecks: [],
      atPassChecks: [],
      yieldOutput: `${g.servings} portion${g.servings > 1 ? "s" : ""}`,
      thermalTarget: "PENDING DOCTRINE",
      systemLock: "NONE — v0.5 base layer, doctrine incomplete",
      serviceStandard: g.plating,
      ...(g.classicNote ? { classicReference: g.classicNote } : {}),
      ...(g.price ? {
        gpLogic: {
          targetGP: `${Math.round(((g.price - (g.cost ?? 0)) / g.price) * 100)}%`,
          costControlPoint: `Food cost £${g.cost?.toFixed(2) ?? "TBD"} / SP £${g.price.toFixed(2)}`,
          wasteRisk: "PENDING DOCTRINE",
        },
      } : {}),
    },
  };
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log(`\nGEMINI BIBLE SYNTHESIS — ${allSpecs.length} specs across ${[...new Set(allSpecs.map(s => s.engineSlug))].join(", ")}\n`);

  let seeded = 0;
  let skipped = 0;
  let updated = 0;

  for (const g of allSpecs) {
    const spec = buildSpec(g);
    const existing = await db
      .select({ id: specsTable.id })
      .from(specsTable)
      .where(eq(specsTable.id, g.id));

    if (existing.length > 0) {
      // Update only extendedData and description if already exists
      await db.update(specsTable).set({
        description: spec.description,
        extendedData: spec.extendedData as NonNullable<typeof specsTable.$inferSelect["extendedData"]>,
      }).where(eq(specsTable.id, g.id));
      console.log(`  ↻ ${g.engineSlug.padEnd(12)} ${g.dishName} — updated`);
      updated++;
    } else {
      await db.insert(specsTable).values({
        id: spec.id,
        dishName: spec.dishName,
        engineId: spec.engineId,
        engineSlug: spec.engineSlug,
        version: spec.version,
        approvedBy: spec.approvedBy,
        description: spec.description,
        cookTimeMinutes: spec.cookTimeMinutes,
        portionWeight: spec.portionWeight ?? undefined,
        holdingTempC: spec.holdingTempC ?? undefined,
        maxHoldingMinutes: spec.maxHoldingMinutes ?? undefined,
        allergens: spec.allergens,
        ingredients: spec.ingredients as NonNullable<typeof specsTable.$inferSelect["ingredients"]>,
        steps: spec.steps,
        extendedData: spec.extendedData as NonNullable<typeof specsTable.$inferSelect["extendedData"]>,
      });
      console.log(`  ✓ ${g.engineSlug.padEnd(12)} ${g.dishName}`);
      seeded++;
    }
  }

  console.log(`\n  Seeded: ${seeded}  Updated: ${updated}  Skipped: ${skipped}`);
  console.log(`\n  Engine coverage:`);
  const byEngine = allSpecs.reduce((acc, s) => { acc[s.engineSlug] = (acc[s.engineSlug] || 0) + 1; return acc; }, {} as Record<string, number>);
  for (const [engine, count] of Object.entries(byEngine)) {
    console.log(`    ${engine.padEnd(14)} ${count} specs`);
  }

  await pool.end();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
