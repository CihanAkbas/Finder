import type { GameMarker, GuideText, MarkerGuide } from '@/types/game'
import { communityToMap } from '@/lib/communityProjection'

export const NOVEMBER30_REVIEWED_AT = '2026-11-30'
const t = (en: string, tr: string): GuideText => ({ en, tr })
const ref = (id: string, en: string, tr: string) => ({ id, label: t(en, tr) })
const gps = 'https://gta6gps.com/map/whats-new'
const ritualSources = [
  { title: 'Into Indie Games · Ritual room walkthrough', url: 'https://intoindiegames.com/walkthroughs/tips-tricks/grand-theft-auto-6-secret-ritual-room-tallaloko-knife-landmark-symbols-easter-egg/' },
  { title: 'GTA Scoop · Two email prerequisites', url: 'https://gtascoop.com/guides/gta-6-lake-tallaloko-door-code/' },
  { title: 'Leonida Waypoint · Tallaloko room', url: 'https://leonidawaypoint.com/guides/tallaloko-secret-room' },
]
const facility = 'gta6-community-easter-egg-022', poppers = 'gta6-loc-1090216'
const knife = 'gta6-community-unique-weapon-018', safe = 'gta6-community-safe-079'
const ritualLinks = [ref(facility, '1 · Underwater email', '1 · Su altındaki e-posta'), ref(poppers, '2 · Poppers computer', '2 · Poppers bilgisayarı'), ref(knife, '3 · Ritual room / knife', '3 · Ritüel odası / bıçak'), ref(safe, 'Cabin safe', 'Kulübe kasası')]

/** Only unrepresented source positions. Unknown card sets stay in the additional-cards layer. */
export const NOVEMBER30_NEW_PINS: GameMarker[] = [
  { id: 'gta6-gps-pin-919093', title: 'Collectible Card · Port Gellhorn garage', category: 'community-collectible-card', ...communityToMap(-5604, 4486),
    description: 'A community-reported card inside a small yellow box near the Cheshire Rebel garage.', descriptionTr: 'Cheshire Rebel garajı yakınındaki küçük sarı kutuda bildirilen koleksiyon kartı.',
    guide: { directions: [t('Check the small yellow box near the garage.', 'Garaj yakınındaki küçük sarı kutuyu kontrol et.')], warnings: [t('The card set and exact English card name are not confirmed; this entry does not increase a named set’s total.', 'Kartın seti ve kesin İngilizce adı doğrulanmış değil; bu kayıt, adı belirli bir setin toplamını artırmaz.')], relatedPins: [ref('gta6-community-standout-vehicle-105', 'Cheshire Rebel garage', 'Cheshire Rebel garajı')], sources: [{ title: 'Community map · Card and garage', url: 'https://gta6gps.com/map/places/karin-cheshire-rebel' }] },
    source: 'approximate', sourceUrl: gps, reviewedAt: NOVEMBER30_REVIEWED_AT, tags: ['Card', 'Koleksiyon kartı', 'Port Gellhorn'] },
  { id: 'gta6-gps-pin-919121', title: 'Collectible Card · Waning Sands yellow box', category: 'community-collectible-card', ...communityToMap(178, 4713),
    description: 'A community-reported card in a yellow box in Waning Sands.', descriptionTr: 'Waning Sands’te sarı kutu içinde bildirilen koleksiyon kartı.',
    guide: { directions: [t('Search the yellow box at the marked area.', 'İşaretli alandaki sarı kutuyu ara.')], warnings: [t('The source only identifies the card as Benjamin; its set and edition remain unconfirmed.', 'Kaynak kartı yalnızca Benjamin olarak tanımlıyor; seti ve sürümü doğrulanmış değil.')], sources: [{ title: 'Community map · November additions', url: gps }] },
    source: 'approximate', sourceUrl: gps, reviewedAt: NOVEMBER30_REVIEWED_AT, tags: ['Card', 'Benjamin', 'Koleksiyon kartı', 'Waning Sands'] },
]

