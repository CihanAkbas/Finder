import type { GameMarker } from '@/types/game'
import { communityToMap } from '@/lib/communityProjection'
import { REVIEWED_GUIDES } from './reviewedGuides'
const source = 'https://gta6map.city/secrets/leviathan-sea-monster-skeleton-off-bobcat-key/'
const leviathan: GameMarker = {
  id: 'gta6-secret-leviathan', title: 'Leviathan · Bobcat Key skeleton', category: 'community-underwater', ...communityToMap(-7493.9, -2820),
  description: 'Reported giant marine skeleton on the seabed southwest of Bobcat Key.', descriptionTr: 'Bobcat Key’in güneybatısında, deniz tabanında bildirilen dev deniz canlısı iskeleti.',
  source: 'approximate', sourceUrl: source, reviewedAt: '2026-11-27', tags: ['Leviathan', 'Sea monster', 'Deniz canavarı', 'İskelet', 'Bobcat Key'],
  guide: { directions: [{en:'Travel offshore southwest of Bobcat Key and search the seabed around the marked position.',tr:'Bobcat Key’in güneybatısında açığa çık ve işaret çevresindeki deniz tabanını araştır.'}], requirements:[{en:'Bring scuba equipment and a diving light.',tr:'Dalış ekipmanı ve su altı ışığı getir.'}], warnings:[{en:'A player-reported discovery; no guaranteed reward is documented.',tr:'Oyuncuların bildirdiği bir keşif; garantili ödül belgelenmiş değil.'}], sources:[{title:'Gator Keys · location clip',url:'https://www.tiktok.com/@gatorkeys/video/7712138133290224929'},{title:'Community discovery record',url:source}] },
}
const gtadb = 'https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json'
const buildings: GameMarker[] = [
  { id: 'gta6-gtadb-L501', title: 'Lombank · Tequesta office', category: 'community-landmark', ...communityToMap(-1111.7845543889507, -1461.7322457268035), description: 'Lombank office building in the GTADB landmark catalog. This does not establish a bank robbery or vault.', descriptionTr: 'GTADB mekân kataloğundaki Lombank ofis binası. Banka soygunu veya kasa noktası olduğu doğrulanmış değil.', source: 'approximate', sourceUrl: gtadb, reviewedAt: '2026-11-27', tags: ['Lombank', 'Tequesta', 'office', 'ofis'] },
  { id: 'gta6-gtadb-L1555', title: 'Hobbs Milford · SW 4th Street', category: 'community-landmark', ...communityToMap(1462.967,1764.383), description: 'Named retail location in the GTADB catalog. Other maps classify it as a bank; robbery availability is not confirmed.', descriptionTr: 'GTADB kataloğunda adı geçen ticari mekân. Bazı haritalar banka olarak sınıflandırıyor; soyulabilirliği doğrulanmış değil.', source: 'approximate', sourceUrl: gtadb, reviewedAt: '2026-11-27', tags: ['Hobbs Milford','Washington Beach','SW 4th Street'] },
  ...([
    ['L5380', 'Tallaloko Lakeside Resort', -2022.937, 7285.958, 'Named resort building in the GTADB landmark catalog, by Lake Tallaloko. This pin is the building, not the drone race.', 'GTADB mekân kataloğundaki Tallaloko gölü kıyısındaki resort binası. Bu nokta binadır; drone yarışı değildir.'],
    ['L5425', 'Elm Cabin', -3706.049, 6916.797, 'Named cabin in Lummox County from the GTADB landmark catalog.', 'GTADB mekân kataloğundaki Lummox County kulübesi.'],
    ['L5426', 'Woodlands Store', -3712.799, 6971.047, 'Named store in Lummox County from the GTADB landmark catalog. Enterable service is not confirmed.', 'GTADB mekân kataloğundaki Lummox County dükkânı. İçeride hizmet olduğu doğrulanmış değil.'],
    ['L5429', 'Sumac Cabin', -3660.799, 7026.047, 'Named cabin in Lummox County from the GTADB landmark catalog.', 'GTADB mekân kataloğundaki Lummox County kulübesi.'],
    ['L5430', 'Pine Cabin', -3687.799, 7045.047, 'Named cabin in Lummox County from the GTADB landmark catalog.', 'GTADB mekân kataloğundaki Lummox County kulübesi.'],
    ['L5432', 'Oak Cabin', -3774.799, 7062.297, 'Named cabin in Lummox County from the GTADB landmark catalog.', 'GTADB mekân kataloğundaki Lummox County kulübesi.'],
    ['L5434', 'Fig Cabin', -3774.799, 7089.297, 'Named cabin in Lummox County from the GTADB landmark catalog.', 'GTADB mekân kataloğundaki Lummox County kulübesi.'],
    ['L5435', 'Mangrove Cabin', -3720.299, 7118.547, 'Named cabin in Lummox County from the GTADB landmark catalog.', 'GTADB mekân kataloğundaki Lummox County kulübesi.'],
    ['L5576', 'Belville Baseball Field', -1107.063, 2741.898, 'Named ball field in Belville from the GTADB landmark catalog.', 'GTADB mekân kataloğundaki Belville beyzbol sahası.'],
    ['L5597', 'Colton Garage', -3651.753, 7212.783, 'Named garage building in Lummox County from the GTADB landmark catalog. This does not establish a purchasable garage.', 'GTADB mekân kataloğundaki Lummox County garaj binası. Satın alınabilir garaj olduğu doğrulanmış değil.'],
  ] as const).map(([id, title, x, y, description, descriptionTr]): GameMarker => ({
    id: `gta6-gtadb-${id}`, title, category: 'community-landmark', ...communityToMap(x, y),
    description, descriptionTr, source: 'approximate', sourceUrl: gtadb, reviewedAt: '2026-12-03', tags: [title, id, 'GTADB'],
  })),
]
export function addReviewedDiscoveries(markers: GameMarker[]) {
  const byId = new Map(markers.map(marker => [marker.id, REVIEWED_GUIDES[marker.id] ? { ...marker, guide: REVIEWED_GUIDES[marker.id], description: REVIEWED_GUIDES[marker.id].summary?.en ?? marker.description, descriptionTr: REVIEWED_GUIDES[marker.id].summary?.tr ?? marker.descriptionTr } : marker]))
  // A source's "Aquatic Bones" pin may already describe this discovery. Reuse its ID when colocated.
  const existing = [...byId.values()].find(marker => /aquatic bones|leviathan/i.test(marker.title) && Math.hypot(marker.x-leviathan.x,marker.y-leviathan.y)<0.0025)
  if(existing) byId.set(existing.id,{...leviathan,id:existing.id})
  else byId.set(leviathan.id,leviathan)
  for (const marker of buildings) byId.set(marker.id, marker)
  return [...byId.values()]
}
