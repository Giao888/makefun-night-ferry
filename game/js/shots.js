// The Night Ferry — screenshot staging. Each shot plays the real rules
// forward from a fresh game through engine.perform(), so the frame is a state
// a player can genuinely reach, and the same seed always gives the same frame.
//
//   cover     dock, rope + trap in the satchel, Sef mid-story
//   boathouse the lantern room, door unlocked, matches in hand
//   lantern   the ending: lantern lit, ferry horn, The End card
//   gull      the gull fed and gone, the brass glint in the shallows

import { SEF_FIRST } from './story.js';

export function stageShot(name, engine) {
  engine.reset();
  const s = engine.state;
  if (name === 'gull') {
    engine.perform('take', 'tin');
    engine.perform('take', 'rope');
    engine.perform('take', 'trap');
    engine.perform('use', 'gull', 'biscuit');
    engine.state.wren.x = 560;
    engine.state.wren.tx = 560;
    return;
  }
  if (name === 'boathouse') {
    fullChainToDoor(engine);
    engine.enterScene('boathouse');
    engine.state.wren.x = 640;
    engine.state.wren.tx = 640;
    engine.state.wren.facing = 1;
    return;
  }
  if (name === 'lantern') {
    fullChainToDoor(engine);
    engine.enterScene('boathouse');
    engine.perform('use', 'lantern', 'matches');
    // Click through the lantern-lit line so the End card is showing.
    engine.advanceDialogue();
    engine.state.wren.x = 760;
    engine.state.wren.tx = 760;
    engine.state.wren.facing = -1;
    return;
  }
  // Default: the cover.
  engine.perform('take', 'rope');
  engine.perform('take', 'trap');
  engine.perform('talk', 'sef');
  engine.setDialogue('Old Sef', SEF_FIRST);
  s.wren.x = 430;
  s.wren.tx = 430;
  s.wren.facing = -1;
}

// The whole puzzle chain, in order: rope, trap, biscuit, meet Sef, feed the
// gull, fish the key, fetch the spectacles, earn the matches, unlock the door.
// Talking to Sef first matters: he only hands over the matches to an
// apprentice he has already met.
export function fullChainToDoor(engine) {
  engine.perform('take', 'rope');
  engine.perform('take', 'trap');
  engine.perform('take', 'tin');
  engine.perform('talk', 'sef');
  engine.advanceDialogue();
  engine.advanceDialogue();
  engine.perform('use', 'gull', 'biscuit');
  engine.advanceDialogue();
  // Combine through the engine's own rule, not by editing the satchel.
  engine.state.selected = 'rope';
  engine.combineWith('trap');
  engine.advanceDialogue();
  engine.perform('use', 'shallows', 'ropetrap');
  engine.advanceDialogue();
  engine.perform('take', 'bench');
  engine.advanceDialogue();
  engine.perform('use', 'sef', 'spectacles');
  engine.advanceDialogue();
  engine.advanceDialogue();
  engine.perform('use', 'door', 'key');
  engine.state.dialogue = null;
}
