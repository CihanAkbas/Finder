export const gangLayers = ['mg-29133', 'mg-29134', 'mg-29135', 'mg-29136', 'mg-29137', 'mg-29138', 'mg-29139', 'mg-29140', 'mg-29141']
export const propertyLayers = ['mg-29062', 'mg-29063', 'community-safehouse']

export const completionLayers: Record<string, string[]> = {
  illegal: gangLayers,
  banks: ['mg-29022', 'mg-29023'],
  payday: ['mg-29024'],
  smash: ['mg-29025', 'mg-29026'],
  stickups: ['mg-29051', 'mg-29052', 'mg-29054'],
  narcotics: ['mg-29082'], jewelry: ['mg-29082'], bills: ['mg-29082'],
  vaults: ['mg-29022', 'mg-29023'], 'fenced-cars': ['mg-29082', 'mg-29096', 'mg-29097'],
  kenton: ['community-treasure', 'mg-29099'],
  cards: ['mg-29112', 'mg-29113', 'mg-29114', ...Array.from({ length: 15 }, (_, index) => 'mg-' + (29167 + index))],
  waink: ['mg-29065', 'mg-29066', 'mg-29067'], underwater: ['community-underwater'],
  magazines: ['mg-29120', 'mg-29093', 'community-comics'], meditation: ['mg-29196'],
  flamingos: ['community-cocaine-flamingo'], playlists: ['mg-29143'], styles: ['community-style-magazine', 'mg-29048', 'mg-29049'],
  races: ['mg-29086', 'mg-29087', 'mg-29088', 'mg-29089', 'mg-29090', 'mg-29091'],
  bret: ['mg-29082', 'community-hunting'],
  'race-gold': ['mg-29085'], 'range-gold': ['mg-29017'], arcade: ['mg-29028', 'community-safehouse'],
  pool: ['mg-29061'], golf: ['mg-29015'], hoops: ['mg-29011'], drones: ['mg-29142'],
  stunts: ['mg-29019', 'mg-29057', 'mg-29059', 'mg-29060'],
  'vehicles-found': ['mg-29095', 'community-vehicle-spawn'], 'weapons-found': ['mg-29041', 'community-weapon-spawn'],
  animals: ['community-unique-animals', 'community-hunting', 'mg-29099'],
}
