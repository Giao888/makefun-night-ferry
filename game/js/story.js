// The Night Ferry — story data: scenes, hotspots, dialogue, puzzle flags.
// All text and tuning lives here so the engine stays generic: a hotspot is a
// rectangle on the canvas plus the words it answers with. Coordinates are in
// the 1280x640 scene space. Nothing here draws or plays sound.

export const SCENE_W = 1280;
export const SCENE_H = 640;
export const GROUND_Y = 512;

// An item the player can carry. icon is drawn by art.js from the same id.
export const ITEMS = {
  rope: { name: 'Coiled rope', blurb: 'Salt-stiff hemp, still good.' },
  trap: { name: 'Crab trap', blurb: 'Wire and patience.' },
  biscuit: { name: 'Biscuit', blurb: 'Hard as a roof tile. The gull will love it.' },
  spectacles: { name: "Sef's spectacles", blurb: 'One lens cracked, both filthy.' },
  ropetrap: { name: 'Rope & trap', blurb: 'Rope tied tight to the trap. A makeshift grapple.' },
  key: { name: 'Brass key', blurb: 'Cold, green at the edges, warm with luck.' },
  matches: { name: 'Matches', blurb: "Sef's matches, dry in waxed paper." },
};

export const SEF_FIRST = [
  "Wren! Thank the tide you're here. The ferry leaves at dawn and I've lost the brass key — overboard, into the shallows.",
  'And my spectacles are on that bench somewhere, so I can\'t even see my own boots. One thing at a time, apprentice.',
];

export const SEF_WAITING = [
  "The key's in the shallows, and my spectacles are on the bench. The gull knows more than it lets on — it sits on that post all night.",
];

export const SEF_THANKS = [
  "My spectacles! You're a good apprentice, Wren. Here — matches. The great lantern's wick is dry as old rope; mind the flame.",
  'Light the lantern and the ferry will find us. Dawn waits for no ferryman.',
];

export const SEF_AFTER = [
  'Light the great lantern, Wren. The ferry horn will do the rest.',
];

export const GULL_LINES = {
  look: 'A gull, fat as a dumpling, sitting on the post. Something glints under its feet.',
  fed: 'The gull snatches the biscuit and flaps off into the fog — and there, in the shallows below the post, something brass catches the moonlight.',
};

export const NARRATION = {
  shallowsDark: 'Too dark to see anything in the water from here.',
  shallowsGlint: 'Something brass glints down there — too far to reach by hand. It needs a hook, or a trap on a rope.',
  shallowsDone: 'The shallows lap quietly against the dock. Nothing left to fish for.',
  doorLocked: 'Locked. The brass key opens it — the lantern room is behind this door.',
  lanternCold: 'The great lantern, cold and dark. Its wick is dry. It needs a flame.',
  lanternLit: 'The wick catches. Amber light pours over the water like spilled honey — and far out in the fog, the ferry answers with its horn.',
  noMatch: 'No flame, no light. Sef keeps the matches.',
  wrongUse: "That doesn't work here.",
  wrongCombine: "Those don't go together.",
  needGullGone: 'The gull guards the post. It would peck a hand that reaches.',
  takeRope: 'You take the coiled rope. Salt-stiff, but sound.',
  takeTrap: 'You take the crab trap. It smells of bait and low tide.',
  takeBiscuit: 'You take the biscuit from the lunch tin. Hard as a roof tile.',
  takeSpecs: "You take Sef's spectacles off the bench and wipe them on your sleeve.",
  combine: 'You tie the rope tight to the crab trap. A makeshift grapple — the ferryman would approve.',
  haul: 'The trap comes up dripping — and there, tangled in the wire, the brass key!',
  unlock: 'The brass key turns. The lantern-room door swings open on its hinges.',
  giveSpecs: "Sef fumbles the spectacles on, blinks, and grins like a sunrise.",
};

// Hotspots per scene. kind: take | talk | look | enter | use | flavor.
// take: item id it gives. use: the item id that works on it (or null).
export const SCENES = {
  dock: {
    name: 'The Foggy Dock',
    hotspots: [
      { id: 'sef', x: 236, y: 268, w: 96, h: 244, kind: 'talk', verb: 'Talk to', label: 'Old Sef' },
      { id: 'bench', x: 396, y: 428, w: 150, h: 84, kind: 'take', item: 'spectacles', verb: 'Take', label: "Sef's spectacles" },
      { id: 'gull', x: 596, y: 176, w: 84, h: 92, kind: 'look', verb: 'Look at', label: 'The gull' },
      { id: 'shallows', x: 560, y: 560, w: 240, h: 80, kind: 'use', item: 'ropetrap', verb: 'Fish in', label: 'The shallows' },
      { id: 'tin', x: 96, y: 452, w: 92, h: 60, kind: 'take', item: 'biscuit', verb: 'Open', label: 'Lunch tin' },
      { id: 'rope', x: 836, y: 452, w: 96, h: 60, kind: 'take', item: 'rope', verb: 'Take', label: 'Coiled rope' },
      { id: 'trap', x: 1016, y: 436, w: 116, h: 76, kind: 'take', item: 'trap', verb: 'Take', label: 'Crab trap' },
      { id: 'door', x: 1152, y: 236, w: 108, h: 276, kind: 'enter', verb: 'Open', label: 'Lantern-room door' },
    ],
  },
  boathouse: {
    name: 'The Boathouse',
    hotspots: [
      { id: 'lantern', x: 560, y: 120, w: 160, h: 260, kind: 'use', item: 'matches', verb: 'Light', label: 'The great lantern' },
      { id: 'window', x: 120, y: 140, w: 150, h: 170, kind: 'look', verb: 'Look out of', label: 'Moonlit window' },
      { id: 'chart', x: 900, y: 300, w: 220, h: 130, kind: 'look', verb: 'Read', label: 'Tide chart' },
      { id: 'oilcan', x: 340, y: 420, w: 90, h: 92, kind: 'look', verb: 'Look at', label: 'Oil can' },
      { id: 'backdoor', x: 1120, y: 220, w: 120, h: 292, kind: 'enter', verb: 'Step out to', label: 'The dock' },
    ],
  },
};

export const LOOK_TEXT = {
  window: 'Fog presses against the glass. Somewhere out there, the ferry is waiting for a light to steer by.',
  chart: "The tide chart, marked in Sef's shaky hand: DAWN — LAST FERRY. Underlined twice.",
  oilcan: 'An oil can, nearly empty. The lantern burns on wick and hope tonight.',
  lantern: 'The great lantern: brass, taller than you, its glass smoked from a hundred crossings.',
  backdoor: 'The door back out to the dock, and the cold fog beyond it.',
  door: 'A stout door into the lantern room, its brass lock green with salt.',
  sef: 'Old Sef, keeper of the lantern, wrapped in three coats and a lifetime of fog.',
  rope: 'A coil of hemp rope, salt-stiff and patient.',
  trap: 'A wire crab trap, baited long ago and forgotten.',
  tin: 'Your lunch tin. One biscuit left — hard as a roof tile.',
  bench: 'A bench worn smooth by ferrymen waiting out the fog.',
  gull: 'A gull, fat as a dumpling, sitting on the post. Something glints under its feet.',
  shallows: 'Black water under the dock, lapping at the posts.',
};

export const ENDING_TEXT =
  'The lantern burns, the horn sounds, and the moon-ferry glides out of the fog to the dock. Old Sef laughs, and dawn — at last — begins to arrive.';
