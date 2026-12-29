// Style DNA: our own style personality quiz. Four sides of your taste, three questions each,
// so every answer counts and there are no ties. 2×2×2×2 = 16 types, all made up for DressUp.
//   L / Q  Loud or Quiet         (colour and volume)
//   T / N  Throwback or Now      (which era you dress from)
//   S / R  Sharp or Relaxed      (how finished a look is)
//   H / X  Heritage or eXperiment (tradition and craft, or mixing the rules)

export const AXES = [
  { a: 'L', b: 'Q', aName: 'Loud', bName: 'Quiet' },
  { a: 'T', b: 'N', aName: 'Throwback', bName: 'Now' },
  { a: 'S', b: 'R', aName: 'Sharp', bName: 'Relaxed' },
  { a: 'H', b: 'X', aName: 'Heritage', bName: 'Experiment' },
];

export const QUESTIONS = [
  { axis: 0, q: "You walk into a party. What's the first thing people notice?", a: 'My colours. From across the room.', b: 'Nothing loud, just that I look good.' },
  { axis: 1, q: 'Pick a playlist for getting ready.', a: 'Old-school classics only.', b: "This week's new releases." },
  { axis: 2, q: "It's Saturday morning. Your fit is…", a: 'Planned the night before, steamed, perfect.', b: 'Whatever feels right when I wake up.' },
  { axis: 3, q: "Your aunty gifts you fabric. You…", a: 'Get it sewn the proper way. Tradition!', b: 'Turn it into a bucket hat and a corset.' },
  { axis: 0, q: 'Choose a pair of sneakers.', a: 'Neon green with glitter laces.', b: 'Clean white. Nothing else.' },
  { axis: 1, q: 'Your dream thrift find?', a: "Your mum's jacket from 1999.", b: 'Something nobody has worn yet.' },
  { axis: 2, q: 'Shoes for a long day out?', a: 'The good ones. Pain is temporary.', b: 'Comfy, always. I have places to be.' },
  { axis: 3, q: 'A rule you love breaking?', a: "I don't break rules, I perfect them.", b: 'Socks with sandals. Prints with prints.' },
  { axis: 0, q: 'Jewellery check.', a: 'Stacked. Everything. All at once.', b: 'One small piece that means something.' },
  { axis: 1, q: 'Which camera do you post from?', a: 'A tiny digital camera with the date stamp.', b: 'My phone, newest filter.' },
  { axis: 2, q: 'Your hair on a normal day?', a: 'Laid. Edges done. Every time.', b: 'A cute mess, on purpose.' },
  { axis: 3, q: 'Your style icon is…', a: 'The best-dressed elder at every wedding.', b: 'Some kid online who makes their own clothes.' },
];