export const NOVEMBER30_GUIDES: Record<string, MarkerGuide> = {
  [facility]: {
    summary: t('The first email stop in the Four Horsemen trail.', 'Four Horsemen zincirindeki ilk e-posta durağı.'),
    requirements: [t('Bring scuba gear.', 'Dalış ekipmanı getir.')],
    directions: [t('Enter the submerged Burg facility from below and read its laptop emails. The local safe uses 80085.', 'Batık Burg tesisine alttan gir ve dizüstündeki e-postaları oku. Buradaki kasanın kodu 80085.')],
    relatedPins: ritualLinks, sources: ritualSources,
  },
  [poppers]: {
    summary: t('Poppers also contains the second Four Horsemen computer.', 'Poppers, ikinci Four Horsemen bilgisayarını da barındırır.'),
    directions: [t('After the underwater emails, enter the Employees Only office and read all computer emails, including Marcus Fielding’s symbol key.', 'Su altındaki e-postalardan sonra Employees Only ofisine gir; Marcus Fielding’in simge anahtarı dahil bilgisayardaki bütün e-postaları oku.')],
    relatedPins: ritualLinks, sources: ritualSources,
  },
  [knife]: {
    summary: t('The Tallaloko Knife is inside the Four Horsemen ritual room.', 'Tallaloko Knife, Four Horsemen ritüel odasındadır.'),
    requirements: [t('Read the emails at the submerged facility and Poppers first.', 'Önce batık tesisteki ve Poppers’taki e-postaları oku.')],
    directions: [t('At the west-shore cabin, go upstairs and enter 7304. Collect the knife from the floor.', 'Batı kıyısındaki kulübede üst kata çık, 7304 gir. Bıçağı yerden al.')],
    warnings: [t('The guarded resort is private property. This solves the room’s entrance, not every theory about its symbols.', 'Korumalı tesis özel mülktür. Bu çözüm oda girişine aittir; simgeler hakkındaki bütün teorilerin çözüldüğü anlamına gelmez.')],
    rewards: [t('Tallaloko Knife; valuables in the separate lockbox.', 'Tallaloko Knife; ayrı kilitli kutuda değerli eşyalar.')], relatedPins: ritualLinks, sources: ritualSources,
  },
  [safe]: {
    summary: t('The cabin lockbox is part of the ritual-room reward.', 'Kulübedeki kilitli kutu, ritüel odasının ödüllerindendir.'),
    directions: [t('Complete both email steps, open the upstairs door with 7304 and inspect the lockbox on the right.', 'İki e-posta aşamasını tamamla, üst kat kapısını 7304 ile aç ve sağdaki kilitli kutuyu incele.')],
    warnings: [t('7304 opens the room door; it is not a claimed lockbox code. Published loot values vary.', '7304 oda kapısını açar; kilitli kutunun kodu olarak verilmemiştir. Kaynaklardaki ganimet değerleri farklıdır.')], relatedPins: ritualLinks, sources: ritualSources,
  },
  'gta6-community-hidden-package-129': {
    summary: t('A drinking fountain in Capri with three reported stat buffs.', 'Capri’de üç özellik güçlendirmesi bildirilen içme çeşmesi.'),
    directions: [t('Find the park pavilion southeast of central Capri. At the Fuente de la Eterna Juventud sign, use Drink.', 'Capri merkezinin güneydoğusundaki park çardağını bul. Fuente de la Eterna Juventud tabelalı çeşmede İç seçeneğini kullan.')],
    rewards: [t('Health, Stamina and Focus buffs were shown in IGN’s recorded Jason visit.', 'IGN’nin Jason ile kaydında Sağlık, Dayanıklılık ve Focus güçlendirmeleri görülüyor.')],
    warnings: [t('Buff duration, repeat use and permanent maximum-stat increases are not established.', 'Etki süresi, tekrar kullanım ve kalıcı azami özellik artışı doğrulanmış değil.')],
    sources: [{ title: 'GTA6Ops · Fountain clip findings and limits', url: 'https://gta6ops.com/collectibles/capri-fountain-of-youth/' }],
  },
  'gta6-community-weapon-spawn-078': {
    summary: t('A hidden Duke Mustang .357 revolver variant.', 'Gizlenmiş Duke Mustang .357 revolver varyantı.'),
    directions: [t('Off Tanglewood Lane, find the couch suspended from a tree by the mobile home. Shoot its ropes, then sit on it.', 'Tanglewood Lane’de karavan yanındaki ağaca asılı kanepeyi bul. İplerini vur, sonra kanepeye otur.')],
    rewards: [t('Couch Potato Mustang .357.', 'Couch Potato Mustang .357.')], sources: [{ title: 'Dexerto · Couch Potato pickup', url: 'https://www.dexerto.com/wikis/gta-6/weapons/revolvers/couch-potato-mustang-357/' }],
  },
  'gta6-community-weapon-spawn-003': {
    summary: t('A shotgun variant aboard a stranded smuggler boat.', 'Karaya oturmuş kaçakçı teknesindeki pompalı tüfek varyantı.'),
    directions: [t('Search the beached boat on the small island east of Mile Zero Air Station in Permit Keys.', 'Permit Keys’te, Mile Zero Air Station’ın doğusundaki küçük adada kıyıya vurmuş tekneyi ara.')],
    rewards: [t('Smuggler Gorse 425.', 'Smuggler Gorse 425.')], sources: [{ title: 'Dexerto · Smuggler Gorse location', url: 'https://www.dexerto.com/wikis/gta-6/weapons/shotguns/smuggler-gorse-425/' }],
  },
  'gta6-community-weapon-spawn-039': {
    summary: t('An underwater KZ-59 variant.', 'Su altındaki KZ-59 varyantı.'),
    requirements: [t('Bring diving equipment.', 'Dalış ekipmanı getir.')],
    directions: [t('Off northern Riquezas Keys, look for floating drug packages. Dive beneath the sunken speedboat.', 'Riquezas Keys’in kuzey açıklarında yüzen uyuşturucu paketlerini ara. Batık sürat teknesinin altına dal.')],
    rewards: [t('Drug Mule KZ-59.', 'Drug Mule KZ-59.')],
    warnings: [t('Community maps disagree on the precise position. Search around the wreck; the pin is approximate.', 'Topluluk haritaları kesin konumda uyuşmuyor. Batık çevresini araştır; pin yaklaşık konumdadır.')],
    sources: [{ title: 'Dexerto · Drug Mule wreck', url: 'https://www.dexerto.com/wikis/gta-6/weapons/assault-rifles/drug-mule-kz-59/' }],
  },
  'gta6-loc-1089558': {
    summary: t('Free abandoned mini-golf with first-time Focus rewards.', 'İlk oynayışta Focus ödülleri veren ücretsiz, terk edilmiş mini golf.'),
    directions: [t('South of Frogswater, pick up a putter on the abandoned course. Play its 18 holes in any order.', 'Frogswater’ın güneyindeki terk edilmiş sahada bir golf sopası al. 18 deliği istediğin sırada oyna.')],
    rewards: [t('A Focus boost for each hole completed for the first time.', 'İlk kez tamamlanan her delikte Focus güçlendirmesi.')],
    relatedPins: [ref('gta6-community-weapon-spawn-033', 'Dinosaur bat nearby', 'Yakındaki dinozor sopası')],
    sources: [{ title: 'Insider Gaming · Dino Golf', url: 'https://insider-gaming.com/mini-golf-locations-gta-6/' }],
  },
  'gta6-community-weapon-spawn-033': {
    summary: t('Dinosaur-themed baseball bat at Dino Golf.', 'Dino Golf’teki dinozor temalı beyzbol sopası.'),
    directions: [t('Off SR-32 in Frogswater, check the batting cages on the right at Dino Golf.', 'Frogswater’da SR-32 yakınındaki Dino Golf’ün sağ tarafındaki vuruş kafeslerine bak.')],
    rewards: [t('Buntosaurus Bat; cannot be customized.', 'Buntosaurus Bat; özelleştirilemez.')],
    relatedPins: [ref('gta6-loc-1089558', 'Play Dino Golf', 'Dino Golf oyna')], sources: [{ title: 'GTABase · Buntosaurus Bat', url: 'https://www.gtabase.com/gta-6/weapons/brontasaurus-bat' }],
  },
}

