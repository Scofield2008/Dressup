// What the things in My Room do when you tap them. Your character walks over first, then:
//   light  – switches a glow on or off (lamps are on by default after dark)
//   music  – the room's record player/decks play your music (same switch as the taskbar)
//   screen – a TV or game screen flickers on
//   party  – the disco ball: coloured lights, music and dancing
//   fx     – a little moment: hearts for pets, bubbles in the fish tank
//   rest   – lie down or sit, until you walk somewhere else
//   act    – a quick emote (pose in the mirror, shoot a hoop…)
//   dress  – open Dress Up (only in your own room)
// Coordinates are in the piece's own box (see decor.jsx): light [x, y, r], screen [x, y, w, h], at [x, y].
// Nothing here animates until you tap, so a room you're only looking at costs the phone nothing.

export function dayPart(d = new Date()) {
  const h = d.getHours() + d.getMinutes() / 60;
  if (h >= 7 && h < 17.5) return 'day';
  if ((h >= 17.5 && h < 19.5) || (h >= 5.5 && h < 7)) return 'dusk';
  return 'night';
}

export const LIFE = {
  'decor-lamp': { t: 'light', lights: [[17, 20, 46]], say: 'Cosy ✦' },
  'decor-lava-lamp': { t: 'light', lights: [[11, 20, 30]], say: 'Groovy' },
  'decor-cloud-lamp': { t: 'light', lights: [[35, 26, 50]], say: 'Dreamy' },
  'decor-fairy-lights': { t: 'light', lights: [[40, 16, 30], [110, 18, 30], [190, 18, 30], [260, 16, 30]], say: 'Twinkle twinkle' },
  'decor-lanterns': { t: 'light', lights: [[20, 30, 28], [60, 34, 30], [100, 30, 28]], say: 'So pretty' },
  'decor-neon': { t: 'light', lights: [[43, 20, 52]], say: 'Drip on ✦' },
  'decor-neon-heart': { t: 'light', lights: [[28, 25, 38]], say: '💗' },

  'decor-record-player': { t: 'music', at: [27, 8], say: 'Drop the needle' },
  'decor-dj-decks': { t: 'music', at: [52, 6], emote: 'groove', say: 'DJ in the house' },
  'decor-keyboard': { t: 'music', at: [48, 8], emote: 'groove', say: '♪ la la' },
  'decor-drum-kit': { t: 'music', at: [55, 6], emote: 'legwork', say: 'Ba-dum tss' },
  'decor-guitar-wall': { t: 'music', at: [20, 8], emote: 'groove', say: 'Strum' },
  'decor-records': { t: 'music', at: [40, 6], say: 'Pick a record' },

  'decor-crt': { t: 'screen', screen: [9, 21, 34, 27], say: 'Cartoons!' },
  'decor-arcade': { t: 'screen', screen: [9, 18, 30, 26], emote: 'cheer', say: 'High score!' },
  'decor-gaming-desk': { t: 'screen', screen: [18, 6, 50, 28], emote: 'flex', say: 'GG' },

  'decor-disco': { t: 'party', say: 'Party time!' },

  'decor-cat-bed': { t: 'fx', fx: 'hearts', at: [27, 6], emote: 'heart', say: 'Purrr…' },
  'decor-dog-bed': { t: 'fx', fx: 'hearts', at: [35, 6], emote: 'heart', say: 'Good pup!' },
  'decor-teddy': { t: 'fx', fx: 'hearts', at: [27, 8], emote: 'heart', say: 'Bear hug' },
  'decor-aquarium': { t: 'fx', fx: 'bubbles', emote: 'wave', say: 'Blub blub' },

  'decor-bed': { t: 'rest', emote: 'sleep', say: '5 more minutes…' },
  'decor-canopy-bed': { t: 'rest', emote: 'sleep', say: 'Beauty sleep' },
  'decor-sofa': { t: 'rest', emote: 'chill', say: 'Comfy' },
  'decor-beanbag': { t: 'rest', emote: 'chill', say: 'Sinking in…' },
  'decor-armchair': { t: 'rest', emote: 'chill', say: 'Fancy' },
  'decor-butterfly-chair': { t: 'rest', emote: 'chill', say: 'Very 2003' },

  'decor-mirror': { t: 'act', emote: 'pose', say: 'Looking good ✦' },
  'decor-vanity': { t: 'act', emote: 'pose', say: 'Glow up' },
  'decor-hoop': { t: 'act', emote: 'jump', say: 'Swish!' },
  'decor-bookshelf': { t: 'act', emote: 'nod', say: 'Good read' },
  'decor-mini-fridge': { t: 'act', emote: 'heart', say: 'Snack time 🧃' },
  'decor-surfboard': { t: 'act', emote: 'cheer', say: 'Surf’s up' },
  'decor-skate-rack': { t: 'act', emote: 'flex', say: 'Kickflip?' },
  'decor-frames': { t: 'act', emote: 'heart', say: 'Memories ✦' },
  'decor-polaroids': { t: 'act', emote: 'heart', say: 'Memories ✦' },
  'decor-plant': { t: 'act', emote: 'shy', say: 'Hi little plant 🌱' },
  'decor-monstera': { t: 'act', emote: 'shy', say: 'Growing big 🌿' },
  'decor-poster-star': { t: 'act', emote: 'nod', say: 'Icon' },
  'decor-poster-heart': { t: 'act', emote: 'nod', say: 'Love it' },

  'decor-rack': { t: 'dress', emote: 'confused', say: 'What should I wear?' },
  'decor-shoe-shelf': { t: 'dress', emote: 'confused', say: 'Which pair…' },

  'decor-window': { t: 'window' },
  'decor-clock': { t: 'clock' },
};

export function windowLine(part = dayPart()) {
  return part === 'day' ? 'Lovely day out ☀️' : part === 'dusk' ? 'Golden hour 🌇' : 'The stars are out ✨';
}

export function clockLine(d = new Date()) {
  return `It's ${d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`;
}
