// One rule for "what does putting this on take off?", used everywhere you can wear something.
// Tapping a piece swaps out whatever sits in the same spot; true layers (jacket, shoes, bag,
// chains, bracelets) stay on.

const HATS = ['cap', 'beanie', 'bucket', 'beret', 'gele', 'fila', 'balaclava', 'hardhat', 'chefhat', 'pilotcap', 'gradcap', 'ushanka', 'fedora', 'tophat', 'cowboyhat', 'visor', 'headwrap', 'crown', 'tiara', 'catears', 'newsboy'];
// pieces in the same group can't be worn together
const GROUPS = {
  accessories: [HATS, ['glasses', 'heartshades', 'wireglasses', 'cateye', 'squareframes', 'ovalframes', 'shield', 'aviator'], ['tie', 'bowtie'], ['headphones'], ['scarf'], ['halo']],
  jewelry: [['hoops', 'studs', 'drops'], ['nosering'], ['grillz'], ['watch']],
  // tights or socks, plus leg warmers over them
  legwear: [['tights', 'fishnets', 'kneesocks'], ['legwarmers']],
};

function clashes(a, b) {
  if (a.id === b.id) return true;
  const body = (c) => ['tops', 'bottoms', 'dresses', 'costumes'].includes(c);
  // a costume is a whole outfit: it swaps with tops, bottoms and dresses (overalls can go over it)
  if (a.category === 'costumes' || b.category === 'costumes') {
    const other = a.category === 'costumes' ? b : a;
    if (other.shape === 'overalls') return false;
    return body(other.category);
  }
  if (a.category === 'dresses' && (b.category === 'tops' || b.category === 'bottoms')) return true;
  if (b.category === 'dresses' && (a.category === 'tops' || a.category === 'bottoms')) return true;
  if (a.category !== b.category) return false;
  const groups = GROUPS[a.category];
  if (!groups) return true; // one top, one bottom, one jacket, one pair of shoes, one bag...
  if (a.shape === b.shape) return true;
  return groups.some((g) => g.includes(a.shape) && g.includes(b.shape));
}

/** The outfit after tapping `item`: takes it off if worn, otherwise puts it on in place of clashes. */
export function tapItem(wearing, item) {
  if (wearing.some((i) => i.id === item.id)) return wearing.filter((i) => i.id !== item.id);
  return [...wearing.filter((i) => !clashes(i, item)), item];
}

/** Put on (never toggles off). */
export function putOn(wearing, item) {
  return [...wearing.filter((i) => !clashes(i, item)), item];
}