// Reuse canonical vehicle IDs rather than importing the same finds from another map.
for (const [id, direction, directionTr, url] of [
  ['gta6-community-standout-vehicle-100', 'Look in the garage behind the convenience store.', 'Marketin arkasındaki garaja bak.', 'https://gta6gps.com/map/places/western-peacock-sovereign'],
  ['gta6-community-standout-vehicle-105', 'Crouch to enter the garage and find the custom-painted Rebel.', 'Garaja eğilerek gir; özel boyalı Rebel içeride.', 'https://gta6gps.com/map/places/karin-cheshire-rebel'],
  ['gta6-community-standout-vehicle-207', 'Check the dock for the flame-painted airboat; it is reported locked.', 'İskelede alev desenli hava teknesini ara; kilitli olduğu bildiriliyor.', gps],
  ['gta6-community-standout-vehicle-109', 'Look for the moored craft beside Chip’s Body Shop in Key Lento.', 'Key Lento’da Chip’s Body Shop yanındaki bağlı aracı ara.', gps],
] as const) NOVEMBER30_GUIDES[id] = { directions: [t(direction, directionTr)], sources: [{ title: 'Community vehicle record', url }] }

NOVEMBER30_GUIDES['gta6-community-police-station-018'] = {
  directions: [t('In Chapter 2, after Jason recovers, this impound lot is a reported recovery stop for Lucia’s car. Follow the active objective.', '2. bölümde Jason iyileştikten sonra burası, Lucia’nın aracını geri alma durağı olarak bildiriliyor. Etkin görev hedefini izle.')],
  sources: [{ title: 'Community map · Impounded Vehicle', url: gps }],
}
NOVEMBER30_GUIDES['gta6-community-style-magazine-006'] = {
  directions: [t('Move the two bottles on the coffee table, then scan the hairstyle magazine.', 'Sehpadaki iki şişeyi al, sonra saç modeli dergisini tara.')],
  rewards: [t('A crew-cut hairstyle unlock; check the salon menu.', 'Kısa saç modeli açılır; kuaför menüsünü kontrol et.')], sources: [{ title: 'Community map · Style unlock', url: gps }],
}
NOVEMBER30_GUIDES['gta6-community-safehouse-001'] = {
  summary: t('Jason’s Key Lento home contains the JoySystem and Tenebrae Lux minigame.', 'Jason’ın Key Lento’daki evinde JoySystem ve Tenebrae Lux mini oyunu bulunur.'),
  directions: [t('After Feng Shui in Chapter 1, use the JoySystem by Jason’s TV to play Tenebrae Lux. The console returns in Chapter 3 after its Chapter 2 absence.', '1. bölümde Feng Shui’den sonra Jason’ın televizyonunun yanındaki JoySystem’de Tenebrae Lux oyna. Konsol 2. bölümdeki aradan sonra 3. bölümde geri gelir.')],
  warnings: [t('The bunker phone puzzle varies between runs; derive your own code. Its 11-note secret ending is optional and separate from the normal ending.', 'Sığınaktaki telefon bulmacası oynayışa göre değişir; kendi kodunu çöz. 11 notluk gizli son isteğe bağlıdır ve normal sondan ayrıdır.')],
  sources: [{ title: 'GTA6Ops · Tenebrae Lux access and puzzle rules', url: 'https://gta6ops.com/guides/tenebrae-lux/' }],
}
NOVEMBER30_GUIDES['gta6-community-random-event-243'] = {
  directions: [t('If the encounter is active, open the door for the two robbers trapped inside the house.', 'Karşılaşma etkinse evde mahsur kalan iki soyguncu için kapıyı aç.')],
  warnings: [t('This is an encounter location, not a guaranteed event on arrival.', 'Burası karşılaşma alanıdır; varışta olayın başlaması garanti değildir.')],
  sources: [{ title: 'Community map · Two women stuck in a house', url: gps }],
}
NOVEMBER30_GUIDES['gta6-community-easter-egg-038'] = {
  directions: [t('On the storage floor, open the roller shutter and inspect the drink. Drinking it is reported to trigger a blackout and storm skydive.', 'Depo katında kepengi aç ve içeceği incele. İçildiğinde bayılma ve fırtınada paraşüt sahnesi tetiklendiği bildiriliyor.')],
  sources: [{ title: 'Community map · Spiked drink skydive', url: gps }],
}
NOVEMBER30_GUIDES['gta6-community-random-event-312'] = {
  summary: t('The Lake Tallaloko container trip, also called the Backrooms or Mind Maze.', 'Backrooms veya Mind Maze olarak da bilinen Lake Tallaloko konteyner yolculuğu.'),
  directions: [t('At the lakeside dig site north of Millport, enter the open orange container and use the ??? box on the workbench.', 'Millport’un kuzeyindeki göl kıyısı kazı alanında açık turuncu konteynere gir ve tezgahtaki ??? kutusunu kullan.'), t('Pull the circuit breaker, cross the floating-container room, follow the underwater lights and jump down at the final prompt.', 'Şalteri çek, yüzen konteyner odasını geç, su altındaki ışıkları izle ve son komutta aşağı atla.')],
  rewards: [t('Reported permanent maximum-stamina increase and the Mind Maze left-leg tattoo unlock.', 'Bildirilen kalıcı azami dayanıklılık artışı ve sol bacak için Mind Maze dövmesi açılımı.')],
  warnings: [t('The existing pin marks the search area; community entrance coordinates differ. Watch your air in the flooded section.', 'Mevcut pin arama alanını gösterir; topluluk giriş koordinatları farklıdır. Su basmış bölümde nefesini takip et.')],
  sources: [{ title: 'Hold To Reset · Backrooms walkthrough', url: 'https://holdtoreset.com/how-to-enter-the-backrooms-in-gta-6/' }],
}