// vibes match the closet's vibe tags, so we can suggest pieces you already have
export const TYPES = {
  LTSH: { name: 'The Owambe Icon', blurb: 'Gold, gele and a grand entrance. When you arrive, the party has started.', vibes: ['afro drip', 'formal', 'luxe'], colors: ['#d4a017', '#7a1f3d', '#2f8a4c'] },
  LTSX: { name: 'The Disco Royal', blurb: 'Velvet, sequins and flares. You dress like a mirror ball and dance like one.', vibes: ['vintage', 'going out', 'luxe'], colors: ['#c0c0c8', '#8a2be2', '#ff8fbf'] },
  LTRH: { name: 'The Market Queen', blurb: 'Bright prints, easy shapes, big smile. Comfortable and impossible to ignore.', vibes: ['afro drip', 'casual', 'vintage'], colors: ['#ff7f2a', '#2a6bff', '#ffd23f'] },
  LTRX: { name: 'The Thrift Wizard', blurb: 'You can turn a two-dollar find into a whole personality.', vibes: ['vintage', 'indie', 'grunge'], colors: ['#a8744a', '#5b7f3a', '#e2508e'] },
  LNSH: { name: 'The Gala Headliner', blurb: 'Red carpet ready on a Tuesday. Statement gowns and serious tailoring.', vibes: ['formal', 'luxe', 'afro drip'], colors: ['#b3001b', '#1b1b1f', '#d4a017'] },
  LNSX: { name: 'The Runway Rebel', blurb: 'If it came out this week, you already styled it better.', vibes: ['y2k', 'going out', 'luxe'], colors: ['#ff2fd1', '#00e5ff', '#c0c0c8'] },
  LNRH: { name: 'The Detty December Star', blurb: 'Home for the holidays and booked every night. Street style with roots.', vibes: ['afro drip', 'street', 'going out'], colors: ['#2f8a4c', '#ffd23f', '#1b1b1f'] },
  LNRX: { name: 'The Pixel Pop Star', blurb: 'Holographic, pink and very online. Your fits look like stickers.', vibes: ['y2k', 'street', 'coquette'], colors: ['#ff8fbf', '#c9b6ff', '#aeefff'] },
  QTSH: { name: 'The Old Money Heir', blurb: 'Cream knits, loafers, a watch older than you. Quietly expensive.', vibes: ['luxe', 'career', 'formal'], colors: ['#f2e8d5', '#1f3a5f', '#8a6a4a'] },
  QTSX: { name: 'The Gallery Curator', blurb: 'Black, cream and one strange piece that starts every conversation.', vibes: ['vintage', 'career', 'indie'], colors: ['#1b1b1f', '#f2e8d5', '#b3001b'] },
  QTRH: { name: 'The Sunday Gardener', blurb: 'Linen, florals and soft cardigans. You look like a slow morning.', vibes: ['cottagecore', 'soft', 'cozy'], colors: ['#c9dbb2', '#f6e2c8', '#e9a0a0'] },
  QTRX: { name: 'The Poet in Corduroy', blurb: 'Vintage tees, worn-in boots and a notebook in every bag.', vibes: ['indie', 'vintage', 'grunge'], colors: ['#7a5230', '#4d5b3a', '#d9c9a8'] },
  QNSH: { name: 'The Boardroom Boss', blurb: 'Sharp blazers, clean lines, zero wasted moves.', vibes: ['career', 'formal'], colors: ['#1b1b1f', '#ffffff', '#1f3a5f'] },
  QNSX: { name: 'The Minimal Architect', blurb: 'Strange cuts in simple colours. You dress in shapes.', vibes: ['casual', 'career', 'luxe'], colors: ['#d9d9d9', '#1b1b1f', '#c9b6ff'] },
  QNRH: { name: 'The Soft Homebody', blurb: 'Matching sets, fluffy slides and a candle lit somewhere.', vibes: ['cozy', 'soft', 'casual'], colors: ['#f6d5e0', '#e9e6f2', '#c9b6ff'] },
  QNRX: { name: 'The Midnight Skater', blurb: 'Oversized black, chains and scuffed sneakers. Out after dark.', vibes: ['skater', 'emo', 'grunge'], colors: ['#1b1b1f', '#3a3a46', '#ff5a6a'] },
};

/** answers: array of 'a' | 'b' per question → type code like "LTSH" */
export function scoreQuiz(answers) {
  return AXES.map((ax, i) => {
    const votes = QUESTIONS.map((q, k) => [q, answers[k]]).filter(([q]) => q.axis === i);
    const a = votes.filter(([, v]) => v === 'a').length;
    return a * 2 > votes.length ? ax.a : ax.b;
  }).join('');
}

/** A head-to-toe look from pieces you can wear, matching the type's vibes. */
export function suggestLook(type, pieces) {
  const fits = (p) => (p.tags || []).some((t) => type.vibes.includes(t));
  const pickCat = (cats) => pieces.find((p) => cats.includes(p.category) && fits(p));
  const top = pickCat(['dresses']) || pickCat(['tops']);
  const look = [top, top?.category === 'dresses' ? null : pickCat(['bottoms']), pickCat(['shoes']), pickCat(['outerwear']), pickCat(['jewelry']), pickCat(['bags', 'accessories'])];
  return look.filter(Boolean);
}
