// Kancil Cove — 8 waters, 10 baits, 8 rods, 12 quests, 4 modes, 5 weathers.
export const SPOTS = [
  {name:"Puddle Dock", sub:"where every angler starts", sky:["#8ecae6","#e8f6ff"], water:["#219ebc","#023047"], hill:"#5a9367", sun:0.78},
  {name:"Bramble River", sub:"trout under blackberry roots", sky:["#a7d8b8","#f2ffe8"], water:["#2a9d8f","#073b3a"], hill:"#386641", sun:0.7},
  {name:"Coral Shallows", sub:"snappers over bright reef", sky:["#90e0ef","#fff3d6"], water:["#00b4d8","#03045e"], hill:"#d9a05b", sun:0.84},
  {name:"Lotus Pond", sub:"koi among sleeping lotus", sky:["#ffc8dd","#fff0f6"], water:["#5e8b7e","#1d3557"], hill:"#6a994e", sun:0.66},
  {name:"Frostfall Lake", sub:"pike under thin ice", sky:["#cdb4db","#eef7ff"], water:["#4895ef","#10002b"], hill:"#e8f1f2", sun:0.58},
  {name:"Ember Springs", sub:"warm pools, hotter bass", sky:["#ffb4a2","#ffe5d9"], water:["#e76f51","#370617"], hill:"#6d3b47", sun:0.8},
  {name:"Moonlit Bay", sub:"glow-fish after dark", sky:["#14213d","#3a506b"], water:["#1d3557","#050a1a"], hill:"#22223b", sun:0.82, night:true},
  {name:"Canopy Falls", sub:"giants beneath the waterfall", sky:["#95d5b2","#f1fa8c"], water:["#40916c","#081c15"], hill:"#1b4332", sun:0.74},
];
export const BAITS = [
  {name:"Bread Crumb",cost:2,rare:0,bite:1.0,desc:"Reliable. Ducks approve."},
  {name:"Worm Wiggle",cost:4,rare:0.02,bite:1.25,desc:"Still wiggling. Fish notice."},
  {name:"Corn Kernel",cost:5,rare:0.03,bite:1.15,desc:"Sweet yellow temptation."},
  {name:"Shrimp Pop",cost:9,rare:0.06,bite:1.3,desc:"Smells like the whole harbour."},
  {name:"Firefly Jar",cost:14,rare:0.10,bite:1.1,desc:"Glows. Night fish swarm it."},
  {name:"Cheese Cube",cost:8,rare:0.04,bite:1.05,desc:"Bold. Some fish judge you."},
  {name:"Silver Spoon Lure",cost:22,rare:0.09,bite:1.35,desc:"Flash, spin, strike."},
  {name:"Lotus Petal",cost:16,rare:0.12,bite:0.95,desc:"Koi cannot resist poetry."},
  {name:"Storm Fly",cost:28,rare:0.15,bite:1.2,desc:"Tied during a thunderstorm."},
  {name:"Golden Crumb",cost:45,rare:0.22,bite:1.4,desc:"Legends lean closer."},
];
export const RODS = [
  {name:"Twig Rod",cost:0,power:1.0,desc:"A stick. A string. A dream."},
  {name:"Bamboo Rod",cost:60,power:1.25,desc:"Bends, never complains."},
  {name:"Reedwhistle Rod",cost:140,power:1.5,desc:"Hums when a fish nears."},
  {name:"Copperline Rod",cost:260,power:1.8,desc:"Line like warm wire."},
  {name:"Tideglass Rod",cost:450,power:2.15,desc:"You can see the tension."},
  {name:"Emberwood Rod",cost:720,power:2.55,desc:"Warm grip, cool head."},
  {name:"Moonthread Rod",cost:1100,power:3.0,desc:"Spun from bay moonlight."},
  {name:"Old King Rod",cost:1800,power:3.6,desc:"Built for one fish only."},
];
export const QUESTS = [
  {name:"First Splash",goal:"Catch 3 fish",kind:"catch",need:3,reward:30},
  {name:"Dock Regular",goal:"Catch 10 fish",kind:"catch",need:10,reward:80},
  {name:"Heavy Lifter",goal:"Land a fish over 3 kg",kind:"heavy",need:3,reward:90},
  {name:"Rare Air",goal:"Catch 2 Rare-or-better fish",kind:"rare",need:2,reward:140},
  {name:"Spot Hopper",goal:"Catch fish at 4 waters",kind:"spots",need:4,reward:120},
  {name:"Journal Keeper",goal:"Discover 12 species",kind:"species",need:12,reward:200},
  {name:"Perfect Hook",goal:"Land 3 PERFECT hooks",kind:"perfect",need:3,reward:160},
  {name:"Big Haul",goal:"Earn 500 coins from sales",kind:"earn",need:500,reward:180},
  {name:"Night Owl",goal:"Catch 4 fish at Moonlit Bay",kind:"night",need:4,reward:220},
  {name:"Legend Hunter",goal:"Catch a Legendary fish",kind:"legend",need:1,reward:600},
  {name:"Tournament Star",goal:"Score 800 in Tournament",kind:"tourney",need:800,reward:300},
  {name:"Cove Master",goal:"Discover 30 species",kind:"species",need:30,reward:900},
];
export const MODES = [
  {name:"Day Trip",desc:"Fish 06:00–20:00, then the day is worth what you sell."},
  {name:"Tournament",desc:"90 seconds. Every gram is points. Go."},
  {name:"Night Lantern",desc:"Moonlit Bay, glowing fish, double rare chance."},
  {name:"Quest Board",desc:"Free fishing with the 12 quests pinned up."},
];
export const WEATHERS = [
  {name:"Sunny",bite:1.0,rare:0,icon:"☀"},
  {name:"Breezy",bite:1.15,rare:0.02,icon:"≋"},
  {name:"Rain Shower",bite:1.35,rare:0.04,icon:"☂"},
  {name:"Foggy",bite:0.9,rare:0.08,icon:"☁"},
  {name:"Golden Hour",bite:1.2,rare:0.10,icon:"✦"},
];