const houseBookSource = { title: 'Rare Thief · Jason’s house collectibles', url: 'https://rarethief.com/all-gta-vi-magazines-books-comics-locations/' }
for (const [id, en, tr] of [
  ['gta6-community-magazine-040', 'Read Ashes of Glory by the bed in Jason’s bedroom.', 'Jason’ın yatak odasında, yatağın yanındaki Ashes of Glory kitabını oku.'],
  ['gta6-community-magazine-041', 'Read Lethal by Design on the living room table.', 'Oturma odasındaki masada duran Lethal by Design kitabını oku.'],
  ['gta6-community-magazine-045', 'Look in the living room for Orca: A Whole Different Animal.', 'Orca: A Whole Different Animal kitabı için oturma odasına bak.'],
  ['gta6-loc-1091829', 'Check the table on the back deck for Body Copy.', 'Body Copy için arka terastaki masayı kontrol et.'],
  ['gta6-loc-1091821', 'Check the tool shed beneath the house for Off the Hook.', 'Off the Hook için evin altındaki alet kulübesine bak.'],
] as const) {
  NOVEMBER30_GUIDES[id] = {
    directions: [t(en, tr)],
    requirements: [t('Visit Jason’s Key Lento home in Chapter 1 after Gone Fishing.', '1. bölümde Gone Fishing’den sonra Jason’ın Key Lento’daki evine git.')],
    relatedPins: [ref('gta6-community-safehouse-001', 'Jason’s house', 'Jason’ın evi')],
    warnings: [t('Collect this copy before starting Tourist Trap at the end of Chapter 1. This cutoff applies to the copy at Jason’s house.', 'Bu nüshayı 1. bölümün sonunda Tourist Trap görevine başlamadan al. Bu süre sınırı Jason’ın evindeki nüsha için geçerli.')],
    sources: [houseBookSource, { title: 'Tourist Trap · Chapter 1 cutoff', url: 'https://www.watchpreviously.com/news/gta-6-walkthrough/tourist-trap/' }],
  }
}

