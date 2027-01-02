// Which build is running, and whether a newer one has been published.
/* global __APP_VERSION__, __APP_BUILD__ */
export const VERSION = typeof __APP_VERSION__ === 'string' ? __APP_VERSION__ : 'dev';
export const BUILD = typeof __APP_BUILD__ === 'string' ? __APP_BUILD__ : 'dev';

/** Resolves to the newer build's id if the site has a newer build than this one, otherwise null. */
export async function checkForUpdate() {
  try {
    const r = await fetch(`/version.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!r.ok) return null;
    const { build } = await r.json();
    return build && build !== BUILD ? build : null;
  } catch {
    return null;
  }
}

// Highlights shown once after an update. Newest first; add an entry with each release.
export const WHATS_NEW = [
  {
    version: '1.23.1',
    title: 'Smoother for new players',
    items: [
      ['friends', 'No dead ends', 'New here with no friends yet? Your daily quests are ones you can actually do, and empty screens show you where to find your people.'],
      ['palette', 'Easier to tap', 'Bigger backdrop colours in Dress Up.'],
    ],
  },
  {
    version: '1.23.0',
    title: 'A glow-up for Dress Up',
    items: [
      ['star', 'Live fit rating', 'Your look gets stars as you dress, and the judges chip in: Mama Bisi will tell you when you forgot your jewellery.'],
      ['dice', 'Tools always in reach', 'Style me, Emotes and Clear now float right next to your character, and your character is bigger.'],
      ['back', 'Undo', 'Cleared everything by accident, or liked the last look better? Tap Undo.'],
    ],
  },
  {
    version: '1.22.0',
    title: 'Welcome to the DressUp Arcade',
    items: [
      ['games', 'The Arcade is open', 'The Games folder is now an arcade: every game as a cabinet, with your best scores and what’s ready to play today.'],
      ['flame', 'Game of the Day', 'A new featured game every day. Play it on days in a row to keep your streak burning and earn up to +50 fame.'],
      ['star', 'Waiting for you', 'Your daily Red Carpet walk, Mystery Box and battles you need to see, all at the top.'],
    ],
  },
  {
    version: '1.21.0',
    title: "What's new in DressUp 1.21",
    items: [
      ['crown', 'The big reveal', 'When your battle ends your pet tells you, and the result gets a proper moment: the votes count up and the crown lands on the winner.'],
      ['vs', 'Rematch, share, celebrate', 'One tap for a rematch on the same theme, a result card to share, and a victory dance video if you won.'],
      ['share', 'Vote links open the app', 'On Android, vote links now open straight in DressUp (with the newest app installed).'],
    ],
  },
  {
    version: '1.20.0',
    title: "What's new in DressUp 1.20",
    items: [
      ['home', 'Your room is alive', 'Tap the floor to walk around. Tap your things to use them: switch on lamps, play records, turn on the TV, pet the cat, nap in bed, start a disco party.'],
      ['timer', 'Day and night', 'Your room follows your clock: golden hour at sunset, and at night the window shows the moon and your lamps glow.'],
      ['friends', 'Real visits', 'When you visit a friend’s room you walk in too, and they wave you in.'],
    ],
  },
  {
    version: '1.19.0',
    title: "What's new in DressUp 1.19",
    items: [
      ['timer', 'Smoother and lighter', 'The desktop does about a third of the work it used to while you look at it, and Dress Up about half. Less battery, less heat, quicker taps.'],
      ['me', 'Same lively pet', 'Your pet still blinks, glances and twinkles, now with a chunky pixel-art walk.'],
    ],
  },
  {
    version: '1.18.0',
    title: "What's new in DressUp 1.18",
    items: [
      ['sparkle', 'A better first day', 'New friends now get a First Steps guide that opens by itself. Steps tick when you actually do them, and finishing pays 200 coins.'],
      ['me', 'Your pet helps out', 'While you’re new, your desktop pet tells you what to try next. Tap it and it takes you there.'],
    ],
  },
  {
    version: '1.17.0',
    title: "What's new in DressUp 1.17",
    items: [
      ['vs', 'Share your Fit Battles', 'Open a live battle and tap Share. You get a "Who wore it better?" picture of both looks plus a link for WhatsApp, IG or X.'],
      ['friends', 'Friends vote straight from the link', 'Friends who tap it land right on the battle. Anyone else can add you as a friend first.'],
      ['check', 'Still friends-only', 'The link never shows your looks to strangers, and nobody outside your friends can vote.'],
    ],
  },
  {
    version: '1.16.1',
    title: "What's new in DressUp 1.16.1",
    items: [
      ['monitor', 'Smoother start', 'The loading screen stays until the app is ready, so the home screen no longer flashes in and out.'],
      ['mall', 'Delivery box 📦', 'Bought decor that never made it into your room? My Room now shows a Delivery box. Tap Unpack and it all goes in.'],
    ],
  },
  {
    version: '1.16.0',
    title: "What's new in DressUp 1.16",
    items: [
      ['camera', 'Make a dance video 🎬', 'Dress Up → Share → Make a dance video. Pick a move, a song, a backdrop and a caption, and get an 8-second clip for WhatsApp Status, TikTok or Reels.'],
      ['star', 'Runway walk clips', 'Your character struts up and down the runway to Catwalk Drill (or any song you like).'],
      ['me', 'Your @ stays private', 'Your username only goes on the video if you tick the box.'],
    ],
  },
  {
    version: '1.15.1',
    title: "What's new in DressUp 1.15.1",
    items: [
      ['mall', 'Fairer Friends Market', 'You only ever pay the price you saw. If a friend changes a design or its price while you’re looking, you get a heads-up instead.'],
      ['star', 'Mystery Box upgrade', 'Your box is now opened safely online, so your rares follow you to every phone. Boxes reset at midnight UTC.'],
      ['monitor', 'Easier to tap', 'Bigger close and menu buttons on phones, and My Room scrolls with your finger.'],
      ['sparkle', 'iPhone music fix', 'Music you turn on now plays even when the silent switch is on.'],
    ],
  },
  {
    version: '1.15.0',
    title: "What's new in DressUp 1.15",
    items: [
      ['mall', 'Shopping actually shows up', 'Clothes you buy land in My Closet → Bought and in Dress Up. Decor you buy goes straight into your room.'],
      ['belts', '50 new pieces', 'Sorbet polos, sheer shirts, floor-length skirts, ties and lots of belts: Western, stone-set, studded, chain. 20 are free in your closet, 30 are in the Mall.'],
      ['palette', 'Sell your designs', 'Save a design and tap Sell it to friends. Friends find it in the Mall’s new Friends Market tab and get a heads-up.'],
      ['star', 'Every track sounds different', 'All 8 songs got their own instruments, drums and mood.'],
      ['sparkle', 'New dance moves', 'Zanku, Shaku Shaku, Disco, Robot and Twirl, plus a dance floor at parties and a Dance button in My Room.'],
      ['monitor', 'Your desktop is yours', 'Wallpaper and theme now stay with your account when you switch.'],
    ],
  },
  {
    version: '1.14.0',
    title: "What's new in DressUp 1.14",
    items: [
      ['folder', 'A tidier desktop', 'Games now live in a Games folder and your personal things in My Stuff. Want every icon back? Display → Wallpaper.'],
      ['flag', 'Report and block', 'Tap the little flag on a profile, post, comment, chat or design to report it or block someone. They won’t know it was you.'],
      ['sparkle', 'Start Here', 'New to DressUp? A six-step guide shows you around.'],
      ['info', 'Terms and Privacy', 'Short, plain-English Terms and Privacy Policy. DressUp is for ages 13 and up.'],
    ],
  },
  {
    version: '1.13.0',
    title: "What's new in DressUp 1.13",
    items: [
      ['palette', 'Design Studio', 'Make your own pieces: tops, trousers, dresses, jackets, shoes, bags, hats, glasses and jewellery. Pick the shape, colours, print (ankara, kente, adire, lace and more), a graphic and a vibe.'],
      ['mall', 'Friends Market', 'Put a design on sale for 20 to 500 coins. Friends buy their own copy and you get 90% of the price.'],
      ['dress', 'Wear it everywhere', 'Your designs show up in Dress Up under My designs, and work in Jobs, Parties, battles and fits.'],
    ],
  },
  {
    version: '1.12.0',
    title: "What's new in DressUp 1.12",
    items: [
      ['party', 'Parties', 'Host a party for up to 12 friends: Owambe, Detty December, All-White, Y2K, Afrobeats, Pyjama, Anime Night and more, in 7 venues from an owambe hall to a Lagos rooftop.'],
      ['dress', 'Arrive in your look', 'Get dressed, then arrive. Changed your mind? Do an outfit change, like a real owambe.'],
      ['crown', 'Best dressed', 'Guests vote in secret. When the lights go out, the winner gets the crown.'],
      ['coin', 'Party coins', '15 coins for going, +40 for best dressed, +20 for a host with 2 or more guests.'],
    ],
  },
  {
    version: '1.11.0',
    title: "What's new in DressUp 1.11",
    items: [
      ['jobs', 'Naija gigs', '16 new clients from home: an owambe celebrant, a corper on passing-out day, sign-out day, Sallah in Kano, a kamu in Kaduna, wine-carrying in Enugu, Banker Friday, Computer Village, Lagos rain, a Nollywood premiere, Calabar Carnival and more.'],
      ['chat', 'They talk back', 'Clients react when they see the look, and Naija clients speak pidgin. "Ehen! This one sweet me die!"'],
      ['gift', 'New free pieces', 'Khaki camp kit, jungle boots, red chief cap, embroidered cap, George wrapper, sign-out tee, a big umbrella, a talking drum, an owambe fan and cash to spray.'],
      ['star', '4 gigs a day', 'One more client to style every day.'],
    ],
  },
  {
    version: '1.10.0',
    title: "What's new in DressUp 1.10",
    items: [
      ['jobs', 'Jobs', 'Clients need you: a software engineer with a demo, a gym bro meeting his mum, an agbero running the motor park and more. Dress them before time runs out.'],
      ['coin', 'Get paid', 'The judges set your pay, up to 30 coins a gig, plus a bonus if you grant the client\'s wish. 5 paid gigs a day.'],
      ['star', 'Career ladder', 'Go from Intern to Creative Director. Every promotion brings harder clients and less time.'],
    ],
  },
  {
    version: '1.9.0',
    title: "What's new in DressUp 1.9",
    items: [
      ['mall', 'Frame Theory', 'A new eyewear shop: cat-eyes, 90s ovals, bold squares, shield shades and big aviators, with tinted lenses.'],
      ['tops', 'Polos, henleys and more', 'Henleys, striped and knit polos, a rugby shirt, quarter-zips, a Napoleon jacket, faux fur and butter yellow everything.'],
      ['star', 'Trend looks', 'Office Siren, Gorpcore, Blokette, Butter Season and Preppy Polo in Icon Collections → Aesthetics.'],
    ],
  },
  {
    version: '1.8.0',
    title: "What's new in DressUp 1.8",
    items: [
      ['bags', 'Bags, bags, bags', 'Padlock bags (croc too), micro bags, saddle bags, pearl clutches and a gym duffel. Plus foam clogs with charms.'],
      ['star', 'Characters', 'New looks in Icon Collections: Gym Bro, Software Engineer, Agbero, Magical Girl, School Idol, Anime Hero and more.'],
      ['me', 'Anime style', 'Anime and sparkle eyes, plus Anime Spikes, Twin Tails and Hime Cut hair. Find them in Character.'],
      ['sparkle', 'A season most months', 'Harmattan starts 7 January, then Women\'s Month, Bloom, Festival Szn, Back to School and Cozy Szn, each with its own drop.'],
      ['speaker', 'More sounds', 'Clothes clink, zip and click as you dress. Coins, the till, the doorbell and messages have sounds too, with their own volume.'],
      ['home', 'Floors and a closet guide', '7 new floors for your room, and a "Fill it" guide in My Closet.'],
    ],
  },
  {
    version: '1.7.0',
    title: "What's new in DressUp 1.7",
    items: [
      ['mall', 'Three new shops', 'HAUS OBLIQ (oversized, deconstructed luxe), Casa Fiorelli (Italian maximalism with our own monogram) and Riff & Roll.'],
      ['props', 'Props', 'Hold a guitar, keytar, skateboard, mic, boombox, camera and more. Find them in the new Props box.'],
      ['home', 'More room decor', 'Drum kit, DJ decks, gaming setup, arcade machine, fish tank, a skate rack and 17 more pieces, plus new walls.'],
      ['runway', 'Runway Rhythm, louder', '4 new songs and an Expert level. Harder levels pay more coins: up to 40 a walk.'],
      ['coin', 'Send coins', 'Gift coins to a friend from their profile, with a note.'],
    ],
  },
  {
    version: '1.6.0',
    title: "What's new in DressUp 1.6",
    items: [
      ['runway', 'Runway Rhythm', 'Walk the runway to the beat: tap left, right and POSE in time with 4 songs, from Easy to Hard.'],
      ['star', 'The judges', 'Madame Céleste, DJ Pixel and Auntie Bisi score your fits out of 10 and tell you what they think.'],
      ['vs', 'Rival Showdown', 'Face Roxy Rivet on a theme. She gets better every time you beat her. Find her in Fit Battles.'],
      ['dna', 'Style DNA', 'A 12-question quiz with 16 style types of our own. Your type shows on your profile.'],
    ],
  },
  {
    version: '1.5.0',
    title: "What's new in DressUp 1.5",
    items: [
      ['coin', 'Coins', 'Earn coins every day: a login streak bonus, 3 daily quests, red carpet walks, Style Rush, posts, votes and battle wins.'],
      ['mall', 'DressUp Mall', 'Five designer boutiques with 29 premium pieces, plus Home & Co. and a new deal of the day every day. Try things on before you buy.'],
      ['home', 'My Room', 'Decorate your own room with wallpaper, floors and furniture. Your friends can visit it from their Friends list.'],
    ],
  },
  {
    version: '1.4.0',
    title: "What's new in DressUp 1.4",
    items: [
      ['belts', '50 new pieces', 'Y2K, grunge, indie, coquette, emo, skater and cottagecore: halters, low-rise flares, corduroy vests, mary janes and more.'],
      ['tops', 'Legwear and belts', 'Two new closet sections: tights, fishnets, knee socks and leg warmers, plus studded, star, butterfly and chain belts.'],
      ['star', 'Aesthetics looks', 'A new tab in Icon Collections with 8 full looks. Tap one to wear it.'],
      ['heart', 'Dramatic poses', 'Eight over-the-top poses, with ゴゴゴ. Find them in purple under Emotes.'],
    ],
  },
  {
    version: '1.3.1',
    title: "What's new in DressUp 1.3",
    items: [
      ['save', 'Updates itself', 'The app now updates on its own: new versions download in the background and switch in when you restart.'],
      ['sparkle', 'Faster and live', 'Smoother on phones, and new posts, comments, notifications and battle challenges appear instantly.'],
      ['dress', 'One-tap swaps', 'Tap a new piece and it replaces the old one. Jackets, shoes, extras and new overalls now go over costumes.'],
      ['mail', 'Cleaner inbox', 'Notifications and chat no longer overlap, and avatars stay in their circles.'],
      ['me', 'New name, new face', "We're DressUp now, with a brand-new icon. Sign-in is clearer too."],
    ],
  },
  {
    version: '1.2.0',
    title: "What's new in DressUp 1.2",
    items: [
      ['carpet', 'Red Carpet', 'Walk the carpet, pose for the paparazzi, earn fame and make magazine covers.'],
      ['vs', 'Fit Battles', 'Challenge a friend on a theme. Friends vote in secret for 24 hours.'],
      ['star', 'Screen & Runway', '18 new looks and 76 new pieces inspired by films, series, runways and magazines.'],
      ['speaker', 'Sounds & seasons', 'Soft Y2K sounds and seasonal desktop decorations (switch them in Display).'],
    ],
  },
];
