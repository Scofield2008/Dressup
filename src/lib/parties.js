// Party themes and venues. The ids are stored on the party; names, dress codes and looks live here.
export const PARTY_THEMES = [
  { id: 'owambe', name: 'Owambe', dress: 'Aso-ebi, gele, agbada. Gold everywhere, and bring cash to spray.', venue: 'hall' },
  { id: 'detty-december', name: 'Detty December', dress: 'Your best going-out fit for the biggest month of the year.', venue: 'rooftop' },
  { id: 'all-white', name: 'All-White Party', dress: 'Head to toe in white or cream. No exceptions.', venue: 'rooftop' },
  { id: 'y2k', name: 'Y2K Throwback', dress: 'Low-rise, butterfly clips, tiny shades, baby tees.', venue: 'club' },
  { id: 'afrobeats', name: 'Afrobeats Concert', dress: 'Street style: jerseys, chains, shades, fresh sneakers.', venue: 'stage' },
  { id: 'birthday-glam', name: 'Birthday Glam', dress: 'Sparkle, heels and main-character energy.', venue: 'club' },
  { id: 'beach', name: 'Beach Day', dress: 'Linen, swimwear, sunnies and a hat.', venue: 'beach' },
  { id: 'garden', name: 'Garden Party', dress: 'Old money: knits, linen, loafers and pearls.', venue: 'garden' },
  { id: 'pyjama', name: 'Pyjama Party', dress: 'Cosy sets, fluffy slippers, face masks optional.', venue: 'house' },
  { id: 'anime-night', name: 'Anime Night', dress: 'Come as your own anime character.', venue: 'house' },
  { id: 'costume', name: 'Costume Party', dress: 'Anything goes. The wilder the better.', venue: 'club' },
];

export const VENUES = [
  { id: 'hall', name: 'Owambe hall' },
  { id: 'rooftop', name: 'Lagos rooftop' },
  { id: 'club', name: 'Disco club' },
  { id: 'stage', name: 'Concert stage' },
  { id: 'beach', name: 'Beach' },
  { id: 'garden', name: 'Garden' },
  { id: 'house', name: 'House party' },
];

export const PARTY_HOURS = [2, 6, 24];
export const MAX_GUESTS = 12;

export const themeOf = (id) => PARTY_THEMES.find((t) => t.id === id) || { id, name: 'Party', dress: 'Dress to impress.', venue: 'house' };
export const venueOf = (id) => VENUES.find((v) => v.id === id) || VENUES[VENUES.length - 1];

/** Who has the most votes once the party is over (ties share it). Empty if nobody got a vote. */
export function bestDressed(party) {
  const max = Math.max(0, ...party.guests.map((g) => g.votes || 0));
  return max > 0 ? party.guests.filter((g) => g.votes === max).map((g) => g.id) : [];
}
