// Kancil Cove v3 — THE TURNING TIDE, the fast clock every cast answers to
// (the seasons in seasons.js are the slow clock over it).
// Every cast turns the tide one step: LOW -> RISING -> SLACK -> HIGH ->
// FALLING -> SLACK -> LOW ... The tide decides which depth band is feeding:
// at low tide the deep band holds the fish, at high tide they rise to the
// surface, and at slack tide — the still moment twice per cycle — the six
// Legendary fish bite. You read the tide dial, pick a depth with the up/down
// arrows, and cast into the band the tide has filled. Gear, quests, charms
// and the rival ladder all hang off this one clock.
export const TIDE_CYCLE = [
  { name: "LOW TIDE",    icon: "▼", feeds: 2, rare: 0.00, note: "deep band feeding" },
  { name: "RISING TIDE", icon: "↗", feeds: 1, rare: 0.03, note: "mid-water feeding" },
  { name: "SLACK TIDE",  icon: "◆", feeds: -1, rare: 0.14, note: "LEGENDS BITE!" },
  { name: "HIGH TIDE",   icon: "▲", feeds: 0, rare: 0.00, note: "surface feeding" },
  { name: "FALLING TIDE",icon: "↘", feeds: 1, rare: 0.03, note: "mid-water feeding" },
  { name: "SLACK TIDE",  icon: "◆", feeds: -1, rare: 0.14, note: "LEGENDS BITE!" },
];
export function tideAt(step) { return TIDE_CYCLE[((step % 6) + 6) % 6]; }
export function isSlack(step) { return tideAt(step).feeds === -1; }
// How strongly a fish of this depth wants the bait you are offering:
// the band the tide is feeding, and the depth you chose, both matter.
export function depthWeight(fishDepth, chosenDepth, step, charmFx) {
  let w = 1;
  const feeds = tideAt(step).feeds;
  if (feeds === -1) w *= 1.6;                       // slack: everything stirs
  else if (fishDepth === feeds) w *= 3.2;           // tide-filled band
  else w *= 0.45;                                   // tide-emptied band
  if (fishDepth === chosenDepth) w *= 3.0;          // you read it right
  else w *= 0.35;                                   // wrong depth, thin chance
  if (charmFx === "deep" && fishDepth === 2) w *= 1.6;
  if (charmFx === "surface" && fishDepth === 0) w *= 1.6;
  return w;
}
// Legends only bite at slack tide. The Slack-Tide Bell doubles them there.
export function legendWeight(step, charmFx) {
  if (!isSlack(step)) return 0;
  return charmFx === "slack" ? 4.4 : 2.2;
}
