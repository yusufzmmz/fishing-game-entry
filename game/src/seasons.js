// Kancil Cove v3 — THE SEASONS MOVE THE SHOALS, the living layer over the tide.
// The tide turns every cast; the season turns every eight casts. Each season
// repaints the cove, re-coats every fish (128 species x 4 seasonal coats = 512
// forms to journal), calls its migrant species home, and drives one great
// shoal of baitfish across the water with a predator circling it. The read
// that wins: cast the EDGE of the shoal, never its middle. Land on the edge
// and the predators feeding there strike in a FRENZY — faster bites, rarer
// fish, richer catches, harder fights. Land in the middle and the shoal
// scatters and the water goes quiet. Spots, times, gear and the catch itself
// all answer to where the shoal is swimming.
export const SEASONS = [
  { name: "BLOOM SEASON", short: "Bloom", icon: "❀", shoalDepth: 0,
    note: "petals on the water — shoal rides the surface",
    tint: "rgba(255,183,213,0.16)", coat: "#ffb7d5", particle: "#ffd6e8" },
  { name: "SUN SEASON", short: "Sun", icon: "☀", shoalDepth: 1,
    note: "long gold days — shoal cruises mid-water",
    tint: "rgba(255,214,102,0.14)", coat: "#ffd166", particle: "#ffe9a8" },
  { name: "AMBER SEASON", short: "Amber", icon: "🍂", shoalDepth: 1,
    note: "leaves falling, migrants running — shoal mid-water",
    tint: "rgba(231,111,81,0.16)", coat: "#f4a261", particle: "#e76f51" },
  { name: "FROST SEASON", short: "Frost", icon: "❄", shoalDepth: 2,
    note: "thin ice at the edges — shoal holds deep",
    tint: "rgba(168,218,255,0.18)", coat: "#a8daff", particle: "#e8f6ff" },
];
// One named migration runs through each water when its season comes round.
export const MIGRATIONS = [
  "First-Rain Run", "Bramble Flood Run", "Reefmother's Return",
  "Petalstorm Drift", "Aurora Descent", "Ashfall Rising",
  "Lantern Tide Run", "Waterfall Leap", "Monsoon Root Run",
  "Captain's Wake Run", "Bell-Tower Procession", "Cometfall Descent",
  "Moonfall Descent", "Tideclock Procession", "Aurora Salmon Run",
  "Caldera Warming Run",
];
export function seasonAt(i) { return SEASONS[((i % 4) + 4) % 4]; }
// Every species keeps one home season; in that season it runs as a migrant:
// brighter coat, bolder bite, worth journaling again in its seasonal form.
export function fishSeason(fish) { return (fish.id + fish.spot) % 4; }
export function isMigrant(fish, season) { return fishSeason(fish) === season; }
export function coatName(fish, season) {
  return `${seasonAt(season).short} coat ${fish.name}`;
}
// The shoal swims a slow patrol across the cast zone, depth set by season.
// Deterministic in t so screenshots and playtests read the same water.
export function shoalAt(t, spot, season) {
  const x = 640 + Math.sin(t * 0.14 + spot * 1.7) * 190;
  return { x, depth: seasonAt(season).shoalDepth, radius: 118 };
}
// Where did the cast land against the shoal? The edge feeds, the middle
// scatters, open water is just open water. A wider charm widens the edge.
export function castAgainstShoal(bobberX, chosenDepth, t, spot, season, wide = 0) {
  const shoal = shoalAt(t, spot, season);
  const d = Math.abs(bobberX - shoal.x);
  if (chosenDepth !== shoal.depth) return { kind: "open", shoal, d };
  if (d < 42) return { kind: "scattered", shoal, d };
  if (d <= shoal.radius + wide) return { kind: "frenzy", shoal, d };
  return { kind: "open", shoal, d };
}
// Food-web weight: migrants and predators lean into a frenzy; prey fish
// (the small commons the shoal is made of) shy away from the killing edge.
export function seasonWeight(fish, season, frenzy) {
  let w = 1;
  if (isMigrant(fish, season)) w *= frenzy ? 3.4 : 2.1;
  if (frenzy && fish.rarity >= 2) w *= 2.6;        // predators feed at the edge
  if (frenzy && fish.rarity === 0) w *= 0.35;      // prey keeps its head down
  if (!frenzy && fish.rarity >= 3) w *= 0.8;       // the big ones wait for the shoal
  return w;
}