NOVEMBER30_GUIDES['gta6-community-standout-vehicle-089'] = {
  directions: [t('At Crimson Palms Condominiums in Washington Beach, take the exterior ramp to the covered upper parking deck overlooking the ocean.', 'Washington Beach’teki Crimson Palms Condominiums’ta dış rampadan denize bakan üstü kapalı otoparka çık.')],
  requirements: [t('The recorded pickup uses the Chapter 3 Key Cloner to drive the car.', 'Kayıttaki oyuncu aracı sürmek için 3. bölümde açılan Key Cloner’ı kullanıyor.')],
  warnings: [t('The pin marks the Crimson Palms area. Check the upper deck and scan the vehicle for the full variant name.', 'Pin Crimson Palms çevresini gösterir. Üst kat otoparkına çık ve varyantın tam adını tarayarak kontrol et.')],
  sources: [{ title: 'Rizzy RP · Crimson Palms gameplay', url: 'https://www.youtube.com/watch?v=7e3wqJhLSZE' }],
}

const muralSource = { title: 'PowerPyx · 1010 Murals walkthrough', url: 'https://www.powerpyx.com/gta-6-all-1010-mural-locations/' }
const cheetah = 'gta6-community-vehicle-spawn-030'
const murals = [
  ['gta6-loc-1091859', 'Downtown · Piker Financial Center', 'Take the elevator to the roof and climb the radio tower. Photograph the painted roof below from the marked spot.', 'Asansörle çatıya çık, radyo kulesine tırman. İşaretten aşağıdaki boyalı çatıyı çek.'],
  ['gta6-loc-1091858', 'Downtown · New Quay Plaza', 'Take the elevator to the roof. Use the corner marker to photograph the rooftop below.', 'Asansörle çatıya çık. Köşedeki işaretten aşağıdaki çatıyı çek.'],
  ['gta6-loc-1091860', 'Ocean Beach · Barlow St', 'Use the sidewalk marker facing the parking garage wall.', 'Katlı otoparkın duvarına bakan kaldırım işaretini kullan.'],
  ['gta6-loc-1091861', 'Crosstown · NE 2nd Ave', 'Wait at the sidewalk marker for the painted train to line up at the station, then take the photo.', 'Kaldırım işaretinde boyalı tren istasyonda hizalanana kadar bekle, sonra fotoğrafı çek.'],
  ['gta6-loc-1091857', 'Rockridge · Parlor Apartments', 'From the roof marker, frame the circular rainbow-painted building across the street.', 'Çatıdaki işaretten karşıdaki yuvarlak, gökkuşağı boyalı binayı kadraja al.'],
] as const
const muralLinks = [...murals.map(([id, label]) => ref(id, label, label)), ref(cheetah, 'Southside Storage reward', 'Southside Storage ödülü')]
const snapmatic = t('Open the 1010 × Grotti collaboration post on Snapmatic during Chapter 3. The post disappears later, so open it while it is available.', '3. bölümde Snapmatic’te 1010 × Grotti iş birliği gönderisini aç. Gönderi ileride kaybolduğu için 3. bölümde görünür görünmez aç.')
for (const [id, , en, tr] of murals) {
  NOVEMBER30_GUIDES[id] = {
    requirements: [snapmatic],
    directions: [t(en, tr), t('Stand at the mark and use the phone Camera. Check that the photo counted in the 1010 Murals collection.', 'İşaretin üzerinde dur ve telefonun Kamera uygulamasını kullan. Çekimin 1010 duvar resimleri koleksiyonuna işlendiğini kontrol et.')],
    relatedPins: muralLinks,
    sources: [muralSource],
  }
}
for (const id of [cheetah, 'gta6-loc-1096679']) {
  NOVEMBER30_GUIDES[id] = {
    requirements: [snapmatic, t('Register all five mural photos.', 'Beş duvar resmi fotoğrafını kaydettir.')],
    directions: [t('At Southside Storage in southern Salton, north of Slator Towing, enter 1010 on the keypad beside the shutter.', 'Salton’un güneyinde, Slator Towing’in kuzeyindeki Southside Storage’a git. Kepengin yanındaki tuş takımına 1010 yaz.')],
    rewards: [t('Custom Grotti 1010 Cheetah and the garage.', 'Özel Grotti 1010 Cheetah ve garaj.')],
    relatedPins: muralLinks,
    sources: [muralSource],
  }
}

