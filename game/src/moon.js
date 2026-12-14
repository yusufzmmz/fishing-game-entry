// Kancil Cove v4 — THE MOON PULLS THE LEGENDS, the third clock over the
// tide (every cast) and the seasons (every eight casts). The moon turns
// every four casts through eight named phases. Near the full moon the
// glow-fish rise and shine; AT the full moon the sixteen Legendary fish
// bite at ANY tide, not only at slack water — the one window where a
// legend hunter casts against the tide dial on purpose. Near the new
// moon the water goes dark and quiet: bites slow, but every fish that
// does bite is worth more, because nobody saw it coming.
export const MOON_PHASES = [
  { name: "NEW MOON", icon: "🌑", glow: 0.6, bite: 0.85, value: 1.25,
    note: "dark water — slow bites, rich catches" },
  { name: "WAXING CRESCENT", icon: "🌒", glow: 0.9, bite: 0.95, value: 1.1,
    note: "first light on the water" },
  { name: "FIRST QUARTER", icon: "🌓", glow: 1.2, bite: 1.0, value: 1.0,
    note: "half-lit — glow-fish stirring" },
  { name: "WAXING GIBBOUS", icon: "🌔", glow: 1.8, bite: 1.1, value: 1.0,
    note: "almost full — legends restless" },
  { name: "FULL MOON", icon: "🌕", glow: 2.6, bite: 1.2, value: 1.15,
    note: "LEGENDS BITE AT ANY TIDE!" },
  { name: "WANING GIBBOUS", icon: "🌖", glow: 1.8, bite: 1.1, value: 1.0,
    note: "the light lets go slowly" },
  { name: "LAST QUARTER", icon: "🌗", glow: 1.2, bite: 1.0, value: 1.05,
    note: "half-dark — deep fish bold" },
  { name: "WANING CRESCENT", icon: "🌘", glow: 0.9, bite: 0.95, value: 1.15,
    note: "last sliver before the dark" },
];
export function moonAt(step) {
  return MOON_PHASES[((step % 8) + 8) % 8];
}
export function isFullMoon(step) { return ((step % 8) + 8) % 8 === 4; }
export function isNewMoon(step) { return ((step % 8) + 8) % 8 === 0; }
// How strongly the moon pulls a fish of this kind toward the bait:
// glow-fish follow the light, deep fish grow bold in the dark half,
// and at the full moon a Legendary will rise whatever the tide says.
export function moonWeight(fish, step) {
  const moon = moonAt(step);
  let w = 1;
  if (fish.pattern === "glow") w *= moon.glow;
  if (fish.depth === 2 && (isNewMoon(step) || ((step % 8) + 8) % 8 === 6)) w *= 1.5;
  if (fish.rarity === 4 && isFullMoon(step)) w *= 1.5;
  return w;
}
// Legends normally need slack tide (tide.js). The full moon overrules
// the tide: this is the second legend window, and the wider one.
export function legendMoonWeight(step) {
  return isFullMoon(step) ? 0.85 : 0;
}
export function moonBiteRate(step) { return moonAt(step).bite; }
export function moonValueRate(step) { return moonAt(step).value; }
// Casts until the next full moon, for the HUD countdown a hunter plans by.
export function castsToFullMoon(step) {
  return (4 - (((step % 8) + 8) % 8) + 8) % 8;
}
