// The Night Ferry — engine: the state machine. Walking, hotspot hits,
// inventory, combining, dialogue and the puzzle chain. The rules live here;
// the words live in story.js and the pictures in art.js.

import { SCENES, ITEMS, SEF_FIRST, SEF_WAITING, SEF_THANKS, SEF_AFTER, GULL_LINES, NARRATION, LOOK_TEXT, ENDING_TEXT, GROUND_Y } from './story.js';

export const WALK_SPEED = 260;

export function createEngine(onEvent) {
  const state = freshState();

  function freshState() {
    return {
      scene: 'dock',
      wren: { x: 170, y: GROUND_Y, tx: 170, facing: 1, walking: false },
      inv: [],
      selected: null,
      flags: {},
      dialogue: null,
      turns: 0,
      ended: false,
      hover: null,
    };
  }

  function reset() {
    const next = freshState();
    for (const key of Object.keys(state)) delete state[key];
    Object.assign(state, next);
  }

  function emit(kind, detail) {
    if (onEvent) onEvent(kind, detail);
  }

  function has(item) {
    return state.inv.includes(item);
  }

  function give(item) {
    if (!has(item)) state.inv.push(item);
  }

  function remove(item) {
    state.inv = state.inv.filter((i) => i !== item);
  }

  function say(speaker, lines) {
    state.dialogue = { speaker, lines: [...lines], i: 0 };
    emit('dialogue', { speaker, text: lines[0] });
  }

  function narrate(text) {
    say('Wren', [text]);
  }

  function advanceDialogue() {
    const d = state.dialogue;
    if (!d) return false;
    d.i += 1;
    if (d.i >= d.lines.length) {
      state.dialogue = null;
      return true;
    }
    emit('dialogue', { speaker: d.speaker, text: d.lines[d.i] });
    return false;
  }

  function hotspots() {
    return SCENES[state.scene].hotspots;
  }

  function hotspotAt(x, y) {
    for (const h of hotspots()) {
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
    }
    return null;
  }

  // Walk Wren to `x`, then run `action`. The walk is the animation; the
  // action fires on arrival so clicks feel like the genre.
  let pending = null;
  function walkTo(x, action) {
    state.wren.tx = Math.max(40, Math.min(1240, x));
    state.wren.facing = state.wren.tx >= state.wren.x ? 1 : -1;
    pending = action;
    if (Math.abs(state.wren.tx - state.wren.x) < 24) {
      pending = null;
      action();
    }
  }

  function step(dt) {
    const w = state.wren;
    if (Math.abs(w.tx - w.x) > 2) {
      const dir = Math.sign(w.tx - w.x);
      w.x += dir * WALK_SPEED * dt;
      if ((dir > 0 && w.x >= w.tx) || (dir < 0 && w.x <= w.tx)) w.x = w.tx;
      w.walking = true;
      w.facing = dir;
    } else {
      w.walking = false;
      if (pending) {
        const action = pending;
        pending = null;
        action();
      }
    }
  }

  // ---- the puzzle chain, one rule per hotspot ----

  function talkSef() {
    if (!state.flags.metSef) {
      state.flags.metSef = true;
      state.turns += 1;
      say('Old Sef', SEF_FIRST);
    } else if (has('spectacles')) {
      remove('spectacles');
      give('matches');
      state.flags.sefHelped = true;
      state.turns += 1;
      emit('sound', 'chime');
      say('Old Sef', SEF_THANKS);
    } else if (state.flags.sefHelped) {
      say('Old Sef', SEF_AFTER);
    } else {
      say('Old Sef', SEF_WAITING);
    }
  }

  function useItemOn(item, h) {
    state.turns += 1;
    state.selected = null;
    if (item === 'biscuit' && h.id === 'gull' && !state.flags.gullGone) {
      remove('biscuit');
      state.flags.gullGone = true;
      emit('sound', 'flap');
      narrate(GULL_LINES.fed);
      return;
    }
    if (item === 'spectacles' && h.id === 'sef') {
      talkSef();
      return;
    }
    if (item === 'ropetrap' && h.id === 'shallows') {
      if (!state.flags.gullGone) {
        narrate(NARRATION.needGullGone);
        return;
      }
      if (state.flags.keyTaken) {
        narrate(NARRATION.shallowsDone);
        return;
      }
      state.flags.keyTaken = true;
      remove('ropetrap');
      give('key');
      emit('sound', 'splash');
      narrate(NARRATION.haul);
      return;
    }
    if (item === 'key' && h.id === 'door') {
      state.flags.doorUnlocked = true;
      remove('key');
      emit('sound', 'unlock');
      narrate(NARRATION.unlock);
      return;
    }
    if (item === 'matches' && h.id === 'lantern') {
      lightLantern();
      return;
    }
    narrate(NARRATION.wrongUse);
  }

  function lightLantern() {
    if (!has('matches')) {
      narrate(NARRATION.noMatch);
      return;
    }
    remove('matches');
    state.flags.lanternLit = true;
    state.turns += 1;
    emit('sound', 'horn');
    say('Wren', [NARRATION.lanternLit]);
    state.ended = true;
    state.endingText = ENDING_TEXT;
  }

  function defaultAction(h) {
    switch (h.kind) {
      case 'talk':
        if (h.id === 'sef') talkSef();
        break;
      case 'take': {
        state.turns += 1;
        const item = h.item;
        if (item === 'rope' && !state.flags.ropeTaken) {
          state.flags.ropeTaken = true;
          give('rope');
          emit('sound', 'pickup');
          narrate(NARRATION.takeRope);
        } else if (item === 'trap' && !state.flags.trapTaken) {
          state.flags.trapTaken = true;
          give('trap');
          emit('sound', 'pickup');
          narrate(NARRATION.takeTrap);
        } else if (item === 'biscuit' && !state.flags.biscuitTaken) {
          state.flags.biscuitTaken = true;
          give('biscuit');
          emit('sound', 'pickup');
          narrate(NARRATION.takeBiscuit);
        } else if (item === 'spectacles' && !state.flags.specsTaken) {
          state.flags.specsTaken = true;
          give('spectacles');
          emit('sound', 'pickup');
          narrate(NARRATION.takeSpecs);
        }
        break;
      }
      case 'look':
        if (h.id === 'gull' && !state.flags.gullGone) narrate(GULL_LINES.look);
        else narrate(LOOK_TEXT[h.id] ?? 'Nothing unusual.');
        break;
      case 'use':
        if (h.id === 'shallows') {
          if (!state.flags.gullGone) narrate(NARRATION.shallowsDark);
          else if (!state.flags.keyTaken) narrate(NARRATION.shallowsGlint);
          else narrate(NARRATION.shallowsDone);
        } else if (h.id === 'lantern') {
          if (state.flags.lanternLit) narrate(NARRATION.lanternLit);
          else narrate(NARRATION.lanternCold);
        }
        break;
      case 'enter':
        if (h.id === 'door') {
          if (!state.flags.doorUnlocked) narrate(NARRATION.doorLocked);
          else enterScene('boathouse');
        } else if (h.id === 'backdoor') {
          enterScene('dock');
        }
        break;
      default:
        break;
    }
  }

  function enterScene(name) {
    state.scene = name;
    state.turns += 1;
    state.dialogue = null;
    state.wren.x = name === 'boathouse' ? 1120 : 170;
    state.wren.tx = state.wren.x;
    state.wren.facing = name === 'boathouse' ? -1 : 1;
    emit('scene', { scene: name });
  }

  // Click a hotspot: walk there, then act (with the selected item, or the
  // hotspot's own action). Called by the UI after the click point is mapped.
  function clickHotspot(h) {
    if (state.ended || state.dialogue) return;
    const use = state.selected;
    walkTo(h.x + h.w / 2, () => {
      if (use) useItemOn(use, h);
      else defaultAction(h);
    });
  }

  function clickGround(x) {
    if (state.ended || state.dialogue) return;
    state.selected = null;
    walkTo(x, () => {});
    emit('sound', 'step');
  }

  function selectItem(item) {
    if (state.dialogue || state.ended) return;
    state.selected = state.selected === item ? null : item;
    emit('sound', 'blip');
  }

  // Combine two inventory items by clicking one while the other is selected.
  function combineWith(item) {
    const other = state.selected;
    if (!other || other === item) return false;
    const pair = [other, item].sort().join('+');
    if (pair === 'rope+trap') {
      remove('rope');
      remove('trap');
      give('ropetrap');
      state.selected = null;
      state.turns += 1;
      emit('sound', 'chime');
      narrate(NARRATION.combine);
      return true;
    }
    state.selected = null;
    narrate(NARRATION.wrongCombine);
    return true;
  }

  // Programmatic play: perform an action at once, no walking. The screenshot
  // stager drives the real rules forward through this, so every shot is a
  // state the game can genuinely reach.
  function perform(kind, id, item) {
    const h = hotspots().find((x) => x.id === id);
    if (!h) throw new Error(`no hotspot ${id} in scene ${state.scene}`);
    if (kind === 'use') useItemOn(item, h);
    else if (kind === 'talk') talkSef();
    else defaultAction(h);
    // Stand where the action happened, as if Wren had walked there.
    state.wren.x = h.x + h.w / 2;
    state.wren.tx = state.wren.x;
  }

  function setDialogue(speaker, lines) {
    say(speaker, lines);
  }

  return {
    state,
    reset,
    step,
    hotspotAt,
    hotspots,
    clickHotspot,
    clickGround,
    selectItem,
    combineWith,
    advanceDialogue,
    perform,
    setDialogue,
    enterScene,
    has,
  };
}