const candySpot = 'gta6-loc-1089617'
const lureHouse = 'gta6-loc-1091640'
const lureSource = { title: 'Candy Cane Lure · Gameplay walkthrough', url: 'https://www.youtube.com/watch?v=bxjQJlDmPqQ' }
NOVEMBER30_GUIDES[lureHouse] = {
  directions: [t('Check the garage at the Anti Sugar Residence for the Candy Cane Lure.', 'Candy Cane Lure için Anti Sugar Residence’ın garajına bak.')],
  relatedPins: [ref(candySpot, 'Candy Fish hotspot', 'Candy Fish av noktası')],
  sources: [lureSource],
}
NOVEMBER30_GUIDES[candySpot] = {
  requirements: [t('Equip the Candy Cane Lure found at the Anti Sugar Residence.', 'Anti Sugar Residence’ta bulunan Candy Cane Lure yemini tak.')],
  directions: [t('Head to the marked fishing area on Lake Leonida and cast with the special lure.', 'Lake Leonida’daki işaretli av bölgesine git ve özel yemle oltanı at.')],
  relatedPins: [ref(lureHouse, 'Candy Cane Lure pickup', 'Candy Cane Lure yem konumu')],
  sources: [lureSource, { title: 'Secousa · Candy Fish gameplay', url: 'https://www.tiktok.com/@secousa/video/7712994984915406110' }],
}

