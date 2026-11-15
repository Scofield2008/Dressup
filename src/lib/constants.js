export const CATEGORIES = [
  { id: 'tops', label: 'Tops', emoji: '👕', shapes: ['tee', 'longsleeve', 'tank'] },
  { id: 'bottoms', label: 'Bottoms', emoji: '👖', shapes: ['jeans', 'flares', 'shorts', 'skirt'] },
  { id: 'dresses', label: 'Dresses', emoji: '👗', shapes: ['dress'] },
  { id: 'outerwear', label: 'Outerwear', emoji: '🧥', shapes: ['jacket', 'hoodie'] },
  { id: 'shoes', label: 'Shoes', emoji: '👟', shapes: ['sneakers', 'boots', 'heels'] },
  { id: 'bags', label: 'Bags', emoji: '👜', shapes: ['shoulder', 'tote'] },
  { id: 'accessories', label: 'Extras', emoji: '🧢', shapes: ['cap', 'beanie', 'glasses', 'chain'] },
];

export const catById = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));

export const VIBES = ['casual', 'street', 'formal', 'sporty', 'going out', 'cozy', 'vintage', 'afro drip'];

export const SKINS = ['#ffe3cc', '#f6cba6', '#e2ab82', '#c98a62', '#a06a43', '#7a4a2c', '#53311c'];
export const HAIR_COLORS = ['#1b1b1f', '#3b2418', '#6b4226', '#c99a5b', '#f1d27a', '#f49ac1', '#7cb6f2', '#d64545', '#eeeeee'];
export const HAIRS = ['short', 'long', 'afro', 'locs', 'braids', 'buzz', 'bun', 'curly'];

export const DEFAULT_AVATAR = { name: 'Me', skin: SKINS[3], hair: 'short', hairColor: HAIR_COLORS[0] };

// Things your character says (Tomodachi-style chatter).
export const LINES = {
  empty: ["I've got nothing to wear…", 'Snap some clothes for me!', 'My closet is echoing 🥲'],
  few: ['Cute! Add a bit more?', 'Ooh, I like where this is going.', "We're getting there!"],
  full: ['This fit is CLEAN.', "I'd wear this to the function.", 'Satisfaction maxed!', 'Okay, main character energy.', "Don't let me leave without a photo."],
  hello: ['Hey! What are we wearing today?', 'Wanna play dress up?', "I'm bored… style me?", 'Thank you for visiting!'],
};
export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
