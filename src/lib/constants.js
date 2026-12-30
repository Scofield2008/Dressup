export const CATEGORIES = [
  { id: 'tops', label: 'Tops', shapes: ['tee', 'longsleeve', 'henley', 'quarterzip', 'rugby', 'tank', 'crop', 'corset', 'shirt', 'polo', 'longtop', 'turtleneck', 'halter'] },
  { id: 'bottoms', label: 'Bottoms', shapes: ['jeans', 'flares', 'wide', 'shorts', 'jorts', 'skirt', 'maxi', 'overalls'] },
  { id: 'dresses', label: 'Dresses', shapes: ['dress', 'gown', 'jumpsuit'] },
  { id: 'outerwear', label: 'Outerwear', shapes: ['jacket', 'hoodie', 'puffer', 'coat', 'hivis', 'waistcoat', 'cardi', 'sweatervest'] },
  { id: 'legwear', label: 'Legwear', shapes: ['tights', 'fishnets', 'kneesocks', 'legwarmers'] },
  { id: 'belts', label: 'Belts', shapes: ['belt', 'chainbelt'] },
  { id: 'shoes', label: 'Shoes', shapes: ['sneakers', 'hightop', 'chunky', 'boots', 'fluffy', 'platform', 'tabi', 'heels', 'flats', 'maryjanes', 'loafers', 'slides', 'clogs'] },
  { id: 'bags', label: 'Bags', shapes: ['shoulder', 'tote', 'padlock', 'microbag', 'saddle', 'clutch', 'duffel', 'fringebag'] },
  { id: 'accessories', label: 'Extras', shapes: ['cap', 'beanie', 'bucket', 'beret', 'glasses', 'heartshades', 'wireglasses', 'cateye', 'squareframes', 'ovalframes', 'shield', 'aviator', 'chain', 'pearls', 'scarf', 'headphones', 'bow', 'clips', 'tiara', 'catears', 'gele', 'fila', 'tie', 'balaclava', 'hardhat', 'chefhat', 'pilotcap', 'gradcap', 'stethoscope', 'lanyard', 'bowtie', 'ushanka', 'fedora', 'tophat', 'cowboyhat', 'visor', 'headwrap', 'crown', 'halo'] },
  { id: 'jewelry', label: 'Jewelry', shapes: ['hoops', 'studs', 'drops', 'nosering', 'grillz', 'watch', 'bracelet', 'rings', 'cuban', 'cross', 'choker'] },
  { id: 'props', label: 'Props', shapes: ['skateboard', 'eguitar', 'acoustic', 'keytar', 'camera', 'mic', 'basketball', 'racket', 'bouquet', 'handfan', 'boombox', 'laptop', 'dumbbell', 'shaker', 'cashfan', 'wand', 'coffee', 'umbrella', 'talkingdrum'], builtinOnly: true },
  { id: 'costumes', label: 'Costumes', shapes: ['costume'], builtinOnly: true },
  { id: 'inspo', label: 'Inspo', shapes: ['photo'] },
];

export const catById = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));

export const VIBES = ['casual', 'street', 'formal', 'sporty', 'going out', 'cozy', 'vintage', 'afro drip', 'y2k', 'soft', 'luxe', 'career', 'grunge', 'indie', 'coquette', 'emo', 'skater', 'cottagecore'];

export const SKINS = ['#ffe3cc', '#f6cba6', '#e2ab82', '#c98a62', '#a06a43', '#7a4a2c', '#53311c'];
export const HAIR_COLORS = ['#1b1b1f', '#3b2418', '#6b4226', '#c99a5b', '#f1d27a', '#f49ac1', '#8a6cf0', '#7cb6f2', '#d64545', '#eeeeee'];
export const BROW_COLORS = ['#2b1d18', '#1b1b1f', '#4a2e1f', '#6b4226', '#9a6b3c', '#c99a5b', '#8a7a6a'];
export const BUILDS = ['slim', 'regular', 'broad', 'chubby'];
export const JAWS = ['round', 'soft', 'square'];
export const BROWS = ['thin', 'regular', 'thick'];
export const EYES = ['round', 'sharp', 'lashes', 'dot', 'sleepy', 'anime', 'sparkle'];
export const FRAMES = ['masc', 'femme', 'neutral'];

export const DEFAULT_AVATAR = { name: 'Me', skin: SKINS[3], hair: 'short', hairColor: HAIR_COLORS[0], eyes: 'round' };

// Things your character says.
export const LINES = {
  empty: ["I've got nothing to wear…", 'Snap some clothes for me!', 'My closet is echoing 🥲', 'Feed me fits pls'],
  few: ['Cute! Add a bit more?', 'Ooh, I like where this is going.', "We're getting there!", 'Shoes next? 👀'],
  full: ['This fit is CLEAN.', "I'd wear this to the function.", 'Satisfaction maxed!', 'Okay, main character energy.', "Don't let me leave without a photo.", 'Somebody call the paparazzi.'],
  hello: ['Hey! What are we wearing today?', 'Wanna play dress up?', "I'm bored… style me?", 'Tap me again, I dare you.', 'Desktop life is lonely ngl', '♪ humming ♪'],
  poke: ['Hehe that tickles!', 'Hiii!', 'Watch this!', 'Yes? 👀', 'I was napping…', 'Again! Again!'],
};
export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

export const ACTIONS = ['jump', 'spin', 'dance', 'wave', 'groove', 'cheer', 'heart', 'pose', 'laugh', 'shy', 'zanku', 'shaku', 'disco', 'robot', 'twirl'];

// Dance moves, in the order the Dance button cycles through them.
export const DANCES = [['dance', 'Dance'], ['zanku', 'Zanku'], ['shaku', 'Shaku Shaku'], ['disco', 'Disco'], ['robot', 'Robot'], ['legwork', 'Legwork'], ['twirl', 'Twirl'], ['groove', 'Groove']];