for (const [id, slug, en, tr] of [
  ['106', 'emilios-lectro', 'Find the custom Lectro at Emilio’s Auto Center in Rockridge.', 'Özel Lectro’yu Rockridge’deki Emilio’s Auto Center’da ara.'],
  ['136', 'pacific-manchez', 'Look behind the gas station shop in South Kelly County for the pink-and-blue Manchez. Check the rear entrance.', 'South Kelly County’deki benzin istasyonu marketinin arkasında pembe-mavi Manchez’i ara. Arka girişi kontrol et.'],
  ['168', 'jackals-sanchez', 'Look for the Capri City Jackals livery at the motocross track in Waning Sands.', 'Waning Sands’teki motokros pistinde Capri City Jackals kaplamalı modeli ara.'],
  ['209', 'oxygen-zombie-bobber', 'Check the parking lot in Washington Beach for the twin-exhaust Oxygen variant.', 'Washington Beach’teki otoparkta çift egzozlu Oxygen varyantını ara.'],
] as const) {
  NOVEMBER30_GUIDES['gta6-community-standout-vehicle-' + id] = {
    directions: [t(en, tr)],
    sources: [{ title: 'GTABase · Standout Vehicle location', url: 'https://www.gtabase.com/gta-6/vehicles/' + slug }],
  }
}

const propertiesSource = { title: 'GTABase · Property unlocks', url: 'https://www.gtabase.com/gta-6/properties/' }
for (const [id, mission, spots] of [
  ['1091097', 'Daily Driver', 1],
  ['1091095', 'Company Cars', 2],
  ['1091096', 'Operation Savage Glory', 2],
  ['1091094', 'Operation Savage Glory', 3],
] as const) {
  NOVEMBER30_GUIDES['gta6-loc-' + id] = {
    requirements: [t(`Complete ${mission} to unlock this story garage.`, `Hikâye garajını açmak için ${mission} görevini tamamla.`)],
    rewards: [t(`${spots} parking spaces.`, `${spots} araçlık park alanı.`)],
    sources: [propertiesSource],
  }
}
for (const [id, en, tr] of [
  ['gta6-loc-1096672', 'Finish Randy’s Wish List for this garage.', 'Bu garaj için Randy’s Wish List görev zincirini bitir.'],
  ['gta6-loc-1096674', 'Requires Ultimate Edition.', 'Ultimate Edition gerektirir.'],
  ['gta6-loc-1096676', 'Requires the pre-order bonus.', 'Ön sipariş bonusu gerektirir.'],
  ['gta6-community-garage-019', 'Reach Chapter 3 with an active GTA+ membership.', 'Etkin GTA+ üyeliğiyle 3. bölüme ulaş.'],
] as const) {
  NOVEMBER30_GUIDES[id] = { requirements: [t(en, tr)], sources: [propertiesSource] }
}

NOVEMBER30_GUIDES['gta6-loc-1091975'] = {
  requirements: [t('Ultimate Edition bonus operation.', 'Ultimate Edition bonus operasyonu.')],
  warnings: [t('This operation is outside the 39 tracked for 100% completion.', 'Bu operasyon %100 tamamlama için takip edilen 39 konumun dışındadır.')],
  sources: [{ title: 'PowerPyx · Gang operations', url: 'https://www.powerpyx.com/gta-6-all-illegal-gang-operations-locations/' }],
}
